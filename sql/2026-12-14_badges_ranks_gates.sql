-- 2026-12-14 — شارات كثيرة بنقاط للأول، رتبة مدرب خبير، بوابة بناء الخبرات، والأوائل من غير المدربين
-- كل الحماية في الداتابيز: الشارات بتتأكد من التقدم الحقيقي على السيرفر، والكتابة بدوال security definer.

-- 1) رتبة «مدرب خبير» — علامة صريحة على حساب المدرب، مش امتحان مزوّر
alter table public.bm_profiles add column if not exists senior_trainer boolean not null default false;

create or replace function public.bm_trainer_rank_for(p_user uuid)
returns text language sql stable security definer set search_path to 'public', 'pg_temp' as $$
  select case
    when p_user is null then null
    when not exists (select 1 from public.bm_profiles p where p.id = p_user and p.role = 'trainer') then null
    when exists (select 1 from public.bm_profiles p where p.id = p_user and p.senior_trainer) then 'مدرب خبير'
    when exists (
      select 1 from public.bm_courses c
      where exists (select 1 from public.bm_exam_bank b where b.course = c.id and b.active)
        and not (
          exists (select 1 from public.bm_exam_attempts a where a.user_id = p_user and a.course = c.id and a.passed is true)
          or exists (select 1 from public.bm_progress pr where pr.user_id = p_user and pr.lesson = c.exam_lesson)
        )
    ) then 'مدرب مبتدئ'
    else 'مدرب محترف'
  end
$$;

-- الحارس: الرتبة والشارة المختومة والرتبة العليا مش بتتغيّر من المتصفح
create or replace function public.bm_profiles_guard()
returns trigger language plpgsql as $$
begin
  if current_user not in ('postgres','supabase_admin') then
    new.role := old.role;
    new.award_sealed := old.award_sealed;
    new.senior_trainer := old.senior_trainer;
  end if;
  if old.award_sealed then
    new.award_sealed := true;
    if old.role = 'trainer' then new.role := 'trainer'; end if;
  end if;
  return new;
end $$;

-- 2) تعريفات الشارات على السيرفر
create table if not exists public.bm_badges (
  code      text primary key,
  name      text not null,
  hint      text not null,
  glyph     text not null,
  kind      text not null check (kind in ('lessons','course','half','courses','streak','points','level','exam','start')),
  course    text,
  threshold integer not null default 0,
  ord       integer not null default 0
);

create table if not exists public.bm_badge_awards (
  user_id    uuid not null references auth.users(id) on delete cascade,
  code       text not null references public.bm_badges(code) on delete cascade,
  rank       integer not null,
  points     integer not null,
  awarded_at timestamptz not null default now(),
  primary key (user_id, code)
);

alter table public.bm_badges enable row level security;
alter table public.bm_badge_awards enable row level security;

drop policy if exists bm_badges_read on public.bm_badges;
create policy bm_badges_read on public.bm_badges for select to authenticated using (true);

drop policy if exists bm_badge_awards_own on public.bm_badge_awards;
create policy bm_badge_awards_own on public.bm_badge_awards for select to authenticated using (user_id = auth.uid());

revoke all on public.bm_badges from anon;
revoke all on public.bm_badge_awards from anon;
revoke insert, update, delete on public.bm_badges from authenticated;
revoke insert, update, delete on public.bm_badge_awards from authenticated;
grant select on public.bm_badges to authenticated;
grant select on public.bm_badge_awards to authenticated;

