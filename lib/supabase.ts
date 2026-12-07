import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/** Server-only Supabase client (service role). Returns null when env vars are missing. */
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (!client) client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}

export const PHOTO_BUCKET = process.env.SUPABASE_PHOTO_BUCKET || "vehicle-photos";

export type AppointmentStatus = "requested" | "confirmed" | "rescheduled" | "declined" | "completed" | "cancelled";

export type Appointment = {
  id: string;
  access_token: string;
  created_at: string;
  updated_at: string;
  status: AppointmentStatus;
  full_name: string;
  phone: string;
  email: string;
  vehicle_year: number;
  vehicle_make: string;
  vehicle_model: string;
  service: string;
  preferred_date: string;
  preferred_time: string;
  description: string | null;
  photo_path: string | null;
  confirmed_date: string | null;
  confirmed_time: string | null;
  business_note: string | null;
};
