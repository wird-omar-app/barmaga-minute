-- ============================================================================
-- 2026-12-18 — نقاط المستوى: ٢٠ مجموع = ١٠ للدرس + ١٠/٨/٥ للاختبار حسب رقم المحاولة
--
-- الدرس (١٠) بيتحسب في bm_award_lesson ومش بنلمسه.
-- هنا بنضيف جزء الاختبار جوه bm_quiz_submit — **من غير أي تغيير في منطق التصحيح**:
-- نفس حساب right/total/passed ونفس رد الدالة، وزيادة حقل واحد في الرد.
--
-- منع التكرار: النقاط بتتسجل مرة واحدة لكل مستوى في bm_awards (kind='quiz',
-- code='L<lesson>')، وأي محاولة تانية بعد كده مش بتضيف حاجة.
--
-- نسخة احتياطية من التعريف القديم: /tmp/def_bm_quiz_submit.sql (اتسحبت قبل الكتابة)
-- ============================================================================

create or replace function public.bm_quiz_points(p_attempt_no integer)
returns integer language sql immutable as $$
  select case
           when coalesce(p_attempt_no, 1) <= 1 then 10
           when p_attempt_no = 2 then 8
           else 5
         end;
$$;

create or replace function public.bm_quiz_submit(p_attempt uuid, p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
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

  /* ---- نقاط الاختبار: مرة واحدة لكل مستوى، حسب رقم المحاولة ---- */
  if v_passed and not exists (
       select 1 from public.bm_awards a
        where a.user_id = v_uid and a.kind = 'quiz' and a.code = 'L' || r.lesson
     ) then
    v_pts := public.bm_quiz_points(n + 1);
    insert into public.bm_awards (user_id, kind, code, points, label, granted_by, sealed)
    values (v_uid, 'quiz', 'L' || r.lesson, v_pts,
            'اختبار المستوى ' || r.lesson, 'quiz:' || (n + 1), true);
    insert into public.bm_progress (user_id, lesson, points) values (v_uid, r.lesson, 10 + v_pts)
    on conflict (user_id, lesson) do update
      set points = greatest(public.bm_progress.points, 10 + v_pts);
    v_awarded := v_pts;
  end if;

  return jsonb_build_object(
    'score', rt,
    'total', t,
    'correct_ids', public.bm_quiz_correct(r.qids, p_answers),
    'attempt_no', n + 1,
    'attempts_left', greatest(0, 3 - n - 1),
    'passed', v_passed,
    'points_awarded', v_awarded
  );
end $function$;
