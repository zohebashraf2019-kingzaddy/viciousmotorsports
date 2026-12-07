import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation";
import { getSupabaseAdmin } from "@/lib/supabase";
import { emailConfigured, sendContactEmail } from "@/lib/email";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const parsed = contactSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Please check the form.", issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  if (parsed.data.company) return NextResponse.json({ ok: true });

  const db = getSupabaseAdmin();
  if (!db && !emailConfigured()) {
    return NextResponse.json({ error: "Messaging isn't connected yet. Please call or email us directly." }, { status: 503 });
  }

  const { name, email, phone, message } = parsed.data;
  let saved = false;
  if (db) {
    const { error } = await db.from("contact_messages").insert({ name, email, phone: phone || null, message });
    saved = !error;
    if (error) console.error("[contact] insert", error);
  }
  const mail = await sendContactEmail({ name, email, phone, message });
  if (!saved && !mail.ok) return NextResponse.json({ error: "We couldn't send that. Please call us." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
