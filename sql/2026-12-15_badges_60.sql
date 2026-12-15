-- 2026-12-15 — مجموعة الشارات النهائية: ٦٠ شارة (b01..b60) بأيقونات عمر، ١١ «قريبًا»
-- القديمة (٥٧) بتتشال من الواجهة بس: active=false، ومفيش أي حذف لسجلات المستخدمين.

-- 0) أعمدة جديدة على bm_badges
alter table public.bm_badges add column if not exists img    text;
alter table public.bm_badges add column if not exists rule   jsonb;
alter table public.bm_badges add column if not exists soon   boolean not null default false;
alter table public.bm_badges add column if not exists active boolean not null default true;
alter table public.bm_badges add column if not exists grp    integer not null default 0;

-- نوع الشارة بقى حر (القواعد بقت في rule)
alter table public.bm_badges drop constraint if exists bm_badges_kind_check;

-- 1) عدادات مشتقة من الاستخدام (اللي المنصة مش بتسجّله في جداولها)
create table if not exists public.bm_counters (
  user_id            uuid primary key references auth.users(id) on delete cascade,
  exercises_solved   integer not null default 0,
  exercises_no_hint  integer not null default 0,
  text_lessons       integer not null default 0,
  first_try_correct  integer not null default 0,
  code_lines_html    integer not null default 0,
  terminal_commands  integer not null default 0,
  tools_used         integer not null default 0,
  debug_solved       integer not null default 0,
  logic_solved       integer not null default 0,
  project_early      integer not null default 0,
  updated_at         timestamptz not null default now()
);

alter table public.bm_counters enable row level security;
drop policy if exists bm_counters_own on public.bm_counters;
create policy bm_counters_own on public.bm_counters for select to authenticated using (user_id = auth.uid());
revoke all on public.bm_counters from anon, authenticated;
grant select on public.bm_counters to authenticated;

-- 1ب) لقطات الترتيب اليومي (للشارات النادرة اللي بتقيس أيام متصلة في القمة)
create table if not exists public.bm_rank_days (
  user_id uuid not null references auth.users(id) on delete cascade,
  day     date not null,
  rank    integer not null,
  primary key (user_id, day)
);
alter table public.bm_rank_days enable row level security;
drop policy if exists bm_rank_days_own on public.bm_rank_days;
create policy bm_rank_days_own on public.bm_rank_days for select to authenticated using (user_id = auth.uid());
revoke all on public.bm_rank_days from anon, authenticated;
grant select on public.bm_rank_days to authenticated;

create or replace function public.bm_rank_snapshot()
returns jsonb language plpgsql security definer set search_path to 'public','pg_temp' as $$
declare v_today date := (now() at time zone 'Africa/Cairo')::date; v_n int := 0;
begin
  with pts as (
    select p.id,
           (coalesce((select sum(g.points) from public.bm_progress g where g.user_id = p.id), 0)
            + coalesce((select sum(a.points) from public.bm_awards a where a.user_id = p.id), 0))::int as pts
    from public.bm_profiles p
    where p.show_in_leaderboard is true and p.nickname is not null and coalesce(p.role,'student') <> 'trainer'
  ), ranked as (select id, (rank() over (order by pts desc, id))::int as rnk from pts)
  insert into public.bm_rank_days(user_id, day, rank)
  select id, v_today, rnk from ranked
  on conflict (user_id, day) do update set rank = excluded.rank;
  get diagnostics v_n = row_count;
  return jsonb_build_object('ok', true, 'day', v_today, 'rows', v_n);
end $$;

-- 2) الدوال اللي بتزوّد العدادات (المفتاح من قايمة مسموحة، والقيمة محدودة)
create or replace function public.bm_counter_add(p_key text, p_n integer default 1)
returns jsonb language plpgsql security definer set search_path to 'public','pg_temp' as $$
declare v_uid uuid := auth.uid(); v_n int := greatest(1, least(coalesce(p_n,1), 10)); v_col text;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  v_col := case p_key
    when 'exercises_solved'  then 'exercises_solved'
    when 'exercises_no_hint' then 'exercises_no_hint'
    when 'text_lessons'      then 'text_lessons'
    when 'first_try_correct' then 'first_try_correct'
    when 'code_lines_html'   then 'code_lines_html'
    when 'terminal_commands' then 'terminal_commands'
    when 'tools_used'        then 'tools_used'
    when 'debug_solved'      then 'debug_solved'
    when 'logic_solved'      then 'logic_solved'
    when 'project_early'     then 'project_early'
    else null end;
  if v_col is null then return jsonb_build_object('ok', false, 'error', 'unknown_key'); end if;
  insert into public.bm_counters(user_id) values (v_uid) on conflict (user_id) do nothing;
  execute format('update public.bm_counters set %I = least(%I + $1, 100000), updated_at = now() where user_id = $2', v_col, v_col)
    using v_n, v_uid;
  return jsonb_build_object('ok', true, 'key', v_col, 'added', v_n);