-- الشارات: ٥٧ شارة، أول واحد ياخدها بياخد أكتر نقط
insert into public.bm_badges (code, name, hint, glyph, kind, course, threshold, ord) values
  ('start-python','أول خطوة في بايثون','أول درس في بايثون','▶','start','python',1,1),
  ('start-data','أول خطوة في تحليل البيانات','أول درس في تحليل البيانات','▶','start','data',1,2),
  ('start-exp','أول خطوة في بناء الخبرات','أول درس في بناء الخبرات','▶','start','exp',1,3),
  ('start-html','أول خطوة في HTML وCSS','أول درس في HTML وCSS','▶','start','html',1,4),
  ('start-security','أول خطوة في الأمن السيبراني','أول درس في الأمن السيبراني','▶','start','security',1,5),
  ('start-art','أول خطوة في الرسم الرقمي','أول درس في الرسم الرقمي','▶','start','art',1,6),
  ('start-video','أول خطوة في مونتاج الفيديو','أول درس في مونتاج الفيديو','▶','start','video',1,7),
  ('half-python','نص بايثون','نص كورس بايثون','◐','half','python',50,8),
  ('half-data','نص تحليل البيانات','نص كورس تحليل البيانات','◐','half','data',50,9),
  ('half-exp','نص بناء الخبرات','نص كورس بناء الخبرات','◐','half','exp',50,10),
  ('half-html','نص HTML وCSS','نص كورس HTML وCSS','◐','half','html',50,11),
  ('half-security','نص الأمن السيبراني','نص كورس الأمن السيبراني','◐','half','security',50,12),
  ('half-art','نص الرسم الرقمي','نص كورس الرسم الرقمي','◐','half','art',50,13),
  ('half-video','نص مونتاج الفيديو','نص كورس مونتاج الفيديو','◐','half','video',50,14),
  ('fin-python','خلّصت بايثون','كل دروس بايثون','✓','course','python',100,15),
  ('fin-data','خلّصت تحليل البيانات','كل دروس تحليل البيانات','✓','course','data',100,16),
  ('fin-exp','خلّصت بناء الخبرات','كل دروس بناء الخبرات','✓','course','exp',100,17),
  ('fin-html','خلّصت HTML وCSS','كل دروس HTML وCSS','✓','course','html',100,18),
  ('fin-security','خلّصت الأمن السيبراني','كل دروس الأمن السيبراني','✓','course','security',100,19),
  ('fin-art','خلّصت الرسم الرقمي','كل دروس الرسم الرقمي','✓','course','art',100,20),
  ('fin-video','خلّصت مونتاج الفيديو','كل دروس مونتاج الفيديو','✓','course','video',100,21),
  ('exam-python','امتحان بايثون','عدّيت امتحان بايثون','🎓','exam','python',1,22),
  ('exam-data','امتحان تحليل البيانات','عدّيت امتحان تحليل البيانات','🎓','exam','data',1,23),
  ('exam-exp','امتحان بناء الخبرات','عدّيت امتحان بناء الخبرات','🎓','exam','exp',1,24),
  ('exam-html','امتحان HTML وCSS','عدّيت امتحان HTML وCSS','🎓','exam','html',1,25),
  ('exam-security','امتحان الأمن السيبراني','عدّيت امتحان الأمن السيبراني','🎓','exam','security',1,26),
  ('exam-art','امتحان الرسم الرقمي','عدّيت امتحان الرسم الرقمي','🎓','exam','art',1,27),
  ('exam-video','امتحان مونتاج الفيديو','عدّيت امتحان مونتاج الفيديو','🎓','exam','video',1,28),
  ('lessons-1','١ درس','خلّص ١ درس','١','lessons',null,1,29),
  ('lessons-5','٥ درس','خلّص ٥ درس','٥','lessons',null,5,30),
  ('lessons-10','١٠ درس','خلّص ١٠ درس','١٠','lessons',null,10,31),
  ('lessons-25','٢٥ درس','خلّص ٢٥ درس','٢٥','lessons',null,25,32),
  ('lessons-50','٥٠ درس','خلّص ٥٠ درس','٥٠','lessons',null,50,33),
  ('lessons-75','٧٥ درس','خلّص ٧٥ درس','٧٥','lessons',null,75,34),
  ('lessons-100','١٠٠ درس','خلّص ١٠٠ درس','١٠٠','lessons',null,100,35),
  ('lessons-125','١٢٥ درس','خلّص ١٢٥ درس','١٢٥','lessons',null,125,36),
  ('lessons-150','١٥٠ درس','خلّص ١٥٠ درس','١٥٠','lessons',null,150,37),
  ('lessons-175','١٧٥ درس','خلّص ١٧٥ درس','١٧٥','lessons',null,175,38),
  ('lessons-200','٢٠٠ درس','خلّص ٢٠٠ درس','٢٠٠','lessons',null,200,39),
  ('streak-3','٣ أيام ورا بعض','ذاكر ٣ أيام متتالية','🔥','streak',null,3,40),
  ('streak-7','٧ أيام ورا بعض','ذاكر ٧ أيام متتالية','🔥','streak',null,7,41),
  ('streak-14','١٤ أيام ورا بعض','ذاكر ١٤ أيام متتالية','🔥','streak',null,14,42),
  ('streak-30','٣٠ أيام ورا بعض','ذاكر ٣٠ أيام متتالية','🔥','streak',null,30,43),
  ('points-60','٦٠ نقطة','اجمع ٦٠ نقطة','★','points',null,60,44),
  ('points-140','١٤٠ نقطة','اجمع ١٤٠ نقطة','★','points',null,140,45),
  ('points-260','٢٦٠ نقطة','اجمع ٢٦٠ نقطة','★','points',null,260,46),
  ('points-420','٤٢٠ نقطة','اجمع ٤٢٠ نقطة','★','points',null,420,47),
  ('points-640','٦٤٠ نقطة','اجمع ٦٤٠ نقطة','★','points',null,640,48),
  ('points-900','٩٠٠ نقطة','اجمع ٩٠٠ نقطة','★','points',null,900,49),
  ('points-1200','١٢٠٠ نقطة','اجمع ١٢٠٠ نقطة','★','points',null,1200,50),
  ('points-1550','١٥٥٠ نقطة','اجمع ١٥٥٠ نقطة','★','points',null,1550,51),
  ('points-2010','٢٠١٠ نقطة','اجمع ٢٠١٠ نقطة','★','points',null,2010,52),
  ('level-2','المستوى ٢','وصلت للمستوى ٢','⇧','level',null,2,53),
  ('level-3','المستوى ٣','وصلت للمستوى ٣','⇧','level',null,3,54),
  ('level-5','المستوى ٥','وصلت للمستوى ٥','⇧','level',null,5,55),
  ('level-7','المستوى ٧','وصلت للمستوى ٧','⇧','level',null,7,56),
  ('level-10','المستوى ١٠','وصلت للمستوى ١٠','⇧','level',null,10,57)
