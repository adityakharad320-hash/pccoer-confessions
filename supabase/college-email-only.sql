-- Run in Supabase: SQL Editor. Then turn it on under
-- Authentication > Auth Hooks > Before User Created.
-- It stops any non-college address from getting an account at all.
create or replace function public.hook_college_email_only(event jsonb)
returns jsonb
language plpgsql
as $$
begin
  if lower(coalesce(event->'user'->>'email', '')) like '%@pccoer.in' then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object('error', jsonb_build_object(
    'http_code', 403,
    'message', 'Only pccoer.in accounts can sign in.'
  ));
end;
$$;

grant execute on function public.hook_college_email_only to supabase_auth_admin;
revoke execute on function public.hook_college_email_only from authenticated, anon, public;