end $$;

create or replace function public.bm_counter_max(p_key text, p_value integer)
returns jsonb language plpgsql security definer set search_path to 'public','pg_temp' as $$
declare v_uid uuid := auth.uid(); v_val int := greatest(0, least(coalesce(p_value,0), 100000)); v_col text;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  v_col := case p_key
    when 'code_lines_html' then 'code_lines_html'
    when 'terminal_commands' then 'terminal_commands'
    when 'tools_used' then 'tools_used'
    else null end;
  if v_col is null then return jsonb_build_object('ok', false, 'error', 'unknown_key'); end if;
  insert into public.bm_counters(user_id) values (v_uid) on conflict (user_id) do nothing;
  execute format('update public.bm_counters set %I = greatest(%I, $1), updated_at = now() where user_id = $2', v_col, v_col)
    using v_val, v_uid;
  return jsonb_build_object('ok', true, 'key', v_col, 'value', v_val);
end $$;

-- 3) إحصائيات المستخدم مرة واحدة (كل اللي الشارات بتحتاجه)
create or replace function public.bm_stats2(p_uid uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public','pg_temp' as $$
declare
  v_lessons int := 0; v_points int := 0; v_courses int := 0; v_streak int := 0;
  v_exams int := 0; v_best numeric := 0; v_certs int := 0; v_videos int := 0;
  v_q int := 0; v_qd int := 0; v_day int := 0; v_week int := 0; v_active int := 0;
  v_signup int := 0; v_projects int := 0; v_level int := 1; v_ctr jsonb := '{}'::jsonb;
  v_signup_day int := 0; v_e80 int := 0; v_e90 int := 0; v_rank int := null;
  v_retake int := 0; v_cweek int := 0; v_ctotal int := 0; v_rs1 int := 0; v_rs10 int := 0;
begin
  if p_uid is null then return '{}'::jsonb; end if;
  select count(*)::int into v_lessons from public.bm_progress where user_id = p_uid;
  select coalesce(sum(points),0)::int into v_points from (
    select points from public.bm_progress where user_id = p_uid
    union all select points from public.bm_awards where user_id = p_uid) t;
  select count(distinct public.bm_course_of(lesson))::int into v_courses
    from public.bm_progress where user_id = p_uid and public.bm_course_of(lesson) is not null;
  with d as (select distinct (completed_at at time zone 'Africa/Cairo')::date as day from public.bm_progress where user_id = p_uid),
       s as (select day, day - (row_number() over (order by day))::int grp from d),
       last as (select grp, max(day) lastday from s group by grp order by max(day) desc limit 1)
  select coalesce((select case when l.lastday >= current_date - 1 then (select count(*)::int from s where s.grp = l.grp) else 0 end from last l),0) into v_streak;
  select count(*)::int into v_exams from public.bm_exam_attempts where user_id = p_uid and passed is true;
  select coalesce(max(case when total > 0 then right_count * 100.0 / total else 0 end),0) into v_best
    from public.bm_exam_attempts where user_id = p_uid;
  select count(*)::int into v_certs from public.bm_certificates where user_id = p_uid;
  select count(*)::int into v_videos from public.bm_lesson_marks where user_id = p_uid and video_done is true;
  select coalesce(sum(total),0)::int into v_q from public.bm_exam_attempts where user_id = p_uid;
  select coalesce(sum(total),0)::int into v_qd from public.bm_exam_attempts where user_id = p_uid and course = 'data';
  select coalesce(max(n),0)::int into v_day from (
    select (completed_at at time zone 'Africa/Cairo')::date as day, count(*) n
    from public.bm_progress where user_id = p_uid group by 1) x;
  select coalesce(max(c),0)::int into v_week from (
    select (select count(*) from (select distinct (completed_at at time zone 'Africa/Cairo')::date as day from public.bm_progress where user_id = p_uid) d2
            where d2.day between d.day and d.day + 6) c
    from (select distinct (completed_at at time zone 'Africa/Cairo')::date as day from public.bm_progress where user_id = p_uid) d) y;
  select count(distinct (completed_at at time zone 'Africa/Cairo')::date)::int into v_active
    from public.bm_progress where user_id = p_uid;
  select coalesce(current_date - (created_at at time zone 'Africa/Cairo')::date, 0)::int into v_signup
    from public.bm_profiles where id = p_uid;
  select count(*)::int into v_projects from public.bm_submissions where user_id = p_uid;
  v_level := case when v_points >= 2010 then 10 when v_points >= 1550 then 9 when v_points >= 1200 then 8
                  when v_points >= 900 then 7 when v_points >= 640 then 6 when v_points >= 420 then 5
                  when v_points >= 260 then 4 when v_points >= 140 then 3 when v_points >= 60 then 2 else 1 end;
  select coalesce(to_jsonb(c) - 'user_id' - 'updated_at', '{}'::jsonb) into v_ctr
    from public.bm_counters c where c.user_id = p_uid;
  /* درس في نفس يوم التسجيل */
  select case when exists (
    select 1 from public.bm_progress g join public.bm_profiles p on p.id = g.user_id
    where g.user_id = p_uid
      and (g.completed_at at time zone 'Africa/Cairo')::date = (p.created_at at time zone 'Africa/Cairo')::date
  ) then 1 else 0 end into v_signup_day;
  /* امتحانات بنسبة ٨٠ و٩٠ (كورسات مختلفة) */
  select count(distinct course)::int into v_e80 from public.bm_exam_attempts
    where user_id = p_uid and total > 0 and right_count * 100.0 / total >= 80;
  select count(distinct course)::int into v_e90 from public.bm_exam_attempts
    where user_id = p_uid and total > 0 and right_count * 100.0 / total >= 90;
  /* رتبة المستخدم في ترتيب المنصة (المدربين بره القايمة) */
  with pts as (
    select p.id,
           (coalesce((select sum(g.points) from public.bm_progress g where g.user_id = p.id), 0)
            + coalesce((select sum(a.points) from public.bm_awards a where a.user_id = p.id), 0))::int as pts
    from public.bm_profiles p
    where p.show_in_leaderboard is true and p.nickname is not null and coalesce(p.role,'student') <> 'trainer'
  ), me as (select pts from pts where id = p_uid)
  select case when (select count(*) from me) = 0 then null
              else (select count(*)::int + 1 from pts x, me where x.pts > me.pts) end into v_rank;
  /* إعادة امتحان رسب فيه وعدّاه */
  select count(distinct a.course)::int into v_retake from public.bm_exam_attempts a
    where a.user_id = p_uid and a.passed is true
      and exists (select 1 from public.bm_exam_attempts f
                  where f.user_id = p_uid and f.course = a.course and f.passed is false and f.started_at < a.started_at);
  /* أيام متصلة في القمة (من لقطات الترتيب) */
  with d as (select day from public.bm_rank_days where user_id = p_uid and rank <= 1),
       s2 as (select day, day - (row_number() over (order by day))::int grp from d),
       l2 as (select grp, max(day) lastday from s2 group by grp order by max(day) desc limit 1)
  select coalesce((select case when x.lastday >= current_date - 1 then (select count(*)::int from s2 where s2.grp = x.grp) else 0 end from l2 x),0) into v_rs1;
  with d as (select day from public.bm_rank_days where user_id = p_uid and rank <= 10),
       s2 as (select day, day - (row_number() over (order by day))::int grp from d),
       l2 as (select grp, max(day) lastday from s2 group by grp order by max(day) desc limit 1)
  select coalesce((select case when x.lastday >= current_date - 1 then (select count(*)::int from s2 where s2.grp = x.grp) else 0 end from l2 x),0) into v_rs10;
  /* كورسين مكتملين في أسبوع واحد */
  select count(*)::int into v_ctotal from public.bm_courses;
  with done as (
    select l.course, max(g.completed_at) fin, count(*) n,
           (select count(*) from public.bm_lessons ll where ll.course = l.course) tot
    from public.bm_progress g join public.bm_lessons l on l.lesson = g.lesson
    where g.user_id = p_uid group by l.course)
  select coalesce(max(c),0)::int into v_cweek from (
    select (select count(*) from done d2 where d2.n >= d2.tot
              and d2.fin between d.fin - interval '6 days' and d.fin) c
    from done d where d.n >= d.tot) z;
  return jsonb_build_object(
    'lessons', v_lessons, 'points', v_points, 'courses', v_courses, 'streak', v_streak,
    'exams', v_exams, 'best_exam', round(v_best)::int, 'certs', v_certs, 'videos', v_videos,
    'questions', v_q, 'questions_data', v_qd, 'lessons_day', v_day, 'lessons_week', v_week,
    'active_days', v_active, 'signup_days', coalesce(v_signup,0), 'projects', v_projects,
    'level', v_level, 'counters', coalesce(v_ctr, '{}'::jsonb),
    'lesson_signup_day', v_signup_day, 'exams80', v_e80, 'exams90', v_e90,
    'rank', v_rank, 'retake_passed', v_retake, 'courses_week', v_cweek, 'courses_total', v_ctotal,
    'rank_streak_1', v_rs1, 'rank_streak_10', v_rs10);
end $$;

-- 4) تقدم شارة واحدة: cur / target / ok
create or replace function public.bm_badge_calc(p_code text, p_uid uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public','pg_temp' as $$
declare
  b public.bm_badges; r jsonb; st jsonb; k text; v_cur int := 0; v_tgt int := 0; v_ok boolean := false;
  v_done int := 0; v_total int := 0; v_days int;
begin
  select * into b from public.bm_badges where code = p_code;
  if not found then return jsonb_build_object('cur',0,'target',0,'ok',false); end if;
  if p_uid is null or b.soon then return jsonb_build_object('cur',0,'target',0,'ok',false); end if;
  r := coalesce(b.rule, '{}'::jsonb); st := public.bm_stats2(p_uid);
  k := coalesce(r->>'k',''); v_tgt := coalesce((r->>'n')::int, 0);

  if k = 'lessons' then v_cur := (st->>'lessons')::int;
  elsif k = 'courses' then v_cur := (st->>'courses')::int;
  elsif k = 'points' then v_cur := (st->>'points')::int;
  elsif k = 'level' then v_cur := (st->>'level')::int;
  elsif k = 'streak' then v_cur := (st->>'streak')::int;
  elsif k = 'exams_passed' then v_cur := (st->>'exams')::int;
  elsif k = 'exam_score' then v_cur := (st->>'best_exam')::int;
  elsif k = 'certificates' then v_cur := (st->>'certs')::int;
  elsif k = 'videos' then v_cur := (st->>'videos')::int;
  elsif k = 'questions' then v_cur := (st->>'questions')::int;
  elsif k = 'questions_course' then v_cur := (st->>'questions_data')::int;
  elsif k = 'lessons_day' then v_cur := (st->>'lessons_day')::int;
  elsif k = 'lessons_week' then v_cur := (st->>'lessons_week')::int;
  elsif k = 'active_days' then v_cur := (st->>'active_days')::int;
  elsif k = 'signup_days' then v_cur := (st->>'signup_days')::int;
  elsif k = 'projects' then v_cur := (st->>'projects')::int;
  elsif k = 'lesson_signup_day' then v_cur := (st->>'lesson_signup_day')::int;
  elsif k = 'exams80' then v_cur := (st->>'exams80')::int;
  elsif k = 'exams90' then v_cur := (st->>'exams90')::int;
  elsif k = 'retake_passed' then v_cur := (st->>'retake_passed')::int;
  elsif k = 'courses_week' then v_cur := (st->>'courses_week')::int;
  elsif k = 'rank_streak' then
    v_tgt := greatest(1, coalesce((r->>'n')::int, 1));
    v_cur := case when coalesce((r->>'max')::int,10) <= 1 then (st->>'rank_streak_1')::int
                  else (st->>'rank_streak_10')::int end;
    return jsonb_build_object('cur', v_cur, 'target', v_tgt, 'ok', v_cur >= v_tgt);
  elsif k = 'all_courses_cert' then
    v_cur := (st->>'courses')::int; v_tgt := greatest(1, coalesce((st->>'courses_total')::int, 7));
    return jsonb_build_object('cur', v_cur, 'target', v_tgt,
      'ok', v_tgt > 0 and v_cur >= v_tgt and coalesce((st->>'certs')::int,0) >= 1);
  elsif k = 'all_courses' then
    v_cur := (st->>'courses')::int; v_tgt := greatest(1, coalesce((st->>'courses_total')::int, 7));
    return jsonb_build_object('cur', v_cur, 'target', v_tgt, 'ok', v_tgt > 0 and v_cur >= v_tgt);
  elsif k = 'rank_max' then
    if (st->>'rank') is null then return jsonb_build_object('cur',0,'target',v_tgt,'ok',false); end if;
    v_cur := greatest(0, v_tgt - (st->>'rank')::int + 1);
    return jsonb_build_object('cur', least(v_cur, v_tgt), 'target', v_tgt, 'ok', (st->>'rank')::int <= v_tgt);
  elsif k = 'rank_eq' then
    if (st->>'rank') is null then return jsonb_build_object('cur',0,'target',1,'ok',false); end if;
    return jsonb_build_object('cur', case when (st->>'rank')::int = 1 then 1 else 0 end, 'target', 1,
                              'ok', (st->>'rank')::int = 1);
  elsif k = 'counter' then
    v_cur := coalesce((st->'counters'->>(r->>'key'))::int, 0);
  elsif k = 'course_done' then
    select count(*)::int into v_total from public.bm_lessons where course = r->>'course';
    select count(*)::int into v_done from public.bm_progress g join public.bm_lessons l on l.lesson = g.lesson
      where g.user_id = p_uid and l.course = r->>'course';
    v_cur := v_done; v_tgt := v_total; v_ok := v_total > 0 and v_done >= v_total;
  elsif k = 'course_project' then
    select count(*)::int into v_total from public.bm_lessons where course = r->>'course';
    select count(*)::int into v_done from public.bm_progress g join public.bm_lessons l on l.lesson = g.lesson
      where g.user_id = p_uid and l.course = r->>'course';
    v_cur := v_done; v_tgt := v_total;
    v_ok := v_total > 0 and v_done >= v_total
        and exists (select 1 from public.bm_submissions s where s.user_id = p_uid and s.course = r->>'course');
  elsif k = 'course_any_days' then
    v_days := coalesce((r->>'n')::int, 7);
    with c as (
      select ls.course as crs, min(g.completed_at) as f_ts, max(g.completed_at) as l_ts, count(*) as n_done,
             (select count(*) from public.bm_lessons ll where ll.course = ls.course) as tot
      from public.bm_progress g join public.bm_lessons ls on ls.lesson = g.lesson
      where g.user_id = p_uid group by ls.course),
    agg as (
      select coalesce(bool_or(tot > 0 and n_done >= tot and (l_ts - f_ts) <= make_interval(days => v_days)), false) as ok,
             coalesce(min(case when tot > 0 and n_done >= tot then extract(epoch from (l_ts - f_ts))/86400 end), 0)::int as days
      from c)
    select agg.ok, agg.days into v_ok, v_cur from agg;
    v_tgt := v_days; if v_ok then v_cur := v_days; end if;
  elsif k = 'start_after_done' then
    with c as (
      select ls.course as crs, min(g.completed_at) as f_ts, max(g.completed_at) as l_ts
      from public.bm_progress g join public.bm_lessons ls on ls.lesson = g.lesson
      where g.user_id = p_uid group by ls.course)
    select count(*)::int into v_cur from c x join c y on y.crs <> x.crs and y.f_ts > x.l_ts;
    v_ok := v_cur >= greatest(1, v_tgt);
  elsif k = 'all_others' then
    select count(*)::int into v_cur from public.bm_badges x
      where x.active and not x.soon and x.code <> b.code
        and (public.bm_badge_calc(x.code, p_uid)->>'ok')::boolean;
    v_tgt := 59;
  elsif k = 'soon' then
    return jsonb_build_object('cur',0,'target',0,'ok',false);
  end if;

  if v_tgt = 0 and k not in ('all_others') then v_tgt := greatest(1, coalesce((r->>'n')::int, 1)); end if;
  if k not in ('course_done','course_project','course_any_days','all_others') then
    v_ok := v_cur >= v_tgt;
  end if;
  return jsonb_build_object('cur', greatest(v_cur,0), 'target', greatest(v_tgt,1), 'ok', coalesce(v_ok,false));
end $$;

-- 5) الشارة اتحققت ولا لأ (بنفس التوقيع القديم عشان الكود والبوكابة يفضلوا شغالين)
create or replace function public.bm_badge_achieved(p_code text, p_uid uuid)
returns boolean language sql stable security definer set search_path to 'public','pg_temp' as $$
  select coalesce((public.bm_badge_calc(p_code, p_uid)->>'ok')::boolean, false)
