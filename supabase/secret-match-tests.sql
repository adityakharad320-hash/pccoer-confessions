-- Three quick tests. Run secret-match.sql first.
-- Run ONE test at a time (select it, then Run). Each undoes its own changes.
-- 'a', 'b', ... stand in for the real hashes.

-- TEST 1: two people pick each other. Expected: coffee | pending_reveal
begin;
select public.add_pick('a', 'b', 'a>b', 'b>a', 'crush');
select public.add_pick('b', 'a', 'b>a', 'a>b', 'coffee');
select level, status from public.my_matches('a');
rollback;

-- TEST 2: limits. Expected: self | max_active
begin;
select public.add_pick('z', t, 'z>' || t, t || '>z', 'coffee')
  from unnest(array['1', '2', '3', '4', '5']) as t;
select public.add_pick('z', 'z', 'z>z', 'z>z', 'coffee') as picking_myself,
       public.add_pick('z', '6', 'z>6', '6>z', 'coffee') as sixth_pick;
rollback;

-- TEST 3: visitors and students are shut out. Expected: all false
select role,
       has_table_privilege(role, 'public.picks', 'select') as read_picks,
       has_table_privilege(role, 'public.picks', 'insert') as write_picks,
       has_table_privilege(role, 'public.matches', 'select') as read_matches,
       has_function_privilege(role,
         'public.add_pick(text,text,text,text,text)', 'execute') as call_add_pick
from unnest(array['anon', 'authenticated']) as role;
