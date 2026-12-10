-- شات المدربين — 2026-12-10
-- المدرب بيكلم رئيس المدربين في ثريد واحد. رئيس المدربين بيشوف كل الثريدز ويرد.
-- كل الحماية في الداتابيز (RLS) مش في الواجهة. مفيش service key في الكلاينت.

-- 1) مين رئيس المدربين (بالإيميل، من غير ما نلمس رول أو رتبة أي حد)
create table if not exists public.bm_trainer_heads (
  email    text primary key,
  note     text,
  added_at timestamptz not null default now()
);
alter table public.bm_trainer_heads enable row level security;
insert into public.bm_trainer_heads(email, note)
values ('omarhani572011@gmail.com', 'رئيس المدربين — عمر هاني')
on conflict (email) do nothing;
revoke all on public.bm_trainer_heads from anon;
revoke all on public.bm_trainer_heads from authenticated;

-- 2) مساعدين للسياسات
create or replace function public.bm_is_trainer()
returns boolean
language sql stable security definer
set search_path to 'public', 'pg_temp'
as $$
  select exists (
    select 1 from public.bm_profiles p
    where p.id = auth.uid() and p.role = 'trainer'
  )
$$;

create or replace function public.bm_is_head_trainer()
returns boolean
language sql stable security definer
set search_path to 'public', 'pg_temp'
as $$
  select exists (
    select 1
    from public.bm_trainer_heads h
    join auth.users u on lower(u.email) = lower(h.email)
    where u.id = auth.uid()
  )
$$;

-- 3) الجداول
create table if not exists public.bm_chat_threads (
  id              uuid primary key default gen_random_uuid(),
  trainer_id      uuid not null references auth.users(id) on delete cascade,
  created_at      timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  trainer_read_at timestamptz,
  head_read_at    timestamptz,
  unique (trainer_id)
);

create table if not exists public.bm_chat_messages (
  id          uuid primary key default gen_random_uuid(),
  thread_id   uuid not null references public.bm_chat_threads(id) on delete cascade,
  sender_id   uuid not null references auth.users(id) on delete cascade,
  sender_role text not null check (sender_role in ('trainer', 'head')),
  body        text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at  timestamptz not null default now()
);

create index if not exists bm_chat_messages_thread_idx
  on public.bm_chat_messages (thread_id, created_at);

-- 4) RLS
alter table public.bm_chat_threads  enable row level security;
alter table public.bm_chat_messages enable row level security;

drop policy if exists bm_chat_threads_read on public.bm_chat_threads;
create policy bm_chat_threads_read on public.bm_chat_threads
  for select to authenticated
  using (trainer_id = auth.uid() or public.bm_is_head_trainer());

drop policy if exists bm_chat_threads_open on public.bm_chat_threads;
create policy bm_chat_threads_open on public.bm_chat_threads
  for insert to authenticated
  with check (trainer_id = auth.uid() and public.bm_is_trainer());

drop policy if exists bm_chat_msgs_read on public.bm_chat_messages;
create policy bm_chat_msgs_read on public.bm_chat_messages
  for select to authenticated
  using (
    exists (
      select 1 from public.bm_chat_threads t
      where t.id = bm_chat_messages.thread_id
        and (t.trainer_id = auth.uid() or public.bm_is_head_trainer())
    )
  );

drop policy if exists bm_chat_msgs_send on public.bm_chat_messages;
create policy bm_chat_msgs_send on public.bm_chat_messages
  for insert to authenticated
  with check (
    sender_id = auth.uid()
    and sender_role = case when public.bm_is_head_trainer() then 'head' else 'trainer' end
    and exists (
      select 1 from public.bm_chat_threads t
      where t.id = bm_chat_messages.thread_id
        and (t.trainer_id = auth.uid() or public.bm_is_head_trainer())
    )
  );

grant select, insert on public.bm_chat_threads  to authenticated;
grant select, insert on public.bm_chat_messages to authenticated;
revoke all on public.bm_chat_threads  from anon;
revoke all on public.bm_chat_messages from anon;

-- 5) الدوال اللي الواجهة بتناديها
create or replace function public.bm_chat_whoami()
returns jsonb
language sql stable security definer
set search_path to 'public', 'pg_temp'
as $$
  select jsonb_build_object(
    'signed_in', auth.uid() is not null,
    'is_trainer', public.bm_is_trainer(),
    'is_head', public.bm_is_head_trainer(),
    'head_name', (
      select coalesce(max(p.display_name), 'رئيس المدربين')
      from public.bm_trainer_heads h
      join auth.users u on lower(u.email) = lower(h.email)
      left join public.bm_profiles p on p.id = u.id
    ),
    'me', (
      select coalesce(p.display_name, split_part(u.email, '@', 1), 'متعلم')
      from auth.users u
      left join public.bm_profiles p on p.id = u.id
      where u.id = auth.uid()
    ),
    'thread_id', (select t.id from public.bm_chat_threads t where t.trainer_id = auth.uid())
  )