on conflict (code) do update
  set name = excluded.name, hint = excluded.hint, glyph = excluded.glyph,
      kind = excluded.kind, course = excluded.course, threshold = excluded.threshold, ord = excluded.ord;

-- 3) حساب إحصائيات المستخدم مرة واحدة
create or replace function public.bm_stats_for(p_uid uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public','pg_temp' as $$
declare
  v_lessons int := 0; v_points int := 0; v_courses int := 0; v_streak int := 0;
begin
  if p_uid is null then return jsonb_build_object('lessons',0,'points',0,'courses',0,'streak',0); end if;
  select count(*)::int into v_lessons from public.bm_progress where user_id = p_uid;
  select coalesce(sum(points),0)::int into v_points from (
    select points from public.bm_progress where user_id = p_uid
    union all
    select points from public.bm_awards where user_id = p_uid
  ) t;
  select count(distinct public.bm_course_of(lesson))::int into v_courses
    from public.bm_progress where user_id = p_uid and public.bm_course_of(lesson) is not null;
  with d as (
    select distinct (completed_at at time zone 'Africa/Cairo')::date as day
    from public.bm_progress where user_id = p_uid
  ), s as (
    select day, day - (row_number() over (order by day))::int as grp from d
  ), last as (
    select grp, max(day) as lastday from s group by grp order by max(day) desc limit 1
  )
  select coalesce((
    select case when l.lastday >= (current_date - 1) then (select count(*)::int from s where s.grp = l.grp) else 0 end
    from last l
  ), 0) into v_streak;
  return jsonb_build_object('lessons', v_lessons, 'points', v_points, 'courses', v_courses, 'streak', v_streak);
end $$;

create or replace function public.bm_badge_achieved(p_code text, p_uid uuid)
returns boolean language plpgsql stable security definer set search_path to 'public','pg_temp' as $$
declare
  b public.bm_badges; st jsonb; v_done int; v_total int; v_level int;
begin
  if p_uid is null then return false; end if;
  select * into b from public.bm_badges where code = p_code;
  if not found then return false; end if;
  st := public.bm_stats_for(p_uid);
  if b.kind = 'lessons' then return (st->>'lessons')::int >= b.threshold; end if;
  if b.kind = 'points'  then return (st->>'points')::int  >= b.threshold; end if;
  if b.kind = 'courses' then return (st->>'courses')::int >= b.threshold; end if;
  if b.kind = 'streak'  then return (st->>'streak')::int  >= b.threshold; end if;
  if b.kind = 'level' then
    v_level := case
      when (st->>'points')::int >= 2010 then 10 when (st->>'points')::int >= 1550 then 9
      when (st->>'points')::int >= 1200 then 8  when (st->>'points')::int >= 900 then 7
      when (st->>'points')::int >= 640 then 6   when (st->>'points')::int >= 420 then 5
      when (st->>'points')::int >= 260 then 4   when (st->>'points')::int >= 140 then 3
      when (st->>'points')::int >= 60 then 2 else 1 end;
    return v_level >= b.threshold;
  end if;
  if b.kind = 'exam' then
    return exists (select 1 from public.bm_exam_attempts a where a.user_id = p_uid and a.course = b.course and a.passed is true)
        or exists (select 1 from public.bm_progress g join public.bm_courses c on c.exam_lesson = g.lesson
                   where g.user_id = p_uid and c.id = b.course);
  end if;
  if b.kind = 'start' then
    return exists (select 1 from public.bm_progress g where g.user_id = p_uid and public.bm_course_of(g.lesson) = b.course);
  end if;
  if b.kind in ('course','half') then
    select count(*)::int into v_total from public.bm_lessons where course = b.course;
    select count(*)::int into v_done from public.bm_progress g
      join public.bm_lessons l on l.lesson = g.lesson
      where g.user_id = p_uid and l.course = b.course;
    if b.kind = 'course' then return v_total > 0 and v_done >= v_total; end if;
    return v_total > 0 and v_done * 2 >= v_total;
  end if;
  return false;
end $$;

-- 4) استلام الشارة: الأول بياخد أكتر نقط
create or replace function public.bm_badge_claim(p_code text)
returns jsonb language plpgsql security definer set search_path to 'public','pg_temp' as $$
declare
  v_uid uuid := auth.uid(); b public.bm_badges; v_rank int; v_pts int;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  select * into b from public.bm_badges where code = p_code;
  if not found then return jsonb_build_object('ok', false, 'error', 'unknown'); end if;
  if exists (select 1 from public.bm_badge_awards where user_id = v_uid and code = p_code) then
    return jsonb_build_object('ok', true, 'already', true);
  end if;
  if not public.bm_badge_achieved(p_code, v_uid) then
    return jsonb_build_object('ok', false, 'error', 'not_achieved');
  end if;
  select count(*)::int + 1 into v_rank from public.bm_badge_awards where code = p_code;
  v_pts := case when v_rank = 1 then 50 when v_rank = 2 then 30 when v_rank = 3 then 20 else 10 end;
  insert into public.bm_badge_awards(user_id, code, rank, points) values (v_uid, p_code, v_rank, v_pts);
  insert into public.bm_awards(user_id, kind, code, points, label, granted_by, sealed)
  values (v_uid, 'badge', p_code, v_pts, b.name, 'badge:' || v_rank, true);
  return jsonb_build_object('ok', true, 'rank', v_rank, 'points', v_pts, 'name', b.name);
