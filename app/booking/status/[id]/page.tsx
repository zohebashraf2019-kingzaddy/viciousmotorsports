"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, CircleAlert, Clock3, Loader2, Phone, XCircle } from "lucide-react";
import { business } from "@/config/business";

type Appt = {
  id: string;
  status: "requested" | "confirmed" | "rescheduled" | "declined" | "completed" | "cancelled";
  first_name: string;
  service: string;
  vehicle_year: number;
  vehicle_make: string;
  vehicle_model: string;
  preferred_date: string;
  preferred_time: string;
  confirmed_date: string | null;
  confirmed_time: string | null;
  business_note: string | null;
};

const fmt = (d: string | null) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "");

const meta = {
  requested: { label: "Pending confirmation", icon: Clock3, tone: "text-volt", text: "We've got your request and will confirm or suggest a time soon. It isn't booked until confirmed." },
  confirmed: { label: "Confirmed", icon: CalendarCheck, tone: "text-emerald-400", text: "You're booked in. See you at the shop." },
  rescheduled: { label: "New time suggested", icon: CalendarCheck, tone: "text-volt", text: "We suggested a different time. Call or reply to our email if it doesn't work." },
  declined: { label: "Not booked", icon: XCircle, tone: "text-red-400", text: "We couldn't take this request as submitted. Please give us a call." },
  completed: { label: "Completed", icon: CalendarCheck, tone: "text-emerald-400", text: "Thanks for coming in!" },
  cancelled: { label: "Cancelled", icon: XCircle, tone: "text-mute", text: "This request was cancelled." },
} as const;

export default function StatusPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [appt, setAppt] = useState<Appt | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("t") || "";
    fetch(`/api/appointments/${id}?t=${encodeURIComponent(t)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => setAppt(j.appointment))
      .catch(() => setError(true));
  }, [id]);

  return (
    <section className="mx-auto min-h-[80svh] max-w-2xl px-5 pb-20 pt-36">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-volt">Request status</p>
      {!appt && !error && <Loader2 className="mt-10 animate-spin text-volt" size={32} />}
      {error && (
        <div className="mt-8 border border-white/10 bg-coal p-8">
          <CircleAlert className="text-volt" />
          <p className="mt-3 text-lg">We couldn&apos;t find that request. Use the link from your email, or call us.</p>
          <a href={business.phoneHref} className="btn-volt mt-6"><Phone size={15} /> {business.phone}</a>
        </div>
      )}
      {appt && (() => {
        const m = meta[appt.status];
        const when = appt.confirmed_date ? `${fmt(appt.confirmed_date)}${appt.confirmed_time ? ` · ${appt.confirmed_time}` : ""}` : `${fmt(appt.preferred_date)} · ${appt.preferred_time} (requested)`;
        return (
          <div className="mt-6 border border-white/10 bg-coal p-8">
            <h1 className="font-display text-5xl uppercase">Hey {appt.first_name}</h1>
            <p className={`mt-4 flex items-center gap-2 text-lg font-semibold ${m.tone}`}><m.icon size={22} /> {m.label}</p>
            <p className="mt-2 text-white/70">{m.text}</p>
            <dl className="mt-6 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
              <div><dt className="label">Service</dt><dd>{appt.service}</dd></div>
              <div><dt className="label">Vehicle</dt><dd>{appt.vehicle_year} {appt.vehicle_make} {appt.vehicle_model}</dd></div>
              <div className="sm:col-span-2"><dt className="label">When</dt><dd>{when}</dd></div>
              {appt.business_note && <div className="sm:col-span-2"><dt className="label">Note from the shop</dt><dd className="border-l-2 border-volt pl-3">{appt.business_note}</dd></div>}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={business.phoneHref} className="btn-volt"><Phone size={15} /> Call {business.phone}</a>
              <Link href="/" className="btn-ghost">Back to site</Link>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