$$;

create or replace function public.bm_chat_open()
returns uuid
language plpgsql security definer
set search_path to 'public', 'pg_temp'
as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'NOT_SIGNED_IN'; end if;
  if not public.bm_is_trainer() then raise exception 'NOT_TRAINER'; end if;
  select t.id into v_id from public.bm_chat_threads t where t.trainer_id = auth.uid();
  if v_id is not null then return v_id; end if;
  insert into public.bm_chat_threads (trainer_id) values (auth.uid())
    on conflict (trainer_id) do update set last_message_at = public.bm_chat_threads.last_message_at
    returning id into v_id;
  return v_id;
end
$$;

create or replace function public.bm_chat_send(p_thread uuid, p_body text)
returns jsonb
language plpgsql security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_uid uuid := auth.uid();
  v_role text;
  v_body text;
  v_id uuid;
  v_created timestamptz;
begin
  if v_uid is null then raise exception 'NOT_SIGNED_IN'; end if;
  v_body := btrim(coalesce(p_body, ''));
  if char_length(v_body) < 1 then raise exception 'EMPTY'; end if;
  if char_length(v_body) > 2000 then raise exception 'TOO_LONG'; end if;

  if public.bm_is_head_trainer() then v_role := 'head';
  elsif public.bm_is_trainer() then v_role := 'trainer';
  else raise exception 'NOT_TRAINER';
  end if;

  if v_role = 'trainer' then
    if not exists (
      select 1 from public.bm_chat_threads t
      where t.id = p_thread and t.trainer_id = v_uid
    ) then raise exception 'FORBIDDEN'; end if;
  else
    if not exists (select 1 from public.bm_chat_threads t where t.id = p_thread) then
      raise exception 'NO_THREAD';
    end if;
  end if;

  insert into public.bm_chat_messages (thread_id, sender_id, sender_role, body)
    values (p_thread, v_uid, v_role, v_body)
    returning id, created_at into v_id, v_created;

  if v_role = 'head' then
    update public.bm_chat_threads
      set last_message_at = v_created, head_read_at = v_created
      where id = p_thread;
  else
    update public.bm_chat_threads
      set last_message_at = v_created, trainer_read_at = v_created
      where id = p_thread;
  end if;

  return jsonb_build_object(
    'id', v_id, 'created_at', v_created, 'sender_role', v_role, 'body', v_body
  );
end
$$;

create or replace function public.bm_chat_inbox()
returns table (
  thread_id uuid,
  trainer_name text,
  last_body text,
  last_role text,
  last_at timestamptz,
  unread int
)
language sql stable security definer
set search_path to 'public', 'pg_temp'
as $$
  select
    t.id,
    coalesce(p.display_name, split_part(u.email, '@', 1), 'مدرب'),
    (select m.body from public.bm_chat_messages m where m.thread_id = t.id order by m.created_at desc limit 1),
    (select m.sender_role from public.bm_chat_messages m where m.thread_id = t.id order by m.created_at desc limit 1),
    t.last_message_at,
    (select count(*)::int from public.bm_chat_messages m
      where m.thread_id = t.id and m.sender_role = 'trainer'
        and (t.head_read_at is null or m.created_at > t.head_read_at))
  from public.bm_chat_threads t
  left join public.bm_profiles p on p.id = t.trainer_id
  left join auth.users u on u.id = t.trainer_id
  where public.bm_is_head_trainer()
  order by t.last_message_at desc
$$;

create or replace function public.bm_chat_mark_read(p_thread uuid)
returns void
language plpgsql security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  if auth.uid() is null then raise exception 'NOT_SIGNED_IN'; end if;
  if public.bm_is_head_trainer() then
    update public.bm_chat_threads set head_read_at = now() where id = p_thread;
  elsif exists (
    select 1 from public.bm_chat_threads t where t.id = p_thread and t.trainer_id = auth.uid()
  ) then
    update public.bm_chat_threads set trainer_read_at = now() where id = p_thread;
  end if;
end
$$;

revoke execute on function public.bm_chat_whoami() from anon;
revoke execute on function public.bm_chat_open() from anon;
revoke execute on function public.bm_chat_send(uuid, text) from anon;
revoke execute on function public.bm_chat_inbox() from anon;
revoke execute on function public.bm_chat_mark_read(uuid) from anon;

grant execute on function public.bm_chat_whoami() to authenticated;
grant execute on function public.bm_chat_open() to authenticated;
grant execute on function public.bm_chat_send(uuid, text) to authenticated;
grant execute on function public.bm_chat_inbox() to authenticated;
grant execute on function public.bm_chat_mark_read(uuid) to authenticated;