$$;

-- 6) تقدم كل الشارات مرة واحدة للواجهة
create or replace function public.bm_badge_progress()
returns jsonb language plpgsql stable security definer set search_path to 'public','pg_temp' as $$
declare v_uid uuid := auth.uid(); out jsonb;
begin
  if v_uid is null then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(jsonb_build_object('code', x.code) || public.bm_badge_calc(x.code, v_uid) order by x.ord), '[]'::jsonb)
    into out
    from public.bm_badges x where x.active;
  return out;
end $$;

-- 7) استلام كل الشارات: الشغالة بس
create or replace function public.bm_badge_claim_all()
returns jsonb language plpgsql security definer set search_path to 'public','pg_temp' as $$
declare v_uid uuid := auth.uid(); r record; v_rank int; v_pts int; v_n int := 0; v_pts_sum int := 0;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  for r in select b.* from public.bm_badges b
            where b.active and not b.soon
              and not exists (select 1 from public.bm_badge_awards a where a.user_id = v_uid and a.code = b.code)
              and public.bm_badge_achieved(b.code, v_uid)
            order by b.ord loop
    select count(*)::int + 1 into v_rank from public.bm_badge_awards where code = r.code;
    v_pts := case when v_rank = 1 then 50 when v_rank = 2 then 30 when v_rank = 3 then 20 else 10 end;
    insert into public.bm_badge_awards(user_id, code, rank, points) values (v_uid, r.code, v_rank, v_pts)
      on conflict (user_id, code) do nothing;
    insert into public.bm_awards(user_id, kind, code, points, label, granted_by, sealed)
      values (v_uid, 'badge', r.code, v_pts, r.name, 'badge:' || v_rank, true);
    v_n := v_n + 1; v_pts_sum := v_pts_sum + v_pts;
  end loop;
  return jsonb_build_object('ok', true, 'claimed', v_n, 'points', v_pts_sum);
