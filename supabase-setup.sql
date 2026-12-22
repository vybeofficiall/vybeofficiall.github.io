-- VYBE shared accounts + public vote totals (Supabase SQL Editor)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'VYBE Listener',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.votes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  song_id text not null,
  created_at timestamptz not null default now(),
  constraint one_vote_per_user_per_song unique(user_id, song_id)
);
alter table public.profiles enable row level security;
alter table public.votes enable row level security;
grant select, insert, update on public.profiles to authenticated;
grant select on public.votes to anon, authenticated;
grant insert on public.votes to authenticated;
create policy "profile owner can read" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profile owner can insert" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profile owner can update" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "votes are publicly readable" on public.votes for select to anon, authenticated using (true);
create policy "signed-in user can cast own vote" on public.votes for insert to authenticated with check ((select auth.uid()) = user_id);
create or replace function public.handle_new_vybe_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', 'VYBE Listener'))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_vybe_user_created on auth.users;
create trigger on_vybe_user_created after insert on auth.users
for each row execute procedure public.handle_new_vybe_user();


alter table public.profiles add column if not exists active_seconds bigint not null default 0;
alter table public.profiles add column if not exists last_activity_at timestamptz;
create or replace function public.record_vybe_activity()
returns bigint language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); total bigint;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  update public.profiles p
  set active_seconds = p.active_seconds + case
    when p.last_activity_at is not null and p.last_activity_at >= now() - interval '15 seconds'
    then least(10, greatest(0, extract(epoch from now() - p.last_activity_at)::int))
    else 0 end,
    last_activity_at = now()
  where p.id = uid returning p.active_seconds into total;
  return coalesce(total, 0);
end;
$$;
revoke all on function public.record_vybe_activity() from public;
grant execute on function public.record_vybe_activity() to authenticated;
