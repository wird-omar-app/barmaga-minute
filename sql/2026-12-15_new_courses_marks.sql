-- توصيل الكورسات الستة الجديدة بحالة الدرس على السيرفر — 2026-12-15
-- المشكلة: bm_course_of و bm_marks_guard كانوا معرّفين لحد المستوى ٦٩٩،
-- و bm_lesson_marks فيها check (lesson between 1 and 699). فمستويات
-- ٧٠١ (الذكاء الاصطناعي) و٨٠١ (الموبايل) و٩٠١ (السحابة) و١٠٠١ (الألعاب)
-- و١١٠١ (قواعد البيانات) و١٢٠١ (الأمن المتقدم) كانت بترجع 'range'،
-- يعني الفيديو والواجب مابيتسجلوش خلاص، والشرط اللي بيفتح المستوى اللي بعده
-- ماكانش شغال فيهم.

alter table public.bm_lesson_marks drop constraint if exists bm_lesson_marks_lesson_check;
alter table public.bm_lesson_marks
  add constraint bm_lesson_marks_lesson_check check (lesson between 1 and 1299);

-- الكورس من رقم المستوى — نفس تقسيم المية القديم، وبنفس أكواد الداتابيز
-- (mob/cld/gam/dbs/adv) اللي في bm_lessons و bm_enrollments.
create or replace function public.bm_course_of(p_lesson integer)
returns text language sql immutable set search_path to 'public', 'pg_temp' as $$
  select case
    when p_lesson between 1    and 100  then 'python'
    when p_lesson between 101  and 200  then 'data'
    when p_lesson between 201  and 300  then 'exp'
    when p_lesson between 301  and 400  then 'html'
    when p_lesson between 401  and 500  then 'security'
    when p_lesson between 501  and 600  then 'art'
    when p_lesson between 601  and 700  then 'video'
    when p_lesson between 701  and 800  then 'ai'
    when p_lesson between 801  and 900  then 'mob'
    when p_lesson between 901  and 1000 then 'cld'
    when p_lesson between 1001 and 1100 then 'gam'
    when p_lesson between 1101 and 1200 then 'dbs'
    when p_lesson between 1201 and 1300 then 'adv'
  end
$$;

-- البوابة: نفس المنطق بالظبط، بس المدى بقى لحد ١٢٩٩.
create or replace function public.bm_marks_guard(p_lesson integer, p_uid uuid)
returns text language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $$
declare v_course text; v_first integer; v_prev boolean;
begin
  if p_uid is null then return 'auth'; end if;
  if p_lesson is null or p_lesson < 1 or p_lesson > 1299 then return 'range'; end if;
  v_course := public.bm_course_of(p_lesson);
  if v_course is null then return 'range'; end if;
  if not exists (select 1 from public.bm_enrollments e where e.user_id = p_uid and e.course = v_course) then
    return 'enroll';
  end if;
  if v_course = 'exp' and not public.bm_exp_unlocked(p_uid) then return 'exp_locked'; end if;
  v_first := ((p_lesson - 1) / 100) * 100 + 1;
  if p_lesson > v_first and public.bm_course_has_hw(v_course) then
    select m.hw_done into v_prev from public.bm_lesson_marks m
      where m.user_id = p_uid and m.lesson = p_lesson - 1;
    if not coalesce(v_prev, false) then return 'locked'; end if;
  end if;
  return null;
end $$;

revoke all on function public.bm_marks_guard(integer, uuid) from public, anon, authenticated;

-- حساب أومر التاني (إيميل قناة اليوتيوب) مشترك في السبعة القديمة بس،
-- والستة الجديدة بتطلب منه «اشترك في الكورس». الاشتراك مجاني وبيدوي
-- على نفس حساباته: صف في bm_enrollments، من غير أي تغيير في الدور.
insert into public.bm_enrollments (user_id, course)
select u.id, c.course
  from auth.users u
  cross join (values ('ai'), ('mob'), ('cld'), ('gam'), ('dbs'), ('adv')) c(course)
 where lower(u.email) in ('omarhani572011@gmail.com', 'omarhani.python@gmail.com')
on conflict (user_id, course) do nothing;
