"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CalendarClock, Camera, CheckCircle2, Loader2, Phone, X } from "lucide-react";
import { business } from "@/config/business";
import { serviceNames } from "@/config/services";
import { timeWindows } from "@/lib/validation";

const year = new Date().getFullYear();
const today = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

// Client-side schema (all strings for inputs). The server re-validates with lib/validation.ts.
const schema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name"),
  phone: z.string().refine((v) => v.replace(/\D/g, "").length >= 10, "Enter a valid phone number"),
  email: z.string().trim().email("Enter a valid email"),
  vehicleYear: z.string().refine((v) => /^\d{4}$/.test(v) && +v >= 1950 && +v <= year + 2, "Check the year"),
  vehicleMake: z.string().trim().min(2, "Enter the make"),
  vehicleModel: z.string().trim().min(1, "Enter the model"),
  service: z.string().min(1, "Pick a service"),
  preferredDate: z.string().min(1, "Pick a date").refine((v) => v >= today(), "Pick today or later"),
  preferredTime: z.string().min(1, "Pick a time window"),
  description: z.string().max(1500).optional(),
  company: z.string().optional(),
});
type Values = z.infer<typeof schema>;

const formatPhone = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
};

export default function BookingForm({ defaultService }: { defaultService?: string }) {
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState<{ id: string; token: string; emailed: boolean } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const {
    register, handleSubmit, setValue, watch, setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { service: defaultService ?? "", preferredTime: "First available", description: "", company: "" },
  });

  // Pre-select a service from ?service= or from the service selector
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("service");
    if (q && [...serviceNames, "Not sure / other"].includes(q)) setValue("service", q);
    const onPick = (e: Event) => setValue("service", (e as CustomEvent<string>).detail, { shouldValidate: true });
    window.addEventListener("vms:select-service", onPick);
    return () => window.removeEventListener("vms:select-service", onPick);
  }, [setValue]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const v = watch();

  const onPhoto = (f: File | null) => {
    setServerError(null);
    if (f && f.size > 8 * 1024 * 1024) { setServerError("Photo must be under 8 MB."); return; }
    setPhoto(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const onSubmit = async (values: Values) => {
    setServerError(null);
    const fd = new FormData();
    Object.entries(values).forEach(([k, val]) => fd.append(k, String(val ?? "")));
    if (photo) fd.append("photo", photo);
    try {
      const res = await fetch("/api/appointments", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (json.issues) Object.entries(json.issues as Record<string, string[]>).forEach(([k, m]) => setError(k as keyof Values, { message: m[0] }));
        setServerError(json.error || "Something went wrong. Please call us.");
        return;
      }
      setDone({ id: json.id, token: json.token, emailed: json.emailed });
    } catch {
      setServerError("Network error — check your connection or call us.");
    }
  };

  const err = (k: keyof Values) => errors[k]?.message && <p className="mt-1 text-xs text-red-400">{errors[k]?.message}</p>;

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="border border-volt/40 bg-coal/90 p-8 backdrop-blur-md md:p-10" role="status">
        <CheckCircle2 className="text-volt" size={40} />
        <h3 className="font-display mt-4 text-4xl uppercase">Request received</h3>
        <p className="mt-3 text-white/80">
          Your appointment is <strong className="text-volt">pending confirmation</strong> — it isn&apos;t booked until we confirm it.
          {done.emailed ? " We emailed you a copy." : ""} We&apos;ll reach out to confirm or suggest another time.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={`/booking/status/${done.id}?t=${done.token}`} className="btn-volt">Track request status</Link>
          <a href={business.phoneHref} className="btn-ghost"><Phone size={15} /> Call {business.phone}</a>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="border border-white/10 bg-coal/85 p-6 backdrop-blur-md md:p-8" aria-label="Appointment request">
        <h3 className="font-display text-3xl uppercase">Request an appointment</h3>
        <p className="mt-1 text-sm text-mute">We&apos;ll confirm by phone or email. Nothing is booked until we approve it.</p>

        {/* honeypot */}
        <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden {...register("company")} />

        <fieldset className="mt-6 grid gap-4 sm:grid-cols-2">
          <legend className="sr-only">Your details</legend>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="fullName">Full name</label>
            <input id="fullName" className="field" autoComplete="name" {...register("fullName")} aria-invalid={!!errors.fullName} />
            {err("fullName")}
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone</label>
            <input id="phone" className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="(775) 555-0123"
              {...register("phone", { onChange: (e) => setValue("phone", formatPhone(e.target.value)) })} aria-invalid={!!errors.phone} />
            {err("phone")}
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" className="field" type="email" autoComplete="email" {...register("email")} aria-invalid={!!errors.email} />
            {err("email")}
          </div>
        </fieldset>

        <fieldset className="mt-6 grid grid-cols-3 gap-4">
          <legend className="label col-span-3 !mb-0">Vehicle</legend>
          <div>
            <label className="label" htmlFor="vehicleYear">Year</label>
            <input id="vehicleYear" className="field" inputMode="numeric" maxLength={4} placeholder={String(year)} {...register("vehicleYear")} aria-invalid={!!errors.vehicleYear} />
            {err("vehicleYear")}
          </div>
          <div>
            <label className="label" htmlFor="vehicleMake">Make</label>
            <input id="vehicleMake" className="field" placeholder="Ford" {...register("vehicleMake")} aria-invalid={!!errors.vehicleMake} />
            {err("vehicleMake")}
          </div>
          <div>
            <label className="label" htmlFor="vehicleModel">Model</label>
            <input id="vehicleModel" className="field" placeholder="F-150" {...register("vehicleModel")} aria-invalid={!!errors.vehicleModel} />
            {err("vehicleModel")}
          </div>
        </fieldset>

        <fieldset className="mt-6 grid gap-4 sm:grid-cols-2">
          <legend className="sr-only">Service and timing</legend>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="service">Service</label>
            <select id="service" className="field" {...register("service")} aria-invalid={!!errors.service}>
              <option value="">Choose a service…</option>
              {serviceNames.map((s) => <option key={s}>{s}</option>)}
              <option>Not sure / other</option>
            </select>
            {err("service")}
          </div>
          <div>
            <label className="label" htmlFor="preferredDate">Preferred date</label>
            <input id="preferredDate" type="date" min={today()} className="field [color-scheme:dark]" {...register("preferredDate")} aria-invalid={!!errors.preferredDate} />
            {err("preferredDate")}
          </div>
          <div>
            <span className="label">Preferred time</span>
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Preferred time">
              {timeWindows.map((t) => (
                <label key={t} className={`cursor-pointer border px-2 py-2.5 text-center text-xs font-semibold uppercase tracking-wider transition ${
                  v.preferredTime === t ? "border-volt bg-volt text-black" : "border-white/15 text-white/70 hover:border-white/40"}`}>
                  <input type="radio" value={t} className="sr-only" {...register("preferredTime")} />
                  {t}
                </label>
              ))}
            </div>
            {err("preferredTime")}
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="description">What&apos;s going on / what do you want done?</label>
            <textarea id="description" rows={4} className="field resize-y" placeholder="e.g. 2-inch level, 20x10 wheels and 33s. Or: pulling right after new tires." {...register("description")} />
          </div>
          <div className="sm:col-span-2">
            <span className="label">Vehicle photo (optional)</span>
            <input ref={fileRef} type="file" accept="image/*" className="sr-only" id="photo" onChange={(e) => onPhoto(e.target.files?.[0] ?? null)} />
            {preview ? (
              <div className="flex items-center gap-3 border border-white/10 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Selected vehicle" className="h-16 w-24 object-cover" />
                <span className="flex-1 truncate text-sm text-white/70">{photo?.name}</span>
                <button type="button" onClick={() => { onPhoto(null); if (fileRef.current) fileRef.current.value = ""; }} className="p-2 text-white/60 hover:text-white" aria-label="Remove photo"><X size={16} /></button>
              </div>
            ) : (
              <label htmlFor="photo" className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-white/20 py-4 text-sm text-white/60 hover:border-volt hover:text-volt">
                <Camera size={17} /> Add a photo of your vehicle
              </label>
            )}
          </div>
        </fieldset>

        <AnimatePresence>
          {serverError && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-5 flex items-start gap-2 border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200" role="alert">
              <AlertTriangle size={17} className="mt-0.5 shrink-0" /> <span>{serverError} <a href={business.phoneHref} className="underline">{business.phone}</a></span>
            </motion.p>
          )}
        </AnimatePresence>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <button type="submit" disabled={isSubmitting} className="btn-volt disabled:opacity-60">
            {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Sending…</> : "Request appointment"}
          </button>
          <a href={business.phoneHref} className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-volt">
            <Phone size={15} /> Urgent? Call {business.phone}
          </a>
        </div>
      </form>

      {/* live summary */}
      <aside className="h-fit border border-white/10 bg-ink/80 p-6 backdrop-blur-md lg:sticky lg:top-24" aria-label="Request summary">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-volt"><CalendarClock size={15} /> Your request</p>
        <dl className="mt-5 space-y-4 text-sm">
          {[
            ["Service", v.service || "—"],
            ["Vehicle", [v.vehicleYear, v.vehicleMake, v.vehicleModel].filter(Boolean).join(" ") || "—"],
            ["Date", v.preferredDate ? new Date(`${v.preferredDate}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) : "—"],
            ["Time", v.preferredTime || "—"],
          ].map(([k, val]) => (
            <div key={k} className="border-b border-white/5 pb-3">
              <dt className="text-[10px] uppercase tracking-[0.2em] text-mute">{k}</dt>
              <dd className="mt-1 font-semibold">{val}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-xs leading-relaxed text-mute">
          Pricing depends on your vehicle, parts and fitment — ask us for a quote.{business.financing ? " Financing available." : ""}
        </p>
      </aside>
    </div>
  );
}
