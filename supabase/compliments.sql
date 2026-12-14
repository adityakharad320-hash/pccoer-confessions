-- Run this once in the Supabase SQL editor.
create table public.compliments (
  id uuid primary key default gen_random_uuid(),
  -- Keeps "newest first" without storing a time.
  seq bigint generated always as identity,
  body text not null check (char_length(body) between 1 and 200),
  -- Free text only. Never an account or a link to one.
  recipient text check (char_length(recipient) between 1 and 60),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  hidden boolean not null default false,
  loves int not null default 0,
  created_on date not null default ((now() at time zone 'Asia/Kolkata')::date)
);
alter table public.compliments enable row level security;
revoke all on public.compliments from anon, authenticated;
grant select on public.compliments to anon, authenticated;
grant all on public.compliments to service_role;
create policy "read approved and not hidden" on public.compliments
  for select to anon, authenticated
  using (status = 'approved' and not hidden);

-- Daily limit of 2. It is deliberately NOT connected to any compliment.
create table public.compliment_limits (
  author_hash text not null,
  day date not null,
  used int not null,
  primary key (author_hash, day)
);

-- The hashes below are different for every compliment, so one person's
-- reactions cannot be joined together.
create table public.compliment_loves (
  compliment_id uuid not null references public.compliments on delete cascade,
  person_hash text not null,
  primary key (compliment_id, person_hash)
);
create table public.compliment_reports (
  compliment_id uuid not null references public.compliments on delete cascade,
  person_hash text not null,
  -- True once the admin has reviewed it. The row stays, so the same
  -- person cannot report the same compliment again.
  resolved boolean not null default false,
  primary key (compliment_id, person_hash)
);

alter table public.compliment_limits enable row level security;
alter table public.compliment_loves enable row level security;
alter table public.compliment_reports enable row level security;
revoke all on public.compliment_limits, public.compliment_loves,
  public.compliment_reports from anon, authenticated;
grant all on public.compliment_limits, public.compliment_loves,
  public.compliment_reports to service_role;

create function public.take_compliment_slot(p_hash text)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  today date := (now() at time zone 'Asia/Kolkata')::date;
  n int;
begin
  delete from public.compliment_limits where day < today;
  insert into public.compliment_limits as l values (p_hash, today, 1)
    on conflict (author_hash, day) do update set used = l.used + 1
    returning used into n;
  return n <= 2;
end;
$$;

create function public.love_compliment(p_id uuid, p_hash text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  -- Locks the row, and ignores anything not on the wall.
  perform 1 from public.compliments
    where id = p_id and status = 'approved' and not hidden for update;
  if not found then return; end if;
  insert into public.compliment_loves values (p_id, p_hash)
    on conflict do nothing;
  if found then
    update public.compliments set loves = loves + 1 where id = p_id;
  end if;
end;
$$;

create function public.report_compliment(p_id uuid, p_hash text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform 1 from public.compliments
    where id = p_id and status = 'approved' for update;
  if not found then return; end if;
  insert into public.compliment_reports (compliment_id, person_hash)
    values (p_id, p_hash) on conflict do nothing;
  update public.compliments set hidden = true
    where id = p_id and (
      select count(*) from public.compliment_reports
      where compliment_id = p_id and not resolved) >= 3;
end;
$$;

revoke execute on function public.take_compliment_slot,
  public.love_compliment, public.report_compliment
  from public, anon, authenticated;
grant execute on function public.take_compliment_slot,
  public.love_compliment, public.report_compliment to service_role;
