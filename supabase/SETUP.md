# Connecting Supabase and Resend

About 30 to 45 minutes of clicking. Never paste secret keys (Supabase secret/service key, Resend API key) in chat or in this repository. The Supabase **Project URL** and **publishable key** are safe to share: they are meant to be in the website.

## 1. Supabase project
1. Create an account at supabase.com and a **new project**. Pick region **Central EU (Frankfurt)** or another EU region (GDPR). Save the database password in your password manager.
2. **SQL Editor** > New query > paste `01_schema.sql` > Run.
3. **Authentication > URL Configuration**: set Site URL to `https://molgers2000-jpg.github.io/in-control-website/` and add the same address under Redirect URLs.
4. **Project Settings > API Keys**: copy the **Project URL** and the **publishable key** (starts with `sb_publishable_`) and send them to Claude.

## 2. Resend
1. Create an account at resend.com.
2. **Domains** > Add domain. Resend can only send to other people from a domain you own and verify, so this needs your domain (add the DNS records it shows at your domain provider). Choose the EU region if offered.
3. **API Keys** > Create API key (sending access). Keep it for step 4, do not share it.
4. Login emails through Resend: in Supabase **Authentication > Emails > SMTP Settings**, enable custom SMTP and copy host, port, username and password from Resend's SMTP page. Sender for example `login@yourdomain.com`, name `In Control`. Without this, Supabase's built-in email has strict hourly limits and fixed templates.

## 3. Reminder function
1. Supabase **Edge Functions** > Deploy a new function > Via editor. Name it `send-reminders`, paste `functions/send-reminders/index.ts`, deploy.
2. In the function's settings, switch **off** "Verify JWT" (it is protected by its own secret instead).
3. **Edge Functions > Secrets**, add:
   - `RESEND_API_KEY`: the key from Resend
   - `REMINDER_FROM`: e.g. `In Control <reminders@yourdomain.com>`
   - `SITE_URL`: `https://molgers2000-jpg.github.io/in-control-website/`
   - `CRON_SECRET`: a long random string you make up
4. **Database > Extensions**: enable `pg_cron` and `pg_net`.
5. SQL Editor: open `03_schedule.sql`, fill in your project address and the same `CRON_SECRET`, Run. Reminders are now checked every 15 minutes.

## 4. Make yourself admin
After the website is connected, log in once with your own email, then run `02_make_me_admin.sql` with your email filled in. The admin page (`#admin`) then saves sessions for everyone.

## Privacy notice
Add Supabase and Resend as processors in the privacy notice and accept their data processing agreements (both offer one in their dashboards).
