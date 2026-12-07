import { NextResponse } from "next/server";
import { getSupabaseAdmin, type Appointment } from "@/lib/supabase";
import { statusUpdateSchema } from "@/lib/validation";
import { sendStatusEmail } from "@/lib/email";
import { isAdmin } from "@/lib/admin";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

const UUID = /^[0-9a-f-]{36}$/i;

/** Customer status lookup — requires the private token from their confirmation email. */
export async function GET(req: Request, { params }: Ctx) {
  const { id } = await params;
  const token = new URL(req.url).searchParams.get("t") || "";
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ error: "Not configured" }, { status: 503 });
  if (!UUID.test(id) || token.length < 20) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { data } = await db
    .from("appointments")
    .select("id, access_token, status, full_name, service, vehicle_year, vehicle_make, vehicle_model, preferred_date, preferred_time, confirmed_date, confirmed_time, business_note, created_at")
    .eq("id", id)
    .single();
  if (!data || data.access_token !== token) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { access_token, ...safe } = data;
  return NextResponse.json({ appointment: { ...safe, first_name: data.full_name.split(" ")[0], full_name: undefined } });
}

/** Staff: confirm / reschedule / decline / complete. Emails the customer. */
export async function PATCH(req: Request, { params }: Ctx) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ error: "Not configured" }, { status: 503 });

  const parsed = statusUpdateSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid update" }, { status: 422 });
  const u = parsed.data;
  if ((u.status === "confirmed" || u.status === "rescheduled") && !u.confirmedDate) {
    return NextResponse.json({ error: "Pick a date to confirm or reschedule." }, { status: 422 });
  }

  const { data, error } = await db
    .from("appointments")
    .update({
      status: u.status,
      ...(u.confirmedDate ? { confirmed_date: u.confirmedDate } : {}),
      ...(u.confirmedTime !== undefined ? { confirmed_time: u.confirmedTime || null } : {}),
      ...(u.note !== undefined ? { business_note: u.note || null } : {}),
    })
    .eq("id", id)
    .select("*")
    .single<Appointment>();
  if (error || !data) return NextResponse.json({ error: error?.message || "Not found" }, { status: 500 });

  const mail = await sendStatusEmail(data);
  return NextResponse.json({ ok: true, appointment: data, emailed: mail.ok });
}
