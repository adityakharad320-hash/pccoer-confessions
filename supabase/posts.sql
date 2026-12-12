create table public.posts (
  id uuid primary key default gen_random_uuid(),
  body text not null check (char_length(body) between 1 and 1000),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_on date not null default current_date
);
alter table public.posts enable row level security;
revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon, authenticated;
grant all on public.posts to service_role;
create policy "read approved only" on public.posts
  for select to anon, authenticated using (status = 'approved');

-- Daily posting limit. It is deliberately NOT connected to any post.
create table public.post_limits (
  author_hash text not null,
  day date not null,
  used int not null,
  primary key (author_hash, day)
);
alter table public.post_limits enable row level security;
revoke all on public.post_limits from anon, authenticated;

create function public.take_post_slot(p_hash text)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare n int;
begin
  delete from public.post_limits where day < current_date;
  insert into public.post_limits as l values (p_hash, current_date, 1)
    on conflict (author_hash, day) do update set used = l.used + 1
    returning used into n;
  return n <= 3;
end;
$$;
revoke execute on function public.take_post_slot from public, anon, authenticated;
grant execute on function public.take_post_slot to service_role;
