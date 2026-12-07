import { NextResponse } from "next/server";
import { bookingSchema } from "@/lib/validation";
import { getSupabaseAdmin, PHOTO_BUCKET, type Appointment } from "@/lib/supabase";
import { sendBookingEmails } from "@/lib/email";
import { isAdmin } from "@/lib/admin";

export const runtime = "nodejs";

const MAX_PHOTO = 8 * 1024 * 1024;

/** Customer submits a booking request (multipart/form-data so a photo can be attached). */
export async function POST(req: Request) {
  const db = getSupabaseAdmin();
  if (!db) {
    return NextResponse.json(
      { error: "Online booking isn't connected yet. Please call us to book." },
      { status: 503 }
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  const raw = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string"));
  const parsed = bookingSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the highlighted fields.", issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  }
  if (parsed.data.company) return NextResponse.json({ ok: true }); // bot

  const photo = form.get("photo");
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > MAX_PHOTO) return NextResponse.json({ error: "Photo must be under 8 MB." }, { status: 413 });
    if (!photo.type.startsWith("image/")) return NextResponse.json({ error: "Photo must be an image." }, { status: 415 });
  }

  const d = parsed.data;
  const { data, error } = await db
    .from("appointments")
    .insert({
      full_name: d.fullName,
      phone: d.phone,
      email: d.email.toLowerCase(),
      vehicle_year: d.vehicleYear,
      vehicle_make: d.vehicleMake,
      vehicle_model: d.vehicleModel,
      service: d.service,
      preferred_date: d.preferredDate,
      preferred_time: d.preferredTime,
      description: d.description || null,
    })
    .select("*")
    .single<Appointment>();

  if (error || !data) {
    console.error("[appointments] insert failed", error);
    return NextResponse.json({ error: "We couldn't save your request. Please call us." }, { status: 500 });
  }

  let appt = data;
  let photoUrl: string | null = null;
  if (photo instanceof File && photo.size > 0) {
    const ext = (photo.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${appt.id}/vehicle.${ext}`;
    const up = await db.storage.from(PHOTO_BUCKET).upload(path, photo, { contentType: photo.type, upsert: true });
    if (!up.error) {
      const { data: upd } = await db.from("appointments").update({ photo_path: path }).eq("id", appt.id).select("*").single<Appointment>();
      if (upd) appt = upd;
      const signed = await db.storage.from(PHOTO_BUCKET).createSignedUrl(path, 60 * 60 * 24 * 7);
      photoUrl = signed.data?.signedUrl ?? null;
    } else {
      console.error("[appointments] photo upload failed", up.error);
    }
  }

  const mail = await sendBookingEmails(appt, photoUrl);

  return NextResponse.json({ ok: true, id: appt.id, token: appt.access_token, emailed: mail.ok });
}

/** Staff list for /admin. */
export async function GET(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  const status = new URL(req.url).searchParams.get("status");
  let q = db.from("appointments").select("*").order("created_at", { ascending: false }).limit(200);
  if (status && status !== "all") q = q.eq("status", status);
  const { data, error } = await q;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const withPhotos = await Promise.all(
    (data as Appointment[]).map(async (a) => {
      if (!a.photo_path) return { ...a, photo_url: null };
      const s = await db.storage.from(PHOTO_BUCKET).createSignedUrl(a.photo_path, 60 * 60);
      return { ...a, photo_url: s.data?.signedUrl ?? null };
    })
  );
  return NextResponse.json({ appointments: withPhotos });
}
