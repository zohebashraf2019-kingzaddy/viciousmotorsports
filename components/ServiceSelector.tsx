"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { services } from "@/config/services";
import BackgroundVideo from "@/components/ui/BackgroundVideo";

export default function ServiceSelector() {
  const [i, setI] = useState(0);
  const s = services[i];
  const listRef = useRef<HTMLUListElement>(null);

  // keyboard arrows within the list
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); setI((v) => (v + 1) % services.length); }
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); setI((v) => (v - 1 + services.length) % services.length); }
  };
  useEffect(() => {
    const btn = listRef.current?.querySelectorAll("button")[i] as HTMLButtonElement | undefined;
    if (btn && listRef.current?.contains(document.activeElement)) btn.focus();
  }, [i]);

  return (
    <section id="services" className="relative overflow-hidden bg-ink py-20 md:py-0">
      <div className="relative grid min-h-[100svh] md:grid-cols-[minmax(320px,0.9fr)_1.4fr]">
        {/* list */}
        <div className="relative z-10 flex flex-col justify-center px-5 md:px-12 lg:px-16">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-volt">What we do</p>
          <h2 className="font-display mt-3 text-5xl uppercase md:text-6xl">Pick your build</h2>
          <ul ref={listRef} role="tablist" aria-orientation="vertical" onKeyDown={onKey} className="mt-10 space-y-1">
            {services.map((sv, idx) => (
              <li key={sv.slug}>
                <button
                  role="tab"
                  aria-selected={idx === i}
                  tabIndex={idx === i ? 0 : -1}
                  aria-controls="service-panel"
                  onClick={() => setI(idx)}
                  onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setI(idx)}
                  className={`font-display group flex w-full items-center gap-4 text-left text-4xl uppercase leading-[1.08] transition-colors md:text-5xl xl:text-6xl ${
                    idx === i ? "text-volt" : "text-white/25 hover:text-white/60"
                  }`}
                >
                  <span className={`h-[3px] bg-volt transition-all duration-500 ${idx === i ? "w-8" : "w-0"}`} />
                  {sv.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* visual */}
        <div id="service-panel" role="tabpanel" aria-live="polite" className="relative mt-10 min-h-[78svh] overflow-hidden md:mt-0 md:min-h-0">
          <AnimatePresence mode="sync">
            <motion.div
              key={s.slug}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            >
              {s.video ? (
                <BackgroundVideo key={s.video} src={s.video} poster={s.poster} className="h-full w-full object-cover" label={s.alt} />
              ) : (
                <motion.div className="relative h-full w-full" initial={{ scale: 1 }} animate={{ scale: 1.1 }} transition={{ duration: 12, ease: "linear" }}>
                  <Image src={s.poster} alt={s.alt} fill sizes="(max-width:768px) 100vw, 60vw" className="object-cover" />
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent md:bg-gradient-to-r md:from-ink md:via-ink/20" />

          <AnimatePresence mode="wait">
            <motion.div
              key={s.slug + "-copy"}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45 }}
              className="absolute bottom-0 right-0 w-full max-w-lg p-6 md:p-10"
            >
              <div className="border border-white/10 bg-ink/70 p-6 backdrop-blur-md">
                <p className="text-lg font-semibold">{s.pitch}</p>
                <ul className="mt-4 grid gap-2 text-sm text-white/75 sm:grid-cols-2">
                  {s.bullets.map((b) => (
                    <li key={b} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-volt" /> {b}</li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/#book" onClick={() => window.dispatchEvent(new CustomEvent("vms:select-service", { detail: s.name }))} className="btn-volt">Book {s.short}</Link>
                  <Link href={`/services/${s.slug}`} className="inline-flex items-center gap-2 text-sm uppercase tracking-wider text-white/80 hover:text-volt">
                    Details <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