end $$;

-- 8) بوابة بناء الخبرات: كل دروس الكورسات التانية + امتحاناتها الستة (بدل شرط الشارات القديم)
create or replace function public.bm_exp_unlocked(p_uid uuid)
returns boolean language plpgsql stable security definer set search_path to 'public','pg_temp' as $$
begin
  if p_uid is null then return false; end if;
  if exists (select 1 from public.bm_profiles p where p.id = p_uid and p.role = 'trainer') then return true; end if;
  if exists (
    select 1 from public.bm_lessons l
    where l.course <> 'exp'
      and not exists (select 1 from public.bm_progress g where g.user_id = p_uid and g.lesson = l.lesson)
  ) then return false; end if;
  if exists (
    select 1 from public.bm_courses c
    where c.id <> 'exp'
      and exists (select 1 from public.bm_exam_bank b where b.course = c.id and b.active)
      and not exists (select 1 from public.bm_exam_attempts a where a.user_id = p_uid and a.course = c.id and a.passed is true)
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
  select count(*)::int into v_badges from public.bm_badges b
    where b.active and not b.soon and not public.bm_badge_achieved(b.code, v_uid);
  return jsonb_build_object('unlocked', public.bm_exp_unlocked(v_uid), 'signed_in', true,
    'lessons_left', v_missing, 'badges_left', v_badges);
end $$;

-- 9) الشارات الستين
insert into public.bm_badges (code, name, hint, glyph, kind, course, threshold, ord, img, rule, soon, active, grp) values
 ('b01','بداية الرحلة','أول درس تخلصه','','lessons',null,1,1,'assets/badges-60/b01.png','{"k":"lessons","n":1}',false,true,1),
 ('b02','الطالب المجتهد','أول كورس تخلصه ١٠٠٪','','courses',null,1,2,'assets/badges-60/b02.png','{"k":"courses","n":1}',false,true,1),
 ('b03','مطور مبتدئ','تخلص درس في أول يوم من تسجيلك','','exam',null,1,3,'assets/badges-60/b03.png','{"k":"lesson_signup_day","n":1}',false,true,1),
 ('b04','أول إنجاز','أول امتحان تعديه','','exam',null,1,4,'assets/badges-60/b04.png','{"k":"exams_passed","n":1}',false,true,1),
 ('b05','خبير البرمجة','تخلص كورس بايثون كامل','','course','python',100,5,'assets/badges-60/b05.png','{"k":"course_done","course":"python"}',false,true,1),
 ('b06','دقة عالية','٩٠٪ أو أكتر في أي امتحان','','exam',null,90,6,'assets/badges-60/b06.png','{"k":"exam_score","n":90}',false,true,1),
 ('b07','عقل مبرمج','٢٥ سؤال في بنك الأسئلة','','exam',null,25,7,'assets/badges-60/b07.png','{"k":"questions","n":25}',false,true,2),
 ('b08','مبدع الحلول','تجيب ١٠٠٪ في أي امتحان','','exam',null,100,8,'assets/badges-60/b08.png','{"k":"exam_score","n":100}',false,true,2),
 ('b09','محل الألغاز','٥٠ سؤال في بنك الأسئلة','','exam',null,50,9,'assets/badges-60/b09.png','{"k":"questions","n":50}',false,true,2),
 ('b10','خبير الأكواد','١٠٠ سؤال في بنك الأسئلة','','exam',null,100,10,'assets/badges-60/b10.png','{"k":"questions","n":100}',false,true,2),
 ('b11','مطور متميز','تخلص كورس HTML وCSS','','course','html',100,11,'assets/badges-60/b11.png','{"k":"course_done","course":"html"}',false,true,2),
 ('b12','متعلم نشط','٥ دروس في أسبوع واحد','','lessons',null,5,12,'assets/badges-60/b12.png','{"k":"lessons_week","n":5}',false,true,2),
 ('b13','ملتزم يوميًا','٣ أيام متتالية','','streak',null,3,13,'assets/badges-60/b13.png','{"k":"streak","n":3}',false,true,3),
 ('b14','مستمر في التعلم','٧ أيام متتالية','','streak',null,7,14,'assets/badges-60/b14.png','{"k":"streak","n":7}',false,true,3),
 ('b15','سرعة فائقة','تخلص كورس في ٧ أيام من أول درس فيه','','course',null,7,15,'assets/badges-60/b15.png','{"k":"course_any_days","n":7}',false,true,3),
 ('b16','ملك البرمجة','٣٠ يوم متتالي','','streak',null,30,16,'assets/badges-60/b16.png','{"k":"streak","n":30}',false,true,3),
 ('b17','صندوق المعرفة','١٠ دروس مكتملة','','lessons',null,10,17,'assets/badges-60/b17.png','{"k":"lessons","n":10}',false,true,3),
 ('b18','شهادة إتقان','تاخد أول شهادة','','exam',null,1,18,'assets/badges-60/b18.png','{"k":"certificates","n":1}',false,true,3),
 ('b19','مشاهد ذكي','٥ دروس فيديو كاملة','','lessons',null,5,19,'assets/badges-60/b19.png','{"k":"videos","n":5}',false,true,4),
 ('b20','قارئ متميز','٢٠ درس مكتمل','','lessons',null,20,20,'assets/badges-60/b20.png','{"k":"lessons","n":20}',false,true,4),
 ('b21','مجيب متميز','٨٠٪ أو أكتر في ٣ امتحانات','','exam',null,3,21,'assets/badges-60/b21.png','{"k":"exams80","n":3}',false,true,4),
 ('b22','أمان وخصوصية','تخلص كورس الأمن السيبراني','','course','security',100,22,'assets/badges-60/b22.png','{"k":"course_done","course":"security"}',false,true,4),
 ('b23','محترف المستوى','توصل المستوى ٥','','level',null,5,23,'assets/badges-60/b23.png','{"k":"level","n":5}',false,true,4),
 ('b24','بطل الاختبارات','تعدّي ٥ امتحانات','','exam',null,5,24,'assets/badges-60/b24.png','{"k":"exams_passed","n":5}',false,true,4),
 ('b25','مواطن رقمي','تخلص ٣ كورسات','','courses',null,3,25,'assets/badges-60/b25.png','{"k":"courses","n":3}',false,true,5),
 ('b26','خبير قواعد البيانات','تخلص كورس تحليل البيانات','','course','data',100,26,'assets/badges-60/b26.png','{"k":"course_done","course":"data"}',false,true,5),
 ('b27','مطور الموبايل','قريبًا','','soon',null,0,27,'assets/badges-60/b27.png','{"k":"soon"}',true,true,5),
 ('b28','خبير السحابة','قريبًا','','soon',null,0,28,'assets/badges-60/b28.png','{"k":"soon"}',true,true,5),
 ('b29','خبير الذكاء الاصطناعي','قريبًا','','soon',null,0,29,'assets/badges-60/b29.png','{"k":"soon"}',true,true,5),
 ('b30','مطور الألعاب','قريبًا','','soon',null,0,30,'assets/badges-60/b30.png','{"k":"soon"}',true,true,5),
 ('b31','مبدع التصميم','تخلص كورس الرسم الرقمي','','course','art',100,31,'assets/badges-60/b31.png','{"k":"course_done","course":"art"}',false,true,6),
 ('b32','صانع المحتوى','تخلص كورس مونتاج الفيديو','','course','video',100,32,'assets/badges-60/b32.png','{"k":"course_done","course":"video"}',false,true,6),
 ('b33','محلل البيانات','تحل ٢٠ سؤال في مسار تحليل البيانات','','exam',null,20,33,'assets/badges-60/b33.png','{"k":"questions_course","course":"data","n":20}',false,true,6),
 ('b34','إنجاز في الوقت','تسلّم مشروع','','exam',null,1,34,'assets/badges-60/b34.png','{"k":"projects","n":1}',false,true,6),
 ('b35','روح الفريق','تكون في أول ٥٠ في ترتيب المنصة','','exam',null,50,35,'assets/badges-60/b35.png','{"k":"rank_max","n":50}',false,true,6),
 ('b36','بداية جديدة','تبدأ كورس جديد بعد ما خلصت واحد','','courses',null,1,36,'assets/badges-60/b36.png','{"k":"start_after_done","n":1}',false,true,6),
 ('b37','خبير الواجهة','تكتب ٥٠ سطر HTML/CSS في المحرر','','exam',null,50,37,'assets/badges-60/b37.png','{"k":"counter","key":"code_lines_html","n":50}',false,true,7),
 ('b38','مصلح الأخطاء','ترجع لامتحان رسبت فيه وتعديه','','exam',null,1,38,'assets/badges-60/b38.png','{"k":"retake_passed","n":1}',false,true,7),
 ('b39','خبير الأدوات','تستخدم المحرر والطرفية وبنك الأسئلة','','exam',null,3,39,'assets/badges-60/b39.png','{"k":"counter","key":"tools_used","n":3}',false,true,7),
 ('b40','محترف الطرفية','٣٠ يوم نشاط','','exam',null,30,40,'assets/badges-60/b40.png','{"k":"active_days","n":30}',false,true,7),
 ('b41','خبير الاستعلامات','قريبًا (كورس قواعد البيانات)','','soon',null,0,41,'assets/badges-60/b41.png','{"k":"soon"}',true,true,7),
 ('b42','مفكر تقني','٩٠٪ أو أكتر في ٣ امتحانات','','exam',null,3,42,'assets/badges-60/b42.png','{"k":"exams90","n":3}',false,true,7),
 ('b43','حماية متقدمة','قريبًا (الأمن المتقدم)','','soon',null,0,43,'assets/badges-60/b43.png','{"k":"soon"}',true,true,8),
 ('b44','أمين المعلومات','تخلص كورس الأمن وتسلّم مشروعه','','course','security',100,44,'assets/badges-60/b44.png','{"k":"course_project","course":"security"}',false,true,8),
 ('b45','نجمة المنصة','أول ١٠ في ترتيب المنصة ٣٠ يوم متصل','','exam',null,30,45,'assets/badges-60/b45.png','{"k":"rank_streak","max":10,"n":30}',false,true,8),
 ('b46','مطور سريع','تخلص ٣ دروس في يوم واحد','','lessons',null,3,46,'assets/badges-60/b46.png','{"k":"lessons_day","n":3}',false,true,8),
 ('b47','محترف السرعة','تخلص كورس في ٣ أيام','','course',null,3,47,'assets/badges-60/b47.png','{"k":"course_any_days","n":3}',false,true,8),
 ('b48','قمة التحدي','تخلص كورس بناء الخبرات','','course','exp',100,48,'assets/badges-60/b48.png','{"k":"course_done","course":"exp"}',false,true,8),
 ('b49','مبتكر الأفكار','تخلص كورسين في أسبوع واحد','','exam',null,2,49,'assets/badges-60/b49.png','{"k":"courses_week","n":2}',false,true,9),
 ('b50','خبير التواصل','١٠ دروس في أسبوع واحد','','exam',null,10,50,'assets/badges-60/b50.png','{"k":"lessons_week","n":10}',false,true,9),
 ('b51','مؤثر إيجابي','٥ كورسات مكتملة','','courses',null,5,51,'assets/badges-60/b51.png','{"k":"courses","n":5}',false,true,9),
 ('b52','قائد المجتمع','أول ١٠ في ترتيب المنصة ٧ أيام متصلة','','exam',null,7,52,'assets/badges-60/b52.png','{"k":"rank_streak","max":10,"n":7}',false,true,9),
 ('b53','صديق المنصة','٩٠ يوم من تسجيلك','','exam',null,90,53,'assets/badges-60/b53.png','{"k":"signup_days","n":90}',false,true,9),
 ('b54','مستوى متقدم','توصل المستوى ١٠','','level',null,10,54,'assets/badges-60/b54.png','{"k":"level","n":10}',false,true,9),
 ('b55','الماسة البرمجية','٥٠٠٠ نقطة','','points',null,5000,55,'assets/badges-60/b55.png','{"k":"points","n":5000}',false,true,10),
 ('b56','أسطورة البرمجة','تخلص الـ٧ كورسات وتاخد شهادة','','courses',null,7,56,'assets/badges-60/b56.png','{"k":"all_courses_cert","n":7}',false,true,10),
 ('b57','متعلم مدى الحياة','٣٦٥ يوم نشاط','','lessons',null,365,57,'assets/badges-60/b57.png','{"k":"active_days","n":365}',false,true,10),
 ('b58','ملك التحديات','الأول في ترتيب المنصة ٧ أيام متصلة','','exam',null,7,58,'assets/badges-60/b58.png','{"k":"rank_streak","max":1,"n":7}',false,true,10),
 ('b59','حارس المعرفة','تجاوب ١٠٠٠ سؤال','','exam',null,1000,59,'assets/badges-60/b59.png','{"k":"questions","n":1000}',false,true,10),
 ('b60','بطل المنصة','الأول في ترتيب المنصة ٣٠ يوم متصل','','exam',null,30,60,'assets/badges-60/b60.png','{"k":"rank_streak","max":1,"n":30}',false,true,10)
