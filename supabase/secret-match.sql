-- Secret Match. Run once in Supabase: SQL Editor.
-- Only hashes are stored here: no emails, no names, no user ids.

create table public.picks (
  pair_hash text primary key,        -- "me > them", so one pick per person
  reverse_hash text not null,        -- "them > me"
  target_hash text not null,
  picker_hash text not null,
  level text not null check (level in ('coffee', 'know_better', 'crush')),
  created_at timestamptz not null default now(),
  check (picker_hash <> target_hash)
);
create index picks_picker on public.picks (picker_hash);

create table public.matches (
  pair_id text primary key,
  level text not null check (level in ('coffee', 'know_better', 'crush')),
  status text not null default 'pending_reveal'
    check (status in ('pending_reveal', 'one_revealed', 'both_revealed', 'declined')),
  created_at timestamptz not null default now(),
  week date not null default
    date_trunc('week', now() at time zone 'Asia/Kolkata')::date
);

-- Daily limit on new picks. Kept apart so that removing a pick gives nothing back.
create table public.pick_limits (
  picker_hash text not null,
  day date not null,
  used int not null,
  primary key (picker_hash, day)
);

-- No policies on purpose: students and visitors get nothing at all.
alter table public.picks enable row level security;
alter table public.matches enable row level security;
alter table public.pick_limits enable row level security;
revoke all on public.picks, public.matches, public.pick_limits from anon, authenticated;
grant all on public.picks, public.matches, public.pick_limits to service_role;

-- The same value whichever of the two people asks.
create function public.pair_id(a text, b text)
returns text language sql immutable set search_path = ''
as $$ select least(a, b) || ':' || greatest(a, b) $$;

create function public.add_pick(
  p_picker text, p_target text, p_pair text, p_reverse text, p_level text
)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  today date := (now() at time zone 'Asia/Kolkata')::date;
  other text;
  n int;
begin
  if p_picker = p_target then return 'self'; end if;
  -- One change at a time, so limits and matching cannot be raced.
  perform pg_advisory_xact_lock(hashtext('secret_match'));

  if exists (select 1 from public.picks where pair_hash = p_pair) then
    -- A matched pick is frozen, so nobody can probe the other person's level.
    if exists (select 1 from public.matches
               where pair_id = public.pair_id(p_pair, p_reverse)) then
      return 'locked';
    end if;
    update public.picks set level = p_level where pair_hash = p_pair;
  else
    if (select count(*) from public.picks where picker_hash = p_picker) >= 5 then
      return 'max_active';
    end if;
    delete from public.pick_limits where day < today;
    select used into n from public.pick_limits
      where picker_hash = p_picker and day = today;
    if coalesce(n, 0) >= 5 then return 'max_today'; end if;
    insert into public.pick_limits as l values (p_picker, today, 1)
      on conflict (picker_hash, day) do update set used = l.used + 1;
    insert into public.picks
      (pair_hash, reverse_hash, target_hash, picker_hash, level)
      values (p_pair, p_reverse, p_target, p_picker, p_level);
  end if;

  select level into other from public.picks where pair_hash = p_reverse;
  if other is not null then
    insert into public.matches (pair_id, level)
    values (
      public.pair_id(p_pair, p_reverse),
      -- the lower of the two levels
      case
        when 'coffee' in (p_level, other) then 'coffee'
        when 'know_better' in (p_level, other) then 'know_better'
        else 'crush'
      end
    )
    on conflict (pair_id) do nothing;
  end if;
  return 'ok';
end;
$$;

-- Removing a matched pick declines the match for good.
create function public.remove_pick(p_picker text, p_pair text)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare r text;
begin
  perform pg_advisory_xact_lock(hashtext('secret_match'));
  delete from public.picks
    where pair_hash = p_pair and picker_hash = p_picker
    returning reverse_hash into r;
  if r is null then return false; end if;
  update public.matches set status = 'declined'
    where pair_id = public.pair_id(p_pair, r);
  return true;
end;
$$;

create function public.my_matches(p_picker text)
returns table (pick_id text, level text, status text, week date)
language sql stable security definer set search_path = ''
as $$
  select p.pair_hash, m.level, m.status, m.week
  from public.picks p
  join public.matches m on m.pair_id = public.pair_id(p.pair_hash, p.reverse_hash)
  where p.picker_hash = p_picker and m.status <> 'declined';
$$;

-- For the admin: totals only.
create function public.match_counts()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'picks', (select count(*) from public.picks),
    'matches', (select count(*) from public.matches),
    'pending_reveal', (select count(*) from public.matches where status = 'pending_reveal'),
    'one_revealed', (select count(*) from public.matches where status = 'one_revealed'),
    'both_revealed', (select count(*) from public.matches where status = 'both_revealed'),
    'declined', (select count(*) from public.matches where status = 'declined')
  );
$$;

-- Only the server (secret key) may call these.
revoke execute on function
  public.pair_id, public.add_pick, public.remove_pick,
  public.my_matches, public.match_counts
  from public, anon, authenticated;
grant execute on function
  public.pair_id, public.add_pick, public.remove_pick,
  public.my_matches, public.match_counts
  to service_role;
