-- 2026-12-15 — تسريع صفحة الشارات: حساب الإحصائيات مرة واحدة لكل الستين شارة
drop function if exists public.bm_badge_calc(text, uuid);

create or replace function public.bm_badge_calc(p_code text, p_uid uuid, p_stats jsonb default null)
returns jsonb language plpgsql stable security definer set search_path to 'public','pg_temp' as $$
declare
  b public.bm_badges; r jsonb; st jsonb; k text; v_cur int := 0; v_tgt int := 0; v_ok boolean := false;
  v_done int := 0; v_total int := 0; v_days int;
begin
  select * into b from public.bm_badges where code = p_code;
  if not found then return jsonb_build_object('cur',0,'target',0,'ok',false); end if;
  if p_uid is null or b.soon then return jsonb_build_object('cur',0,'target',0,'ok',false); end if;
  r := coalesce(b.rule, '{}'::jsonb); st := coalesce(p_stats, public.bm_stats2(p_uid));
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
        and (public.bm_badge_calc(x.code, p_uid, st)->>'ok')::boolean;
    v_tgt := 54;
  elsif k = 'soon' then
    return jsonb_build_object('cur',0,'target',0,'ok',false);
  end if;

  if v_tgt = 0 and k not in ('all_others') then v_tgt := greatest(1, coalesce((r->>'n')::int, 1)); end if;
  if k not in ('course_done','course_project','course_any_days','all_others') then
    v_ok := v_cur >= v_tgt;
  end if;
  return jsonb_build_object('cur', greatest(v_cur,0), 'target', greatest(v_tgt,1), 'ok', coalesce(v_ok,false));
end $$;

create or replace function public.bm_badge_progress()
returns jsonb language plpgsql stable security definer set search_path to 'public','pg_temp' as $$
declare v_uid uuid := auth.uid(); st jsonb; out jsonb;
begin
  if v_uid is null then return '[]'::jsonb; end if;
  st := public.bm_stats2(v_uid);
  select coalesce(jsonb_agg(jsonb_build_object('code', x.code) || public.bm_badge_calc(x.code, v_uid, st) order by x.ord), '[]'::jsonb)
    into out
    from public.bm_badges x where x.active;
  return out;
end $$;

revoke all on function public.bm_badge_calc(text, uuid, jsonb) from public, anon;
revoke all on function public.bm_badge_progress() from public, anon;
grant execute on function public.bm_badge_calc(text, uuid, jsonb) to authenticated;
grant execute on function public.bm_badge_progress() to authenticated;
