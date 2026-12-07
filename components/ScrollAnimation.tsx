"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { chapters } from "@/config/experience";

gsap.registerPlugin(ScrollTrigger);

const GarageScene = dynamic(() => import("./three/GarageScene"), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Pinned (~600vh) scroll-scrubbed sequence. GSAP ScrollTrigger maps scroll position to a 0–1
 * progress value that drives the 3D rig every frame, so everything reverses when scrolling up.
 */
export default function ScrollAnimation() {
  const section = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [mode, setMode] = useState<"pending" | "3d" | "static">("pending");
  const [active, setActive] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ok = !reduced && hasWebGL();
    setMode(ok ? "3d" : "static");
    if (!ok) window.dispatchEvent(new Event("vms:scene-ready"));
  }, []);

  useEffect(() => {
    if (mode !== "3d" || !section.current) return;
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        progress.current = self.progress;
        if (bar.current) bar.current.style.transform = `scaleY(${self.progress})`;
        const idx = chapters.findIndex((c) => self.progress >= c.range[0] && self.progress <= c.range[1]);
        if (idx >= 0) setActive((prev) => (prev === idx ? prev : idx));
      },
    });
    // the loader locks scrolling at first — re-measure once it lifts
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("vms:loaded", refresh);
    return () => {
      window.removeEventListener("vms:loaded", refresh);
      st.kill();
    };
  }, [mode]);

  if (mode === "static") return <StaticChapters />;

  return (
    <section ref={section} id="experience" aria-label="Inside a VMS build" className="relative h-[600vh] bg-ink">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {mode === "3d" && <GarageScene progress={progress} />}
        <div className="vignette pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink via-ink/50 to-transparent md:h-full md:w-[55%] md:bg-gradient-to-r" />

        {/* chapter copy */}
        <div className="absolute inset-x-0 bottom-20 px-5 md:bottom-auto md:left-0 md:right-auto md:top-1/2 md:w-[44%] md:-translate-y-1/2 md:px-12 lg:px-16">
          {chapters.map((c, i) => (
            <div
              key={c.id}
              className={`transition-all duration-700 ease-out ${
                i === active ? "relative translate-y-0 opacity-100" : "pointer-events-none absolute inset-x-5 top-0 translate-y-6 opacity-0 md:inset-x-12"
              }`}
              aria-hidden={i !== active}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-volt">{c.kicker}</p>
              <h2 className="font-display mt-3 text-5xl uppercase leading-[0.9] md:text-7xl">{c.title}</h2>
              <p className="mt-4 max-w-md text-sm text-white/75 md:text-base">{c.text}</p>
              {c.id === "book" && (
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/#book" className="btn-volt pointer-events-auto">Book Your Service</Link>
                  <Link href="/#services" className="btn-ghost pointer-events-auto">See Services</Link>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* progress rail */}
        <div className="absolute right-5 top-1/2 hidden -translate-y-1/2 items-stretch gap-4 md:flex lg:right-10">
          <ol className="flex flex-col justify-between py-1 text-right text-[10px] uppercase tracking-[0.2em]">
            {chapters.map((c, i) => (
              <li key={c.id} className={`transition-colors ${i === active ? "text-volt" : "text-white/30"}`}>
                {c.kicker.split("—")[1]}
              </li>
            ))}
          </ol>
          <div className="relative h-64 w-px bg-white/15">
            <div ref={bar} className="absolute inset-0 origin-top scale-y-0 bg-volt" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** No-WebGL / reduced-motion fallback: the same story with real VMS photos. */
function StaticChapters() {
  return (
    <section id="experience" aria-label="Inside a VMS build" className="bg-ink py-24">
      <div className="mx-auto max-w-[1400px] space-y-20 px-5 md:px-8">
        {chapters.map((c, i) => (
          <article key={c.id} className={`grid items-center gap-8 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image src={c.image} alt="" fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-volt">{c.kicker}</p>
              <h2 className="font-display mt-3 text-5xl uppercase leading-[0.9] md:text-6xl">{c.title}</h2>
              <p className="mt-4 max-w-md text-white/75">{c.text}</p>
              {c.id === "book" && <Link href="/#book" className="btn-volt mt-6">Book Your Service</Link>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
