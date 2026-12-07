import "server-only";
import { Resend } from "resend";
import { business, fullAddress, siteUrl } from "@/config/business";
import type { Appointment } from "./supabase";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM = process.env.EMAIL_FROM || "";
const NOTIFY = process.env.BUSINESS_NOTIFY_EMAIL || business.email;

export const emailConfigured = () => Boolean(resend && FROM);

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s: string | null | undefined) => (s ?? "").replace(/[&<>"']/g, (c) => ENTITIES[c] ?? c);

const fmtDate = (d: string | null) =>
  d ? new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : "";

function shell(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#080808;font-family:Arial,Helvetica,sans-serif;color:#fff">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#080808;padding:32px 0"><tr><td align="center">
  <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#141414;border-top:4px solid #ffd000">
  <tr><td style="padding:28px 32px">
    <p style="margin:0 0 4px;font-size:11px;letter-spacing:3px;color:#ffd000;text-transform:uppercase">${esc(business.name)}</p>
    <h1 style="margin:0 0 20px;font-size:24px;color:#fff">${esc(title)}</h1>
    ${body}
    <p style="margin:28px 0 0;font-size:12px;color:#a1a1aa">${esc(fullAddress)} · <a href="${business.phoneHref}" style="color:#ffd000">${esc(business.phone)}</a></p>
  </td></tr></table></td></tr></table></body></html>`;
}

function rows(a: Appointment) {
  const r = [
    ["Name", a.full_name],
    ["Phone", a.phone],
    ["Email", a.email],
    ["Vehicle", `${a.vehicle_year} ${a.vehicle_make} ${a.vehicle_model}`],
    ["Service", a.service],
    ["Requested", `${fmtDate(a.preferred_date)} — ${a.preferred_time}`],
    ["Details", a.description || "—"],
  ];
  return `<table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${r
    .map(([k, v]) => `<tr><td style="padding:6px 0;color:#a1a1aa;width:110px;vertical-align:top">${k}</td><td style="padding:6px 0;color:#fff">${esc(v)}</td></tr>`)
    .join("")}</table>`;
}

export const statusUrl = (a: Pick<Appointment, "id" | "access_token">) => `${siteUrl}/booking/status/${a.id}?t=${a.access_token}`;

export async function sendBookingEmails(a: Appointment, photoUrl?: string | null) {
  if (!emailConfigured()) return { ok: false, reason: "email-not-configured" };
  const results = await Promise.allSettled([
    resend!.emails.send({
      from: FROM,
      to: NOTIFY,
      replyTo: a.email,
      subject: `New request: ${a.service} — ${a.vehicle_year} ${a.vehicle_make} ${a.vehicle_model}`,
      html: shell(
        "New appointment request",
        `${rows(a)}${photoUrl ? `<p style="margin-top:16px"><a href="${photoUrl}" style="color:#ffd000">View vehicle photo</a> (link expires in 7 days)</p>` : ""}
        <p style="margin-top:24px"><a href="${siteUrl}/admin" style="display:inline-block;background:#ffd000;color:#000;padding:12px 20px;text-decoration:none;font-weight:bold">Confirm, reschedule or decline</a></p>`
      ),
    }),
    resend!.emails.send({
      from: FROM,
      to: a.email,
      replyTo: NOTIFY,
      subject: `We got your request — ${business.name}`,
      html: shell(
        `Thanks, ${a.full_name.split(" ")[0]}. Request received.`,
        `<p style="color:#d4d4d8;font-size:15px;line-height:1.6">This is a <strong>request</strong>, not a confirmed appointment yet. We'll review it and confirm or suggest another time shortly.</p>
        ${rows(a)}
        <p style="margin-top:24px"><a href="${statusUrl(a)}" style="display:inline-block;background:#ffd000;color:#000;padding:12px 20px;text-decoration:none;font-weight:bold">Check request status</a></p>
        <p style="color:#a1a1aa;font-size:13px">Need us sooner? Call <a href="${business.phoneHref}" style="color:#ffd000">${esc(business.phone)}</a>.</p>`
      ),
    }),
  ]);
  const failed = results.filter((r) => r.status === "rejected" || (r.status === "fulfilled" && r.value.error));
  if (failed.length) console.error("[email] booking send issues", failed);
  return { ok: failed.length === 0 };
}

export async function sendStatusEmail(a: Appointment) {
  if (!emailConfigured()) return { ok: false };
  const when = a.confirmed_date ? `${fmtDate(a.confirmed_date)}${a.confirmed_time ? ` — ${a.confirmed_time}` : ""}` : "";
  const copy: Record<string, { subject: string; title: string; body: string }> = {
    confirmed: {
      subject: `Confirmed: ${a.service} on ${fmtDate(a.confirmed_date)}`,
      title: "You're booked in.",
      body: `<p style="font-size:16px">Your appointment is <strong style="color:#ffd000">confirmed</strong> for <strong>${esc(when)}</strong>.</p>`,
    },
    rescheduled: {
      subject: `New time suggested for your ${a.service}`,
      title: "We suggested a new time.",
      body: `<p style="font-size:16px">We can fit you in on <strong>${esc(when)}</strong>. Reply to this email or call us if that doesn't work.</p>`,
    },
    declined: {
      subject: `About your ${a.service} request`,
      title: "We can't take this one as requested.",
      body: `<p style="font-size:15px">Sorry — we're not able to book this request. Give us a call and we'll figure out another option.</p>`,
    },
  };
  const c = copy[a.status];
  if (!c) return { ok: true };
  const { error } = await resend!.emails.send({
    from: FROM,
    to: a.email,
    replyTo: NOTIFY,
    subject: c.subject,
    html: shell(
      c.title,
      `${c.body}${a.business_note ? `<p style="color:#d4d4d8;border-left:3px solid #ffd000;padding-left:12px">${esc(a.business_note)}</p>` : ""}
       <p style="color:#a1a1aa">${esc(a.vehicle_year + " " + a.vehicle_make + " " + a.vehicle_model)} · ${esc(a.service)}</p>
       <p><a href="${statusUrl(a)}" style="color:#ffd000">View your request</a></p>`
    ),
  });
  if (error) console.error("[email] status send", error);
  return { ok: !error };
}

export async function sendContactEmail(m: { name: string; email: string; phone?: string; message: string }) {
  if (!emailConfigured()) return { ok: false, reason: "email-not-configured" };
  const { error } = await resend!.emails.send({
    from: FROM,
    to: NOTIFY,
    replyTo: m.email,
    subject: `Website message from ${m.name}`,
    html: shell(
      "New website message",
      `<p><strong>${esc(m.name)}</strong> · ${esc(m.email)} ${m.phone ? "· " + esc(m.phone) : ""}</p><p style="white-space:pre-wrap;color:#d4d4d8">${esc(m.message)}</p>`
    ),
  });
  if (error) console.error("[email] contact", error);
  return { ok: !error };
}
