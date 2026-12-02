-- Grant the authenticated API role the table privileges required by PostgREST.
-- Row-level security policies remain responsible for limiting visible/modified rows.
grant usage on schema public to authenticated;

grant select on table public.profiles to authenticated;

grant select, insert, update, delete on table public.products to authenticated;
grant select, insert, update, delete on table public.projects to authenticated;
