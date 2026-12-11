-- Give the website permission to use the tables. The security rules (row level security)
-- in 01_schema.sql still decide which rows each person may see or change.
grant usage on schema public to anon, authenticated;
grant select on public.live_sessions to anon, authenticated;
grant select on public.profiles to authenticated;
grant update (first_name, country, marketing_consent, reminders) on public.profiles to authenticated;
grant select, insert, update, delete on public.quiz_results to authenticated;
grant select, insert, update, delete on public.progress to authenticated;
grant select, insert on public.purchases to authenticated;
grant insert, update, delete on public.live_sessions to authenticated;
grant select, insert, update, delete on public.live_session_links to authenticated;
grant select on public.reminder_log to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
-- The reminder function uses the service role.
grant select, insert, update, delete on all tables in schema public to service_role;
