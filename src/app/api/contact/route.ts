import { EMAIL, LIMITS, TOPICS } from "@/contact";
import { profile } from "@/content";

/**
 * The contact form's mailbox. Checks the message, turns away bots, and sends it to Kishan
 * through Resend (RESEND_API_KEY, set in Vercel). The visitor's address goes in reply-to,
 * so answering the email answers them.
 */

// Best effort: a serverless instance keeps this only while it is warm.
const recent = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function tooMany(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > MAX_PER_WINDOW;
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "That didn't come through properly. Please try again." }, { status: 400 });
  }

  // Bots fill the hidden field, or answer four questions faster than a person can read them.
  const startedAt = Number(body.startedAt);
  if (text(body.website, 200) || !Number.isFinite(startedAt) || Date.now() - startedAt < 4000) {
    return Response.json({ ok: true });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (tooMany(ip)) {
    return Response.json({ error: "That's a lot of messages at once. Please try again in a few minutes." }, { status: 429 });
  }

  const name = text(body.name, LIMITS.name);
  const email = text(body.email, LIMITS.email);
  const topic = TOPICS.find((t) => t === body.topic) ?? TOPICS[2];
  const message = text(body.message, LIMITS.message);
  if (!name || !EMAIL.test(email) || message.length < 2) {
    return Response.json({ error: "Please check your name, email and message." }, { status: 400 });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("contact: RESEND_API_KEY is not set");
    return Response.json({ error: "The form isn't connected yet." }, { status: 503 });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO_EMAIL || profile.email],
      reply_to: email,
      subject: `${topic}: a message from ${name}`,
      text: `${name} <${email}>\n${topic}\n\n${message}\n\nSent from the contact form on your portfolio.`,
    }),
  });

  if (!res.ok) {
    console.error("contact: Resend answered", res.status, await res.text().catch(() => ""));
    return Response.json({ error: "The message didn't send." }, { status: 502 });
  }
  return Response.json({ ok: true });
}