end $$;

-- 5) بوابة بناء الخبرات: كل الكورسات وكل الشارات الأول
create or replace function public.bm_exp_unlocked(p_uid uuid)
returns boolean language plpgsql stable security definer set search_path to 'public','pg_temp' as $$
begin
  if p_uid is null then return false; end if;
  /* المدربين مش محتاجين يعدّوا البوابة: كل حاجة مفتوحة لهم */
  if exists (select 1 from public.bm_profiles p where p.id = p_uid and p.role = 'trainer') then return true; end if;
  if exists (
    select 1 from public.bm_lessons l
    where l.course <> 'exp'
      and not exists (select 1 from public.bm_progress g where g.user_id = p_uid and g.lesson = l.lesson)
  ) then return false; end if;
  /* شارات المسار نفسه (٢٠١-٢١٦) وشارة الدروس اللي مستحيلة بره المسار مش شروط،
     وإلا البوابة تبقى دائرية: لازم تخلّص المسار عشان تفتح المسار */
  if exists (
    select 1 from public.bm_badges b
    where coalesce(b.course, '') <> 'exp'
      and not (b.kind = 'lessons' and b.threshold > (select count(*) from public.bm_lessons where course <> 'exp'))
      and not public.bm_badge_achieved(b.code, p_uid)
  ) then return false; end if;
  return true;
