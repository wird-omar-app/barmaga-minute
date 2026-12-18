-- ============================================================================
-- 2026-12-18 — الاشتراك بقى دالة على السيرفر + شرط «قرأ الشرح»
--
-- ١) bm_enroll(p_course): بدل ما المتصفح يعمل insert مباشر في bm_enrollments
--    (اللي كان بيفشل بصمت لو الـRLS رافض، وبيوقف كل تسجيلات التقدّم بعديه
--    لأن bm_marks_guard بيرفض أي كتابة من غير صف اشتراك).
-- ٢) read_done: عمود جديد في bm_lesson_marks + bm_mark_read، وبيتحقق منه في
--    bm_marks_guard كشرط رابع.
--
-- ⚠️ الترتيب مهم: الباكفيل بتاع read_done لازم يتنفّذ قبل ما الشرط الجديد
--    يبدأ يمنع أي حد. الطلاب اللي عندهم تقدّم قديم مش هيتقفلوا بره مستوى.
-- ============================================================================

-- ---------- ١) الاشتراك ----------
create or replace function public.bm_enroll(p_course text)
returns jsonb language plpgsql security definer set search_path to 'public','pg_temp' as $$
declare
  v_uid uuid := auth.uid();
  v_course text := lower(btrim(coalesce(p_course, '')));
  v_exists boolean;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'not_logged_in');
  end if;
  if v_course = '' or length(v_course) > 20 then
    return jsonb_build_object('ok', false, 'error', 'course_not_found');
  end if;

  select exists(select 1 from public.bm_enrollments e
                 where e.user_id = v_uid and e.course = v_course) into v_exists;
  if v_exists then
    return jsonb_build_object('ok', true, 'course', v_course, 'already', true);
  end if;

  begin
    insert into public.bm_enrollments(user_id, course) values (v_uid, v_course);
  exception
    when foreign_key_violation or check_violation then
      return jsonb_build_object('ok', false, 'error', 'course_not_found');
    when others then
      return jsonb_build_object('ok', false, 'error', 'server_error', 'detail', sqlerrm);
  end;

  return jsonb_build_object('ok', true, 'course', v_course, 'already', false);
end $$;

revoke all on function public.bm_enroll(text) from public, anon;
grant execute on function public.bm_enroll(text) to authenticated;

-- المتصفح مابقاش بيكتب في الجدول مباشرة
revoke insert, update, delete on public.bm_enrollments from authenticated, anon;

-- ---------- ٢) قرأ الشرح ----------
alter table public.bm_lesson_marks
  add column if not exists read_done boolean not null default false,
  add column if not exists read_at timestamptz;

-- باكفيل: أي درس اتفرّج عليه أو اتحل واجبه يتحسب مقروء، وأي درس ليه صف تقدّم
-- (يعني الطالب عدّاه) يتحسب مقروء كمان. كده محدش بيتقفل بره مستوى فتحه قبل كده.
update public.bm_lesson_marks
   set read_done = true, read_at = coalesce(read_at, now())
 where read_done = false and (video_done or hw_done);

update public.bm_lesson_marks m
   set read_done = true, read_at = coalesce(m.read_at, now())
  from public.bm_progress p
 where p.user_id = m.user_id and p.lesson = m.lesson and m.read_done = false;

create or replace function public.bm_mark_read(p_lesson integer)
returns jsonb language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare
  v_uid uuid := auth.uid();
  v_err text;
begin
  v_err := public.bm_marks_guard(p_lesson, v_uid);
  if v_err is not null then return jsonb_build_object('ok', false, 'error', v_err); end if;
  insert into public.bm_lesson_marks (user_id, lesson, read_done, read_at, updated_at)
  values (v_uid, p_lesson, true, now(), now())
  on conflict (user_id, lesson) do update
    set read_done = true,
        read_at   = coalesce(public.bm_lesson_marks.read_at, now()),
        updated_at = now();
  return jsonb_build_object('ok', true, 'lesson', p_lesson);
end $$;

revoke all on function public.bm_mark_read(integer) from public, anon;
grant execute on function public.bm_mark_read(integer) to authenticated;

-- ---------- ٣) الشرط الرابع في الguard ----------
-- (نفس نسخة 2026-12-12 + read_done للدرس اللي قبله)
create or replace function public.bm_marks_guard(p_lesson integer, p_uid uuid)
returns text language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare
  v_course text;
  v_first int;
  v_prev record;
begin
  if p_uid is null then return 'auth'; end if;
  if p_lesson is null or p_lesson < 1 or p_lesson > 699 then return 'range'; end if;
  v_course := public.bm_course_of(p_lesson);
  if v_course is null then return 'range'; end if;
  if not exists (select 1 from public.bm_enrollments e where e.user_id = p_uid and e.course = v_course) then
    return 'enroll';
  end if;
  v_first := ((p_lesson - 1) / 100) * 100 + 1;
  if p_lesson > v_first then
    select m.video_done, m.hw_done, m.read_done into v_prev
      from public.bm_lesson_marks m
     where m.user_id = p_uid and m.lesson = p_lesson - 1;
    if public.bm_course_has_hw(v_course) then
      if not coalesce(v_prev.hw_done, false) then return 'locked'; end if;
    end if;
    if not coalesce(v_prev.read_done, false) then return 'locked'; end if;
  end if;
  return null;
end $$;

revoke all on function public.bm_marks_guard(integer, uuid) from public, anon, authenticated;

-- ملاحظة: القراءة من bm_lesson_marks محتاجة read_done في الـselect بتاع الصفحة
-- (bm_lesson_marks?select=lesson,video_done,hw_done,read_done) — اتظبط في auth.js.
