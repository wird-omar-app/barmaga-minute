-- ============================================================================
-- 2026-12-18 — نقاط المستوى: ٢٠ مجموع = ١٠ للدرس + ١٠/٨/٥ للاختبار حسب رقم المحاولة
--
-- ١) القيد bm_progress_points_is_ten كان بيفرض points = 10 بالظبط → بيتشال
--    ويحل محله نطاق 10..20.
-- ٢) bm_health: فحص points_not_ten بيعدّ الصفوف اللي <> 10 → يتعدّل للنطاق.
-- ٣) bm_quiz_points: 10/8/5.
-- ٤) bm_quiz_submit: نفس منطق التصحيح بالحرف + بلوك نقاط مرة واحدة لكل مستوى.
--
-- النقاط بتتحط في bm_progress.points (واللي بيتجمع في الترتيب بـsum(points)).
-- وبنحط كمان صف علامة في bm_awards (kind='points', code='quiz:L<lesson>') عشان
-- منع التكرار يكون واضح ومقروء — **بـpoints = 0** عن قصد: لأن bm_rank_snapshot
-- بيجمع bm_progress.points + bm_awards.points، فلو حطينا الرقم في الاتنين
-- كان هيتحسب مرتين.
--
-- النسخة الاحتياطية للدالة القديمة: sql/backup_bm_quiz_submit_2026-12-18.sql
-- ============================================================================

alter table public.bm_progress drop constraint if exists bm_progress_points_is_ten;
alter table public.bm_progress drop constraint if exists bm_progress_points_range;
alter table public.bm_progress add constraint bm_progress_points_range
  check (points between 10 and 20);

create or replace function public.bm_health()
returns jsonb language sql stable security definer set search_path to 'public'
as $function$
  select jsonb_build_object(
    'profiles', (select count(*) from public.bm_profiles),
    'profiles_last_hour', (select count(*) from public.bm_profiles where created_at > now() - interval '1 hour'),
    'points_not_ten', (select count(*) from public.bm_progress where points < 10 or points > 20),
    'bad_passes', (select count(*) from public.bm_exam_attempts where passed is true and right_count * 4 < total * 3),
    'certs_without_pass', (select count(*) from public.bm_certificates c
        where not exists (select 1 from public.bm_exam_attempts a
                          where a.user_id = c.user_id and a.course = c.course and a.passed)),
    'certificates', (select count(*) from public.bm_certificates)
  )
$function$;

create or replace function public.bm_quiz_points(p_attempt_no integer)
returns integer language sql immutable as $$
  select case
           when coalesce(p_attempt_no, 1) <= 1 then 10
           when p_attempt_no = 2 then 8
           else 5
         end;
$$;

create or replace function public.bm_quiz_submit(p_attempt uuid, p_answers jsonb)
returns jsonb language plpgsql security definer set search_path to 'public', 'pg_temp'
as $function$
declare
  r public.bm_quiz_attempts;
  rt int; t int; n int;
  v_uid uuid := auth.uid();
  v_pts int := 0;
  v_awarded int := 0;
  v_passed boolean;
begin
  select * into r from public.bm_quiz_attempts where id = p_attempt and user_id = auth.uid();
  if not found then raise exception 'ATTEMPT_NOT_FOUND'; end if;
  if r.finished_at is not null then raise exception 'ALREADY_SUBMITTED'; end if;

  rt := public.bm_quiz_right(r.qids, p_answers);
  t  := cardinality(r.qids);
  select count(*) into n from public.bm_quiz_attempts
    where user_id = auth.uid() and lesson = r.lesson and finished_at is not null;

  v_passed := rt >= ceil(t * 0.7);

  update public.bm_quiz_attempts
     set finished_at = now(), right_count = rt, total = t, passed = v_passed
   where id = p_attempt;

  /* النقاط للمحاولات ١–٣ بس: محاولة رابعة مرفوضة من bm_quiz_start،
     ولو وصلت هنا بأي طريقة مش بتدي نقاط. */
  if v_passed and (n + 1) <= 3 and not exists (
       select 1 from public.bm_awards a
        where a.user_id = v_uid and a.kind = 'points' and a.code = 'quiz:L' || r.lesson
     ) then
    v_pts := public.bm_quiz_points(n + 1);
    insert into public.bm_awards (user_id, kind, code, points, label, granted_by, sealed)
    values (v_uid, 'points', 'quiz:L' || r.lesson, 0,
            'اختبار المستوى ' || r.lesson, 'quiz:' || (n + 1), true);
    insert into public.bm_progress (user_id, lesson, points) values (v_uid, r.lesson, 10 + v_pts)
    on conflict (user_id, lesson) do update
      set points = greatest(public.bm_progress.points, 10 + v_pts);
    v_awarded := v_pts;
  end if;

  return jsonb_build_object(
    'score', rt, 'total', t,
    'correct_ids', public.bm_quiz_correct(r.qids, p_answers),
    'attempt_no', n + 1,
    'attempts_left', greatest(0, 3 - n - 1),
    'passed', v_passed,
    'points_awarded', v_awarded
  );
end $function$;
