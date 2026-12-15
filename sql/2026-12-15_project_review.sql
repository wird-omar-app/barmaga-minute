-- 2026-12-15 — امتحان بناء الخبرات بقى مشروع: تسليم لينك + شرح، ومراجعة من المدرب
-- نفس جدول التسليمات الموجود، بأعمدة زيادة، ودالة واحدة للقبول/الرجوع.

alter table public.bm_submissions
  add column if not exists link text,
  add column if not exists recording_url text,
  add column if not exists verdict text,
  add column if not exists reviewer uuid,
  add column if not exists attempt integer not null default 1;

alter table public.bm_submissions drop constraint if exists bm_submissions_verdict_chk;
alter table public.bm_submissions add constraint bm_submissions_verdict_chk
  check (verdict is null or verdict in ('passed', 'sent_back'));

-- محاولة واحدة شغالة في المرة: مفيش تسليم جديد غير بعد «رجع لك»، وبحد أقصى ٣
create or replace function public.bm_submission_guard()
returns trigger language plpgsql security definer set search_path to 'public','pg_temp' as $$
declare v_last public.bm_submissions; v_n int;
begin
  select count(*)::int into v_n from public.bm_submissions
   where user_id = new.user_id and course = new.course and level = new.level;
  if v_n >= 3 then
    raise exception 'ATTEMPTS_EXHAUSTED' using errcode = '55000';
  end if;
  select * into v_last from public.bm_submissions
   where user_id = new.user_id and course = new.course and level = new.level
   order by created_at desc limit 1;
  if found then
    if v_last.verdict is null and v_last.status <> 'reviewed' then
      raise exception 'PENDING_REVIEW' using errcode = '55000';
    end if;
    if v_last.verdict = 'passed' then
      raise exception 'ALREADY_PASSED' using errcode = '55000';
    end if;
  end if;
  new.attempt := v_n + 1;
  return new;
end $$;

drop trigger if exists bm_submission_guard on public.bm_submissions;
create trigger bm_submission_guard before insert on public.bm_submissions
  for each row execute function public.bm_submission_guard();

-- المدربين يشوفوا التسليمات (المراجعة نفسها بدالة)
drop policy if exists bm_sub_trainer_read on public.bm_submissions;
create policy bm_sub_trainer_read on public.bm_submissions
  for select to authenticated using (public.bm_is_trainer());

-- القبول أو الرجوع: للمدرب الكبير بس (حسابات صاحب الموقع)
create or replace function public.bm_project_review(p_id uuid, p_verdict text, p_note text default null)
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

  select * into v_row from public.bm_submissions where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
  if v_row.verdict = 'passed' then return jsonb_build_object('ok', true, 'already', true); end if;
  if p_verdict = 'sent_back' and coalesce(btrim(p_note), '') = '' then
    return jsonb_build_object('ok', false, 'error', 'note_required');
  end if;

  update public.bm_submissions
     set verdict = p_verdict,
         feedback = coalesce(nullif(btrim(p_note), ''), feedback),
         reviewer = v_uid,
         reviewed_at = now(),
         status = 'reviewed'
   where id = p_id;

  if p_verdict = 'passed' then
    /* نفس أثر الامتحان: صف تقدم على مستوى الامتحان + محاولة ناجحة، فبتفتح الشارة والشهادة */
    insert into public.bm_progress (user_id, lesson, points)
    values (v_row.user_id, v_lesson, 10)
    on conflict (user_id, lesson) do nothing;

    insert into public.bm_exam_attempts
      (user_id, course, qids, started_at, finished_at, right_count, total, passed, exam_lesson)
    values (v_row.user_id, 'exp', '{}'::bigint[], now(), now(), null, null, true, v_lesson);
  end if;

  return jsonb_build_object('ok', true, 'verdict', p_verdict, 'attempt', v_row.attempt);
end $$;

revoke all on function public.bm_project_review(uuid, text, text) from public, anon;
grant execute on function public.bm_project_review(uuid, text, text) to authenticated;

-- الشهادة: بناء الخبرات بقى فيها تقييم، فبقى ليها شهادة زي باقي الكورسات
create or replace function public.bm_cert_issue(p_course text, p_name text)
returns text language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare
  uid uuid := auth.uid();
  num text;
  tries int := 0;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if p_course is null or p_course not in ('python','data','html','security','art','video','exp') then
    raise exception 'NO_CERTIFICATE_FOR_COURSE' using errcode = '22023';
  end if;
  select number into num from public.bm_certificates where user_id = uid and course = p_course;
  if num is not null then return num; end if;
  if not exists (select 1 from public.bm_exam_attempts a
                  where a.user_id = uid and a.course = p_course and a.passed is true) then
    raise exception 'EXAM_REQUIRED' using errcode = '42501';
  end if;
  loop
    num := 'BM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    begin
      insert into public.bm_certificates(number, user_id, course, holder)
      values (num, uid, p_course, left(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'), 40));
      return num;
    exception when unique_violation then
      tries := tries + 1;
      if tries > 5 then raise; end if;
    end;
  end loop;
end $$;