end $$;

create or replace function public.bm_exp_state()
returns jsonb language plpgsql stable security definer set search_path to 'public','pg_temp' as $$
declare v_uid uuid := auth.uid(); v_missing int; v_badges int;
begin
  if v_uid is null then return jsonb_build_object('unlocked', false, 'signed_in', false); end if;
  select count(*)::int into v_missing from public.bm_lessons l
    where l.course <> 'exp'
      and not exists (select 1 from public.bm_progress g where g.user_id = v_uid and g.lesson = l.lesson);
  select count(*)::int into v_badges from public.bm_badges b where not public.bm_badge_achieved(b.code, v_uid);
  return jsonb_build_object(
    'unlocked', public.bm_exp_unlocked(v_uid),
    'signed_in', true,
    'lessons_left', v_missing,
    'badges_left', v_badges
  );
end $$;

-- 6) البوابة على الكتابة: مفيش نقطة ولا علامة درس في بناء الخبرات قبل ما تتفتح
create or replace function public.bm_award_lesson(p_lesson integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v_uid uuid := auth.uid(); v_ins boolean := false;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if p_lesson is null or p_lesson < 1 then raise exception 'BAD_LESSON'; end if;
  if public.bm_course_of(p_lesson) = 'exp' and not public.bm_exp_unlocked(v_uid) then
    return jsonb_build_object('saved', false, 'error', 'exp_locked');
  end if;
  insert into public.bm_progress (user_id, lesson, points) values (v_uid, p_lesson, 10)
  on conflict (user_id, lesson) do nothing;
  v_ins := found;
  return jsonb_build_object('saved', true, 'duplicate', not v_ins, 'points', case when v_ins then 10 else 0 end);
end $$;

create or replace function public.bm_marks_guard(p_lesson integer, p_uid uuid)
returns text language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $$
declare v_course text; v_first integer; v_prev boolean;
begin
  if p_uid is null then return 'auth'; end if;
  if p_lesson is null or p_lesson < 1 or p_lesson > 699 then return 'range'; end if;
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

-- 7) الأوائل: المدربين بره القايمة، والنقط بتحسب الجوائز كمان
create or replace function public.bm_leaderboard_data(p_limit integer default 50)
returns table(display_name text, points integer, lessons integer)
language sql stable security definer set search_path to 'public' as $$
  select p.nickname,
         (coalesce(sum(g.points), 0) + coalesce((select sum(a.points) from public.bm_awards a where a.user_id = p.id), 0))::integer,
         count(g.lesson)::integer
  from public.bm_profiles p
  left join public.bm_progress g on g.user_id = p.id
  where p.show_in_leaderboard is true
    and p.nickname is not null
    and coalesce(p.role, 'student') <> 'trainer'
  group by p.id, p.nickname
  order by 2 desc, 1 asc
  limit greatest(1, least(coalesce(p_limit, 50), 50))
$$;

revoke all on function public.bm_stats_for(uuid) from public, anon;
revoke all on function public.bm_badge_achieved(text, uuid) from public, anon;
revoke all on function public.bm_exp_unlocked(uuid) from public, anon;
revoke all on function public.bm_badge_claim(text) from public, anon;
revoke all on function public.bm_exp_state() from public, anon;
grant execute on function public.bm_badge_claim(text) to authenticated;
grant execute on function public.bm_exp_state() to authenticated;
grant execute on function public.bm_stats_for(uuid) to authenticated;
