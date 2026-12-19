// Receives Stripe events and grants access after a successful payment.
// Secrets: STRIPE_WEBHOOK_SECRET (whsec_...). Deploy with "Verify JWT" OFF (Stripe has no Supabase token).
// Stripe event to send: checkout.session.completed (and checkout.session.async_payment_succeeded for iDEAL/SEPA delays).
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const same = (a: string, b: string) => a.length === b.length && [...a].reduce((d, c, i) => d | (c.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0;

async function verified(body: string, header: string, secret: string) {
  const parts = Object.fromEntries(header.split(",").map((kv) => kv.split("=") as [string, string]));
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = hex(await crypto.subtle.sign("HMAC", k, enc.encode(`${t}.${body}`)));
  return header.split(",").filter((kv) => kv.startsWith("v1=")).some((kv) => same(kv.slice(3), sig));
}

Deno.serve(async (req) => {
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  const body = await req.text();
  if (!secret || !(await verified(body, req.headers.get("Stripe-Signature") ?? "", secret))) return new Response("bad signature", { status: 400 });
  const ev = JSON.parse(body);
  if (ev.type !== "checkout.session.completed" && ev.type !== "checkout.session.async_payment_succeeded") return new Response("ignored");
  const s = ev.data.object;
  if (s.payment_status !== "paid") return new Response("not paid yet");
  const user_id = s.client_reference_id ?? s.metadata?.user_id, product_id = s.metadata?.product;
  if (!user_id || !product_id) return new Response("missing reference", { status: 400 });
  const { error } = await db.from("entitlements").upsert(
    { user_id, product_id, source: "purchase", stripe_session: s.id, amount_cents: s.amount_total, livemode: !!s.livemode },
    { onConflict: "stripe_session", ignoreDuplicates: true });
  if (error) { console.error(error.message); return new Response("db error", { status: 500 }) }
  return new Response("ok");
});
