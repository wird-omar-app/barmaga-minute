-- 2026-12-15 — تقييم بناء الخبرات: المشروع ٨٠٪ والامتحان الإنجليزي ٢٠٪
-- القبول محتاج درجة مشروع ٧٥ على الأقل. الشهادة محتاجة الجزئين.

alter table public.bm_submissions add column if not exists score int;
alter table public.bm_submissions drop constraint if exists bm_submissions_score_chk;
alter table public.bm_submissions add constraint bm_submissions_score_chk
  check (score is null or (score between 0 and 100));

alter table public.bm_certificates add column if not exists grade int;

-- المراجعة: قبول بدرجة ٧٥+، رجوع بتعليق. القبول مش بيسجّل امتحان ناجح.
drop function if exists public.bm_project_review(uuid, text, text);

create or replace function public.bm_project_review(p_id uuid, p_verdict text, p_note text default null, p_score int default null)
returns jsonb language plpgsql security definer set search_path to 'public','pg_temp' as $$
declare
  v_uid uuid := auth.uid();
  v_senior boolean;
  v_row public.bm_submissions;
  v_lesson int := 299;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  select coalesce(p.senior_trainer, false) into v_senior
    from public.bm_profiles p where p.id = v_uid and p.role = 'trainer';
  if not coalesce(v_senior, false) then return jsonb_build_object('ok', false, 'error', 'not_reviewer'); end if;
  if p_verdict not in ('passed', 'sent_back') then return jsonb_build_object('ok', false, 'error', 'bad_verdict'); end if;
  if p_verdict = 'passed' and (p_score is null or p_score < 75 or p_score > 100) then
    return jsonb_build_object('ok', false, 'error', 'score_required');
  end if;

  select * into v_row from public.bm_submissions where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
  if v_row.verdict = 'passed' then return jsonb_build_object('ok', true, 'already', true); end if;
  if p_verdict = 'sent_back' and coalesce(btrim(p_note), '') = '' then
    return jsonb_build_object('ok', false, 'error', 'note_required');
  end if;

  update public.bm_submissions
     set verdict = p_verdict,
         score = case when p_verdict = 'passed' then p_score else score end,
         feedback = coalesce(nullif(btrim(p_note), ''), feedback),
         reviewer = v_uid,
         reviewed_at = now(),
         status = 'reviewed'
   where id = p_id;

  if p_verdict = 'passed' then
    /* المشروع المقبول بيدّي صف تقدم على مستوى ٢٩٩ (نهاية المسار).
       مش بيسجّل امتحان ناجح: الامتحان الإنجليزي بقى محاولة حقيقية مستقلة. */
    insert into public.bm_progress (user_id, lesson, points)
    values (v_row.user_id, v_lesson, 10)
    on conflict (user_id, lesson) do nothing;
  end if;

  return jsonb_build_object('ok', true, 'verdict', p_verdict, 'attempt', v_row.attempt,
                            'score', case when p_verdict = 'passed' then p_score else null end);
end $$;

revoke all on function public.bm_project_review(uuid, text, text, int) from public, anon;
grant execute on function public.bm_project_review(uuid, text, text, int) to authenticated;

-- درجة الكورس: ٠٫٨ × درجة المشروع + ٠٫٢ × نسبة الامتحان
create or replace function public.bm_exp_grade(p_uid uuid default null)
returns jsonb language plpgsql stable security definer set search_path to 'public','pg_temp' as $$
declare
  uid uuid := coalesce(p_uid, auth.uid());
  v_score int;
  v_exam numeric;
  v_grade int;
begin
  if uid is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;

  select s.score into v_score from public.bm_submissions s
   where s.user_id = uid and s.course = 'exp' and s.level = 299
     and s.verdict = 'passed' and s.score is not null
   order by s.reviewed_at desc nulls last limit 1;

  select round((a.right_count::numeric / nullif(a.total, 0)) * 100) into v_exam
    from public.bm_exam_attempts a
   where a.user_id = uid and a.course = 'exp' and a.passed is true and a.total is not null
   order by a.finished_at desc nulls last limit 1;

  if v_score is not null and v_exam is not null then
    v_grade := round(0.8 * v_score + 0.2 * v_exam);
  end if;

  return jsonb_build_object(
    'ok', true,
    'project_score', v_score,
    'exam_percent', v_exam,
    'grade', v_grade,
    'project_passed', v_score is not null,
    'exam_passed', v_exam is not null,
    'passed', (v_score is not null and v_exam is not null)
  );
end $$;

revoke all on function public.bm_exp_grade(uuid) from public, anon;
grant execute on function public.bm_exp_grade(uuid) to authenticated;

-- الشهادة: بناء الخبرات محتاج الجزئين، وبتطبع الدرجة المرجّحة
create or replace function public.bm_cert_issue(p_course text, p_name text)
returns text language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare
  uid uuid := auth.uid();
  num text;
  tries int := 0;
  v jsonb;
  v_grade int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if p_course is null or p_course not in ('python','data','html','security','art','video','exp') then
    raise exception 'NO_CERTIFICATE_FOR_COURSE' using errcode = '22023';
  end if;
  select number into num from public.bm_certificates where user_id = uid and course = p_course;
  if num is not null then return num; end if;

  if p_course = 'exp' then
    v := public.bm_exp_grade(uid);
    if not coalesce((v->>'project_passed')::boolean, false) then
      raise exception 'PROJECT_REQUIRED' using errcode = '42501';
    end if;
    if not coalesce((v->>'exam_passed')::boolean, false) then
      raise exception 'EXAM_REQUIRED' using errcode = '42501';
    end if;
    v_grade := (v->>'grade')::int;
  else
    if not exists (select 1 from public.bm_exam_attempts a
                    where a.user_id = uid and a.course = p_course and a.passed is true) then
      raise exception 'EXAM_REQUIRED' using errcode = '42501';
    end if;
  end if;

  loop
    num := 'BM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    begin
      insert into public.bm_certificates(number, user_id, course, holder, grade)
      values (num, uid, p_course, left(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'), 40), v_grade);
      return num;
    exception when unique_violation then
      tries := tries + 1;
      if tries > 5 then raise; end if;
    end;
  end loop;
end $$;

select jsonb_build_object(
  'score_col', (select count(*) from information_schema.columns where table_schema='public' and table_name='bm_submissions' and column_name='score'),
  'grade_col', (select count(*) from information_schema.columns where table_schema='public' and table_name='bm_certificates' and column_name='grade'),
  'review_sig', (select count(*) from pg_proc where proname='bm_project_review'),
  'grade_fn', (select count(*) from pg_proc where proname='bm_exp_grade')
) as out;
