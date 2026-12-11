-- Run after the send-reminders function is deployed. Replace the two values first.
-- Enable the extensions pg_cron and pg_net first (Database > Extensions), or let the Cron integration do it.
select vault.create_secret('https://YOUR-PROJECT-REF.supabase.co', 'project_url');
select vault.create_secret('THE-SAME-CRON-SECRET-YOU-SET-ON-THE-FUNCTION', 'cron_secret');

select cron.schedule(
  'send-live-session-reminders',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/send-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);
