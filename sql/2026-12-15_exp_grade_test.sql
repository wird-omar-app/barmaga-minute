create temp table if not exists _eg (step int, what text);
delete from _eg;

do $$
declare
  v_s uuid := gen_random_uuid();
  v_rev uuid := (select id from auth.users where lower(email) = 'omarhani572011@gmail.com');
  v_att uuid; v_res jsonb; v jsonb; v_num text; v_sub uuid; v_out text;
begin
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
  values (v_s, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
          'fixture.exp.20261215@gmail.com', 'x', now(), now(), now(),
          '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb);
  insert into public.bm_profiles (id, display_name, role) values (v_s, 'Exp Fixture', 'student') on conflict (id) do nothing;
  insert into public.bm_progress (user_id, lesson, points) select v_s, g, 10 from generate_series(1,16) g
    on conflict (user_id, lesson) do nothing;
  insert into _eg values (1, 'fixture ' || v_s::text);

  perform set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated')::text, true);

  v := public.bm_exam_start('exp');
  v_att := (v->>'attempt')::uuid;
  insert into _eg values (2, 'exam_start ok, questions=' || coalesce(jsonb_array_length(v->'questions'),0)::text);

  select jsonb_object_agg(b.id::text, b.a) into v_res
    from public.bm_exam_attempts a join public.bm_exam_bank b on b.id = any(a.qids)
   where a.id = v_att;
  v := public.bm_exam_grade(v_att, v_res);
  insert into _eg values (3, 'grade -> ' || left(v::text, 160));

  v := public.bm_exp_grade(null);
  insert into _eg values (4, 'after exam only -> ' || v::text);

  begin
    v_num := public.bm_cert_issue('exp', 'Exp Fixture');
    insert into _eg values (5, 'CERT ISSUED WITHOUT PROJECT (bad) ' || v_num);
  exception when others then
    insert into _eg values (5, 'cert blocked: ' || SQLERRM);
  end;

  perform set_config('request.jwt.claims', '', true);

  insert into public.bm_submissions (user_id, course, level, note, link)
  values (v_s, 'exp', 299, 'مشروع تجريبي', 'https://github.com/example/fixture')
  returning id into v_sub;

  perform set_config('request.jwt.claims', json_build_object('sub', v_rev::text, 'role', 'authenticated')::text, true);
  v := public.bm_project_review(v_sub, 'passed', null, 70);
  insert into _eg values (6, 'approve at 70 -> ' || v::text);
  v := public.bm_project_review(v_sub, 'passed', null, 80);
  insert into _eg values (7, 'approve at 80 -> ' || v::text);
  perform set_config('request.jwt.claims', '', true);

  perform set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated')::text, true);
  v := public.bm_exp_grade(null);
  insert into _eg values (8, 'both parts -> ' || v::text);
  v_num := public.bm_cert_issue('exp', 'Exp Fixture');
  insert into _eg values (9, 'cert ' || v_num || ' grade=' || (select grade::text from public.bm_certificates where number = v_num));
  perform set_config('request.jwt.claims', '', true);

  alter table public.bm_awards disable trigger bm_awards_seal;
  delete from public.bm_certificates where user_id = v_s;
  delete from public.bm_awards where user_id = v_s;
  delete from public.bm_badge_awards where user_id = v_s;
  delete from public.bm_submissions where user_id = v_s;
  delete from public.bm_progress where user_id = v_s;
  delete from public.bm_exam_attempts where user_id = v_s;
  delete from public.bm_enrollments where user_id = v_s;
  delete from public.bm_profiles where id = v_s;
  delete from auth.users where id = v_s;
  alter table public.bm_awards enable trigger bm_awards_seal;
  insert into _eg values (10, 'cleaned; users=' || (select count(*) from auth.users where email='fixture.exp.20261215@gmail.com')::text
                             || ' subs=' || (select count(*) from public.bm_submissions where user_id = v_s)::text
                             || ' seal=' || (select count(*) from pg_trigger where tgname='bm_awards_seal' and tgenabled <> 'D')::text);
end $$;

select jsonb_pretty(jsonb_agg(jsonb_build_object('step', step, 'what', what) order by step)) as out from _eg;
