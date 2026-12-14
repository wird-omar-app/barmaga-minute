-- استلام كل الشارات المستحقة مرة واحدة (نداء واحد بدل ٥٠)
create or replace function public.bm_badge_claim_all()
returns jsonb language plpgsql security definer set search_path to 'public','pg_temp' as $$
declare v_uid uuid := auth.uid(); r record; v_rank int; v_pts int; v_n int := 0; v_pts_sum int := 0;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  for r in select b.* from public.bm_badges b
            where not exists (select 1 from public.bm_badge_awards a where a.user_id = v_uid and a.code = b.code)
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

revoke all on function public.bm_badge_claim_all() from public, anon;
grant execute on function public.bm_badge_claim_all() to authenticated;

-- قايمة الشارات عامة (أسماء بس، مفيش بيانات حد)
grant select on public.bm_badges to anon;
drop policy if exists bm_badges_read_anon on public.bm_badges;
create policy bm_badges_read_anon on public.bm_badges for select to anon using (true);
