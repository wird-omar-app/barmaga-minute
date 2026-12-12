-- حالة الدرس على السيرفر — 2026-12-12
-- «الفيديو لآخره» و«الواجب» كانوا في localStorage، يعني في المتصفح بس:
-- مسح بيانات المتصفح كان بيفتح الدروس من غير ما تتفرج ولا تحل. دلوقتي الحالتين
-- في جدول على السيرفر، والكتابة بس عن طريق دالتين (مفيش insert/update من
-- المتصفح)، والبوابة بتقرا من السيرفر. النقاط والشهادات كانت أصلاً على السيرفر.

create table if not exists public.bm_lesson_marks (
  user_id    uuid not null references auth.users(id) on delete cascade,
  lesson     integer not null check (lesson between 1 and 699),
  video_done boolean not null default false,
  hw_done    boolean not null default false,
  video_at   timestamptz,
  hw_at      timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson)
);

alter table public.bm_lesson_marks enable row level security;

drop policy if exists bm_marks_own_read on public.bm_lesson_marks;
create policy bm_marks_own_read on public.bm_lesson_marks
  for select to authenticated using (user_id = auth.uid());

revoke all on public.bm_lesson_marks from anon;
revoke insert, update, delete on public.bm_lesson_marks from authenticated;
grant select on public.bm_lesson_marks to authenticated;

-- الكورس من رقم المستوى
create or replace function public.bm_course_of(p_lesson integer)
returns text language sql immutable set search_path to 'public', 'pg_temp' as $$
  select case
    when p_lesson between 1   and 100 then 'python'
    when p_lesson between 101 and 200 then 'data'
    when p_lesson between 201 and 300 then 'exp'
    when p_lesson between 301 and 400 then 'html'
    when p_lesson between 401 and 500 then 'security'
    when p_lesson between 501 and 600 then 'art'
    when p_lesson between 601 and 700 then 'video'
  end
$$;

-- الكورسات اللي فيها واجب مكتوب (coursework.js + BM_EXTRA). الباقي كويز بس.
create or replace function public.bm_course_has_hw(p_course text)
returns boolean language sql immutable set search_path to 'public', 'pg_temp' as $$
  select p_course in ('python', 'data', 'exp')
$$;

-- بوابة مشتركة: لازم اشتراك في الكورس، ولازم اللي قبله واجبه عدّى (في الكورسات اللي فيها واجب)
create or replace function public.bm_marks_guard(p_lesson integer, p_uid uuid)
returns text language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $$
declare
  v_course text;
  v_first  integer;
  v_prev   boolean;
begin
  if p_uid is null then return 'auth'; end if;
  if p_lesson is null or p_lesson < 1 or p_lesson > 699 then return 'range'; end if;
  v_course := public.bm_course_of(p_lesson);
  if v_course is null then return 'range'; end if;
  if not exists (select 1 from public.bm_enrollments e where e.user_id = p_uid and e.course = v_course) then
    return 'enroll';
  end if;
  v_first := ((p_lesson - 1) / 100) * 100 + 1;
  if p_lesson > v_first and public.bm_course_has_hw(v_course) then
    select m.hw_done into v_prev
      from public.bm_lesson_marks m
     where m.user_id = p_uid and m.lesson = p_lesson - 1;
    if not coalesce(v_prev, false) then return 'locked'; end if;
  end if;
  return null;
end $$;

create or replace function public.bm_mark_video(p_lesson integer)
returns jsonb language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare
  v_uid uuid := auth.uid();
  v_err text;
begin
  v_err := public.bm_marks_guard(p_lesson, v_uid);
  if v_err is not null then return jsonb_build_object('ok', false, 'error', v_err); end if;
  insert into public.bm_lesson_marks (user_id, lesson, video_done, video_at, updated_at)
  values (v_uid, p_lesson, true, now(), now())
  on conflict (user_id, lesson) do update
    set video_done = true,
        video_at   = coalesce(public.bm_lesson_marks.video_at, now()),
        updated_at = now();
  return jsonb_build_object('ok', true, 'lesson', p_lesson);
end $$;

create or replace function public.bm_mark_hw(p_lesson integer)
returns jsonb language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare
  v_uid uuid := auth.uid();
  v_err text;
begin
  v_err := public.bm_marks_guard(p_lesson, v_uid);
  if v_err is not null then return jsonb_build_object('ok', false, 'error', v_err); end if;
  insert into public.bm_lesson_marks (user_id, lesson, hw_done, hw_at, updated_at)
  values (v_uid, p_lesson, true, now(), now())
  on conflict (user_id, lesson) do update
    set hw_done    = true,
        hw_at      = coalesce(public.bm_lesson_marks.hw_at, now()),
        updated_at = now();
  return jsonb_build_object('ok', true, 'lesson', p_lesson);
end $$;

revoke all on function public.bm_marks_guard(integer, uuid) from public, anon, authenticated;
revoke all on function public.bm_mark_video(integer) from public, anon;
revoke all on function public.bm_mark_hw(integer) from public, anon;
grant execute on function public.bm_mark_video(integer) to authenticated;
grant execute on function public.bm_mark_hw(integer) to authenticated;

-- ترحيل: أي حد عدّى كويز درس قبل كده (صف في bm_progress) يتحسب له الدرس كامل،
-- عشان اللي خلّص دروس قبل التغيير ما يترجعش يتفرج تاني.
insert into public.bm_lesson_marks (user_id, lesson, video_done, hw_done, video_at, hw_at, updated_at)
select p.user_id, p.lesson, true, true, p.completed_at, p.completed_at, now()
  from public.bm_progress p
 where p.lesson between 1 and 699
on conflict (user_id, lesson) do update
  set video_done = public.bm_lesson_marks.video_done or excluded.video_done,
      hw_done    = public.bm_lesson_marks.hw_done    or excluded.hw_done,
      updated_at = now();
