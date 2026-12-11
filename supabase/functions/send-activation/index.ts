// Sends two short activation emails that help people start Module 1:
// day 2 (no lesson done yet) and day 6 (Module 1 not finished). No selling, only the next step.
// Runs every hour (see 05_activation_and_founding.sql). Uses the same function secrets as send-reminders:
// RESEND_API_KEY, REMINDER_FROM, SITE_URL, CRON_SECRET.
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const COPY = {
  day2: {
    subject: "Your first 10 minutes in Module 1",
    body: (name: string, site: string) => `<p>Hi ${esc(name)},</p>
<p>Two days ago you saw where your AI habits are taking you. The quickest way to change direction is one small habit, and Module 1 starts with it.</p>
<p><b>This week's practice:</b> before your next important prompt, write your own answer in three lines. Then compare it with what AI gives you, and note what it added.</p>
<p><a href="${esc(site)}#module-1">Start the first lesson</a> (about 8 minutes)</p>`,
  },
  day6: {
    subject: "How did the three line habit go?",
    body: (name: string, site: string, done: number) => `<p>Hi ${esc(name)},</p>
<p>${done > 0 ? `You've done ${done} of 4 lessons in Module 1. Nice start.` : "Most people who stay in charge of AI start with one small habit."} Did writing your own answer first change anything this week? Even one moment where you caught something counts.</p>
<p><a href="${esc(site)}#module-1">${done > 0 ? "Finish Module 1" : "Start Module 1"}</a>, it's free and takes about half an hour in total.</p>`,
  },
} as const;

Deno.serve(async (req) => {
  if (req.headers.get("x-cron-secret") !== Deno.env.get("CRON_SECRET")) return new Response("forbidden", { status: 403 });
  const site = Deno.env.get("SITE_URL") ?? "";
  let sent = 0;
  for (const kind of ["day2", "day6"] as const) {
    const { data: people, error } = await db.rpc("activation_recipients", { p_kind: kind });
    if (error) { console.error(error.message); continue; }
    for (let i = 0; i < (people ?? []).length; i += 100) {
      const batch = people!.slice(i, i + 100);
      const emails = batch.map((p: any) => ({
        from: Deno.env.get("REMINDER_FROM"),
        to: [p.email],
        subject: COPY[kind].subject,
        html: COPY[kind].body(p.first_name || "there", site, p.lessons_done) +
          `<p>Menno<br>In Charge of AI</p>
<p style="color:#5b6670;font-size:13px">You get this email because you created a free account. <a href="${esc(site)}#program">Turn off emails</a> in your journey.</p>`,
      }));
      const r = await fetch("https://api.resend.com/emails/batch", {
        method: "POST",
        headers: { Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`, "Content-Type": "application/json" },
        body: JSON.stringify(emails),
      });
      if (!r.ok) { console.error("Resend error", r.status, await r.text()); continue; }
      await db.from("activation_log").insert(batch.map((p: any) => ({ user_id: p.user_id, kind })));
      sent += batch.length;
    }
  }
  return Response.json({ sent });
});
