# Setting up inchargeofai.com, Supabase and Resend

Never paste secret keys (Supabase secret/service key, Resend API key) in chat or in this repository. The Supabase **Project URL** and **publishable key** are safe to share: they are meant to be in the website.

## 0. Point the domain at the website (GitHub Pages)
At the company where you bought inchargeofai.com, open the DNS settings and add:

| Type | Name / host | Value |
|---|---|---|
| CNAME | `www` | `molgers2000-jpg.github.io` |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

Remove any existing "parking" A or CNAME records for `@` and `www` first. Then in GitHub: repository **Settings > Pages > Custom domain**, enter `www.inchargeofai.com`, Save. When the check turns green (minutes to a few hours), tick **Enforce HTTPS** (can take up to 24 hours to appear). Both `inchargeofai.com` and `www.inchargeofai.com` will then open the site.
Recommended: verify the domain in your GitHub account (Settings > Pages under your profile > Add a domain) so nobody else can claim it.

## 1. Supabase project
1. Create an account at supabase.com and a **new project**. Pick an EU region such as **Central EU (Frankfurt)** (GDPR). Save the database password in your password manager.
2. **SQL Editor** > New query > paste `01_schema.sql` > Run.
3. **Authentication > URL Configuration**: Site URL `https://www.inchargeofai.com/`. Under Redirect URLs add `https://www.inchargeofai.com/**` and `https://molgers2000-jpg.github.io/in-control-website/**`.
4. **Project Settings > API Keys**: copy the **Project URL** and the **publishable key** (starts with `sb_publishable_`) and send them to Claude.

## 2. Resend (email from @inchargeofai.com)
1. Create an account at resend.com.
2. **Domains** > Add domain > `inchargeofai.com` (choose the EU region if offered). Resend shows a few DNS records (MX, TXT for SPF and DKIM). Add them at your domain provider, next to the ones from step 0, then press Verify in Resend.
3. **API Keys** > Create API key with sending access. Keep it for step 3, do not share it.
4. Login emails: in Supabase **Authentication > Emails > SMTP Settings**, enable custom SMTP and copy host, port, username and password from Resend's SMTP page. Sender email `login@inchargeofai.com`, sender name `In Charge of AI`.

## 3. Reminder function
1. Supabase **Edge Functions** > Deploy a new function > Via editor. Name it `send-reminders`, paste `functions/send-reminders/index.ts`, deploy.
2. In the function's settings, switch **off** "Verify JWT" (it is protected by its own secret instead).
3. **Edge Functions > Secrets**, add:
   - `RESEND_API_KEY`: the key from Resend
   - `REMINDER_FROM`: `In Charge of AI <sessions@inchargeofai.com>`
   - `SITE_URL`: `https://www.inchargeofai.com/`
   - `CRON_SECRET`: a long random string you make up
4. **Database > Extensions**: enable `pg_cron` and `pg_net`.
5. SQL Editor: open `03_schedule.sql`, fill in your project address and the same `CRON_SECRET`, Run. Reminders are now checked every 15 minutes.

## 4. Make yourself admin
After the website is connected, log in once with your own email, then run `02_make_me_admin.sql` with your email filled in. The admin page (`#admin`) then saves sessions for everyone.

## 5. Funnel counts (anonymous)

SQL Editor: open `04_events.sql`, Run. The site then counts anonymous events (visit, quiz started, each answer, quiz finished, sign up, result, Module 1, full journey click, share) without cookies or personal data. Admins see the numbers at the top of the admin page (`#admin`), last 30 days.

## 6. Activation emails and founding count

1. Supabase **Edge Functions** > Deploy a new function > Via editor. Name it `send-activation`, paste `functions/send-activation/index.ts`, deploy. It uses the same secrets as `send-reminders`, so nothing new to set.
2. SQL Editor: open `05_activation_and_founding.sql`, Run. People then get two short emails that help them start Module 1 (day 2 and day 6), only if they keep journey emails on. The founding badge shows "X of 100 places left" once real (non demo) Navigator Path purchases exist.

## 7. Login email (optional, looks better)

Authentication > Emails > Templates: paste `email_templates/magic_link.html` into **Magic Link** and **Confirm signup**. Subject: "Your link to In Charge of AI".

## 8. Social proof count

SQL Editor: open `06_public_count.sql`, Run. From 25 finished checks in 30 days, the hero shows "N people took the check in the last 30 days", counted from real events only.

## Privacy notice
Add Supabase and Resend as processors in the privacy notice and accept their data processing agreements (both offer one in their dashboards). A mailbox such as privacy@inchargeofai.com is handy as the contact address; Resend only sends, so receiving mail needs a mail provider.

## 9. Payments with Stripe (test mode first)
Paying gives access to a simulator. Achievements are never bought: they are earned by passing the test.

1. **Database:** SQL Editor > paste `08_payments.sql` > Run. This creates `products` (prices live here: Think €9, Create €29, Delegate €49, Lead €69) and `entitlements`.
2. **Stripe account:** sign up at stripe.com and stay in **Test mode** (switch at the top of the dashboard). Under Developers > API keys, copy the **Secret key** (`sk_test_...`).
3. **Checkout function:** Supabase > Edge Functions > Deploy a new function > Via editor. Name `create-checkout`, paste `functions/create-checkout/index.ts`, deploy (keep "Verify JWT" on).
4. **Webhook function:** deploy `stripe-webhook` the same way from `functions/stripe-webhook/index.ts`, and turn **Verify JWT off** for this one (Stripe calls it, not a logged in person).
5. **Stripe webhook:** Stripe > Developers > Webhooks > Add endpoint. URL: `https://zpqalazhhkuyusiekjkt.supabase.co/functions/v1/stripe-webhook`. Events: `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Copy the **Signing secret** (`whsec_...`).
6. **Secrets:** Supabase > Edge Functions > Secrets, add `STRIPE_SECRET_KEY` (the `sk_test_...`) and `STRIPE_WEBHOOK_SECRET` (the `whsec_...`). `SITE_URL` is already set.
7. **Login links:** Supabase > Authentication > URL Configuration > Redirect URLs, make sure `https://www.inchargeofai.com/` and `https://www.inchargeofai.com/classic.html` are both listed (the previous homepage now lives at classic.html).
8. **Switch on:** tell Claude, or set `payments: { open: true, mode: "test" }` in `simulator/js/config.js`. Test with card 4242 4242 4242 4242, any future date, any code. Watch the payment in Stripe and the new row in the `entitlements` table.
9. **Going live later:** in Stripe switch to live keys, replace both secrets, add the live webhook, then set `mode: "live"`. Optional: turn on Stripe Tax and set the secret `STRIPE_AUTOMATIC_TAX` to `on`. Invoices are created for every payment (Stripe charges a small fee for each invoice).

## 10. Certificate verification
1. In the Supabase SQL Editor, run `09_certificates.sql` once. It adds the `certificates` table and two functions: `issue_certificate` (signed-in learners register their own certificate, one per account) and `verify_certificate` (anyone can check one id; nobody can list them).
2. Nothing else to configure. On the certificate page learners press "Make it verifiable", log in with their email and get a link like `https://www.inchargeofai.com/#/verify/ICAI-F-ABCD-1234`.
3. To withdraw a certificate: `update public.certificates set revoked = true where id = 'ICAI-F-....';`
Limit: the week is played in the browser, so the server records who registered the certificate and when, not every answer. The verify page says this.
Paid week only: `issue_certificate` refuses accounts that don't own the Think week (the `think` entitlement), except admins testing. If you already ran 09 before 21 Dec, run it once more: it is safe to rerun and adds that check.
