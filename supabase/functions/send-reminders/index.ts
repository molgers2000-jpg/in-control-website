// Sends live session reminders: 3 days before and 1 hour before.
// Runs every 15 minutes (see 03_schedule.sql). Needs these function secrets:
// RESEND_API_KEY, REMINDER_FROM (e.g. "In Charge of AI <reminders@yourdomain.com>"), SITE_URL, CRON_SECRET.
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const tz = "Europe/Amsterdam"; // shown in the email; change if needed

const fmt = (d: Date) =>
  d.toLocaleString("en-GB", { timeZone: tz, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

Deno.serve(async (req) => {
  if (req.headers.get("x-cron-secret") !== Deno.env.get("CRON_SECRET")) return new Response("forbidden", { status: 403 });
  const now = Date.now();
  const { data: sessions, error } = await db.from("live_sessions")
    .select("id,title,starts_at,duration_min,description,live_session_links(meeting_link)")
    .gt("starts_at", new Date(now).toISOString())
    .lte("starts_at", new Date(now + 72 * 3600e3).toISOString());
  if (error) return new Response(error.message, { status: 500 });

  let sent = 0;
  for (const s of sessions ?? []) {
    const start = new Date(s.starts_at);
    const kinds = ["3d"];
    if (start.getTime() - now <= 3600e3) kinds.push("1h");
    for (const kind of kinds) {
      const { data: people } = await db.rpc("reminder_recipients", { p_session: s.id, p_kind: kind });
      if (!people?.length) continue;
      const link = (s as any).live_session_links?.meeting_link || "";
      const site = Deno.env.get("SITE_URL") ?? "";
      for (let i = 0; i < people.length; i += 100) {
        const batch = people.slice(i, i + 100);
        const emails = batch.map((p: any) => ({
          from: Deno.env.get("REMINDER_FROM"),
          to: [p.email],
          subject: kind === "1h" ? `Starting in 1 hour: ${s.title}` : `Reminder: ${s.title}, ${fmt(start)}`,
          html: `<p>Hi ${esc(p.first_name || "there")},</p>
<p>Your live session <b>${esc(s.title)}</b> starts ${kind === "1h" ? "in about an hour" : "on " + esc(fmt(start))} (${tz} time) and lasts ${s.duration_min} minutes.</p>
${s.description ? `<p>${esc(s.description)}</p>` : ""}
${link ? `<p><a href="${esc(link)}">Join the session</a></p>` : ""}
<p>See you there!</p>
<p style="color:#5b6670;font-size:13px">You get this email because you are on an In Charge of AI journey. <a href="${esc(site)}#program">Turn off reminders</a> in your journey.</p>`,
        }));
        const r = await fetch("https://api.resend.com/emails/batch", {
          method: "POST",
          headers: { Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`, "Content-Type": "application/json" },
          body: JSON.stringify(emails),
        });
        if (!r.ok) { console.error("Resend error", r.status, await r.text()); continue; }
        await db.from("reminder_log").insert(batch.map((p: any) => ({ session_id: s.id, user_id: p.user_id, kind })));
        sent += batch.length;
      }
    }
  }
  return Response.json({ sent });
});
