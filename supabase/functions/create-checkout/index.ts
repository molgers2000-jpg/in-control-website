// Creates a Stripe Checkout session for one product, for the logged in person.
// Secrets: STRIPE_SECRET_KEY (sk_test_... first), SITE_URL (https://www.inchargeofai.com/).
// The price always comes from the products table, never from the browser.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const key = Deno.env.get("STRIPE_SECRET_KEY");
  if (!key) return json({ error: "Payments are not set up yet." }, 503);

  const auth = req.headers.get("Authorization") ?? "";
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: { user } } = await db.auth.getUser(auth.replace(/^Bearer /, ""));
  if (!user) return json({ error: "Please log in first." }, 401);

  const { product } = await req.json().catch(() => ({}));
  const { data: p } = await db.from("products").select("*").eq("id", String(product ?? "")).eq("active", true).maybeSingle();
  if (!p) return json({ error: "Unknown product." }, 400);
  const { data: owned } = await db.from("entitlements").select("id").eq("user_id", user.id).eq("product_id", p.id).limit(1);
  if (owned?.length) return json({ error: "You already own this." }, 409);

  const site = (Deno.env.get("SITE_URL") ?? "").replace(/\/?$/, "/");
  const f = new URLSearchParams({
    mode: "payment",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": p.currency,
    "line_items[0][price_data][unit_amount]": String(p.price_cents),
    "line_items[0][price_data][product_data][name]": `In Charge of AI, ${p.title}`,
    client_reference_id: user.id,
    customer_email: user.email ?? "",
    "metadata[product]": p.id,
    "metadata[user_id]": user.id,
    "payment_intent_data[metadata][product]": p.id,
    billing_address_collection: "required",          // country for the right VAT on the invoice
    "invoice_creation[enabled]": "true",
    "automatic_tax[enabled]": Deno.env.get("STRIPE_AUTOMATIC_TAX") === "on" ? "true" : "false",
    success_url: `${site}simulator/#/paid/${p.id}`,
    cancel_url: `${site}simulator/#/think`,
  });
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" }, body: f });
  const s = await r.json();
  if (!r.ok) { console.error("stripe", s?.error?.message); return json({ error: "Checkout could not start. Please try again." }, 502); }
  return json({ url: s.url });
});