on conflict (code) do update set
  name = excluded.name, hint = excluded.hint, glyph = excluded.glyph, kind = excluded.kind,
  course = excluded.course, threshold = excluded.threshold, ord = excluded.ord, img = excluded.img,
  rule = excluded.rule, soon = excluded.soon, active = excluded.active, grp = excluded.grp;

-- 10) القديمة تتشال من الواجهة بس (مفيش حذف)
update public.bm_badges set active = false where code !~ '^b[0-9]{2}$';

-- 11) الصلاحيات
revoke all on function public.bm_stats2(uuid) from public, anon;
revoke all on function public.bm_badge_calc(text, uuid) from public, anon;
revoke all on function public.bm_counter_add(text, integer) from public, anon;
revoke all on function public.bm_counter_max(text, integer) from public, anon;
revoke all on function public.bm_badge_progress() from public, anon;
revoke all on function public.bm_rank_snapshot() from public, anon;
grant execute on function public.bm_counter_add(text, integer) to authenticated;
grant execute on function public.bm_counter_max(text, integer) to authenticated;
grant execute on function public.bm_badge_progress() to authenticated;
grant execute on function public.bm_rank_snapshot() to authenticated;
grant execute on function public.bm_stats2(uuid) to authenticated;
grant execute on function public.bm_badge_calc(text, uuid) to authenticated;

grant select on public.bm_badges to anon, authenticated;
