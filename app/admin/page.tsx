"use client";

import { useCallback, useEffect, useState } from "react";
import { Image as ImageIcon, Loader2, LogOut, Phone, RefreshCw } from "lucide-react";

type Appt = {
  id: string;
  created_at: string;
  status: string;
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
  confirmed_date: string | null;
  confirmed_time: string | null;
  business_note: string | null;
  photo_url: string | null;
};

const KEY = "vms-admin";
const tabs = ["requested", "confirmed", "rescheduled", "declined", "completed", "all"];
const badge: Record<string, string> = {
  requested: "bg-volt text-black",
  confirmed: "bg-emerald-500 text-black",
  rescheduled: "bg-orange-400 text-black",
  declined: "bg-red-500 text-white",
  completed: "bg-white/20",
  cancelled: "bg-white/10",
};

export default function AdminPage() {
  const [pw, setPw] = useState("");
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState("requested");
  const [list, setList] = useState<Appt[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const load = useCallback(async (password: string, status: string) => {
    setLoading(true);
    setErr("");
    const res = await fetch(`/api/appointments?status=${status}`, { headers: { "x-admin-password": password } });
    setLoading(false);
    if (res.status === 401) { setAuthed(false); setErr("Wrong password."); sessionStorage.removeItem(KEY); return; }
    const j = await res.json();
    if (!res.ok) { setErr(j.error || "Error loading"); return; }
    setAuthed(true);
    sessionStorage.setItem(KEY, password);
    setList(j.appointments);
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem(KEY);
    if (saved) { setPw(saved); load(saved, tab); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // reload when the status tab changes (only after sign-in)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (authed) load(pw, tab); }, [tab]);

  if (!authed)
    return (
      <section className="mx-auto max-w-sm px-5 pb-20 pt-40">
        <h1 className="font-display text-5xl uppercase">Shop login</h1>
        <form onSubmit={(e) => { e.preventDefault(); load(pw, tab); }} className="mt-6 space-y-4">
          <label className="label" htmlFor="pw">Admin password</label>
          <input id="pw" type="password" className="field" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
          {err && <p className="text-sm text-red-400">{err}</p>}
          <button className="btn-volt w-full">{loading ? <Loader2 className="animate-spin" size={16} /> : "Sign in"}</button>
        </form>
      </section>
    );

  return (
    <section className="mx-auto max-w-[1300px] px-5 pb-24 pt-32">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-5xl uppercase">Appointment requests</h1>
        <div className="flex gap-2">
          <button onClick={() => load(pw, tab)} className="btn-ghost !px-3 !py-2" aria-label="Refresh"><RefreshCw size={16} /></button>
          <button onClick={() => { sessionStorage.removeItem(KEY); setAuthed(false); setPw(""); }} className="btn-ghost !px-3 !py-2" aria-label="Sign out"><LogOut size={16} /></button>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`border px-4 py-2 text-xs uppercase tracking-widest ${tab === t ? "border-volt bg-volt text-black" : "border-white/15 text-white/70"}`}>{t}</button>
        ))}
      </div>
      {err && <p className="mt-4 text-red-400">{err}</p>}
      {loading && <Loader2 className="mt-8 animate-spin text-volt" />}
      {!loading && list.length === 0 && <p className="mt-10 text-mute">Nothing here.</p>}
      <div className="mt-8 grid gap-4">
        {list.map((a) => <Card key={a.id} a={a} pw={pw} onDone={() => load(pw, tab)} />)}
      </div>
    </section>
  );
}

function Card({ a, pw, onDone }: { a: Appt; pw: string; onDone: () => void }) {
  const [date, setDate] = useState(a.confirmed_date || a.preferred_date);
  const [time, setTime] = useState(a.confirmed_time || "");
  const [note, setNote] = useState(a.business_note || "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const act = async (status: string) => {
    if (status === "declined" && !confirm("Decline this request and email the customer?")) return;
    setBusy(true);
    setMsg("");
    const res = await fetch(`/api/appointments/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-password": pw },
      body: JSON.stringify({ status, confirmedDate: date || undefined, confirmedTime: time, note }),
    });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setMsg(j.error || "Failed"); return; }
    setMsg(j.emailed ? "Saved & customer emailed." : "Saved (email not sent — check Resend setup).");
    setTimeout(onDone, 900);
  };

  return (
    <article className="grid gap-6 border border-white/10 bg-coal p-6 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`px-2 py-1 text-[10px] font-bold uppercase tracking-widest ${badge[a.status] || ""}`}>{a.status}</span>
          <span className="text-xs text-mute">Received {new Date(a.created_at).toLocaleString()}</span>
        </div>
        <h2 className="mt-3 text-2xl font-bold">{a.full_name}</h2>
        <p className="text-white/70"><a href={`tel:${a.phone}`} className="inline-flex items-center gap-1 hover:text-volt"><Phone size={13} />{a.phone}</a> · <a href={`mailto:${a.email}`} className="hover:text-volt">{a.email}</a></p>
        <p className="mt-3"><span className="text-volt">{a.service}</span> — {a.vehicle_year} {a.vehicle_make} {a.vehicle_model}</p>
        <p className="text-sm text-white/70">Wants: {a.preferred_date} · {a.preferred_time}</p>
        {a.description && <p className="mt-3 whitespace-pre-wrap border-l-2 border-white/20 pl-3 text-sm text-white/80">{a.description}</p>}
        {a.photo_url && <a href={a.photo_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm text-volt"><ImageIcon size={15} /> View vehicle photo</a>}
      </div>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Date</label><input type="date" className="field [color-scheme:dark]" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div><label className="label">Time</label><input className="field" placeholder="10:00am" value={time} onChange={(e) => setTime(e.target.value)} /></div>
        </div>
        <div><label className="label">Note to customer (optional)</label><textarea className="field" rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></div>
        <div className="flex flex-wrap gap-2">
          <button disabled={busy} onClick={() => act("confirmed")} className="btn-volt !px-4 !py-2.5">Confirm</button>
          <button disabled={busy} onClick={() => act("rescheduled")} className="btn-ghost !px-4 !py-2.5">Reschedule</button>
          <button disabled={busy} onClick={() => act("declined")} className="btn-ghost !px-4 !py-2.5 hover:!border-red-500 hover:!text-red-400">Decline</button>
          <button disabled={busy} onClick={() => act("completed")} className="btn-ghost !px-4 !py-2.5">Done</button>
        </div>
        {msg && <p className="text-sm text-white/70">{msg}</p>}
      </div>
    </article>
  );
}
