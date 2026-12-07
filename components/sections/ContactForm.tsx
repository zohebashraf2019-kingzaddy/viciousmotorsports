"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2 } from "lucide-react";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().optional(),
  message: z.string().trim().min(10, "Tell us a bit more"),
  company: z.string().optional(),
});
type Values = z.infer<typeof schema>;

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (v: Values) => {
    setStatus("idle");
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok) { setStatus("sent"); reset(); }
    else { setStatus("error"); setMsg(json.error || "Couldn't send. Please call us."); }
  };

  if (status === "sent")
    return (
      <div className="flex items-center gap-3 border border-volt/40 bg-coal p-6" role="status">
        <CheckCircle2 className="text-volt" /> Message sent — we&apos;ll get back to you soon.
      </div>
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 border border-white/10 bg-coal p-6 sm:grid-cols-2" aria-label="Contact form">
      <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden {...register("company")} />
      <div>
        <label className="label" htmlFor="c-name">Name</label>
        <input id="c-name" className="field" autoComplete="name" {...register("name")} />
        {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
      </div>
      <div>
        <label className="label" htmlFor="c-email">Email</label>
        <input id="c-email" type="email" className="field" autoComplete="email" {...register("email")} />
        {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="c-phone">Phone (optional)</label>
        <input id="c-phone" type="tel" className="field" autoComplete="tel" {...register("phone")} />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="c-msg">Message</label>
        <textarea id="c-msg" rows={4} className="field" {...register("message")} />
        {errors.message && <p className="mt-1 text-xs text-red-400">{errors.message.message}</p>}
      </div>
      {status === "error" && <p className="text-sm text-red-300 sm:col-span-2" role="alert">{msg}</p>}
      <button type="submit" disabled={isSubmitting} className="btn-volt w-fit disabled:opacity-60">
        {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Sending…</> : "Send message"}
      </button>
    </form>
  );
}
