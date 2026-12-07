"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BadgeDollarSign, MapPin, Star } from "lucide-react";
import seq from "@/config/sequence.json";
import { chapters } from "@/config/experience";
import { business } from "@/config/business";
import { services } from "@/config/services";

gsap.registerPlugin(ScrollTrigger);

type Target = "desktop" | "mobile";
const pad = (n: number) => String(n).padStart(4, "0");
const frameUrl = (t: Target, i: number) => `/sequence/${t}/${pad(i + 1)}.webp`;

/** Same maths as scripts/build_sequence.py → crop window of the first source photo. */
function cropBox(sw: number, sh: number, ow: number, oh: number, cx: number, cy: number, zoom: number) {
  const aspect = ow / oh;
  let cw: number, ch: number;
  if (sw / sh > aspect) { ch = sh; cw = ch * aspect; } else { cw = sw; ch = cw / aspect; }
  cw /= zoom; ch /= zoom;
  const x = Math.min(Math.max(cx * sw - cw / 2, 0), sw - cw);
  const y = Math.min(Math.max(cy * sh - ch / 2, 0), sh - ch);
  return { x, y, w: cw, h: ch };
}

type Spot = { label: string; slug: string; left: number; top: number };

/**
 * The cinematic hero: a full-screen, scroll-scrubbed film of real VMS builds.
 * Scroll position (GSAP ScrollTrigger) → frame index; adjacent frames are blended on a canvas
 * so it plays smoothly forwards and backwards. Frame 1 doubles as the hero with clickable hotspots.
 */
export default function SequenceScroll() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const frame = useRef(0);
  const [target, setTarget] = useState<Target | null>(null);
  const [reduced, setReduced] = useState(false);
  const [active, setActive] = useState(0);
  const [spots, setSpots] = useState<Spot[]>([]);

  const meta = target ? seq[target] : null;
  const ranges = meta
    ? meta.chapters.map((c) => [c.start / meta.count, c.end / meta.count] as const)
    : [];

  /* ---------- pick desktop/mobile set ---------- */
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px), (orientation: portrait) and (max-width: 1024px)");
    const pick = () => setTarget(mq.matches ? "mobile" : "desktop");
    pick();
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    mq.addEventListener("change", pick);
    return () => mq.removeEventListener("change", pick);
  }, []);

  /* ---------- draw ---------- */
  const nearest = useCallback((i: number) => {
    const list = imgs.current;
    for (let d = 0; d < list.length; d++) {
      const a = list[i - d], b = list[i + d];
      if (a?.complete && a.naturalWidth) return a;
      if (b?.complete && b.naturalWidth) return b;
    }
    return null;
  }, []);

  const draw = useCallback(() => {
    const c = canvas.current;
    if (!c || !meta) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const f = frame.current;
    const i0 = Math.floor(f);
    const i1 = Math.min(meta.count - 1, i0 + 1);
    const t = f - i0;
    const a = nearest(i0);
    const b = imgs.current[i1]?.complete ? imgs.current[i1] : null;
    if (!a) return;
    const s = Math.max(c.width / meta.width, c.height / meta.height);
    const w = meta.width * s, h = meta.height * s;
    const x = (c.width - w) / 2, y = (c.height - h) / 2;
    ctx.globalAlpha = 1;
    ctx.drawImage(a, x, y, w, h);
    if (b && t > 0.01) {
      ctx.globalAlpha = t;
      ctx.drawImage(b, x, y, w, h);
      ctx.globalAlpha = 1;
    }
  }, [meta, nearest]);

  /* ---------- hotspot positions (follow canvas cover-fit) ---------- */
  const placeSpots = useCallback(() => {
    const c = canvas.current;
    if (!c || !meta || !target) return;
    const hs = seq.hotspots;
    const cam = target === "mobile" ? hs.mobileCamera : hs.desktopCamera;
    const box = cropBox(hs.sourceWidth, hs.sourceHeight, meta.width, meta.height, cam[0], cam[1], cam[2]);
    const cw = c.clientWidth, ch = c.clientHeight;
    const s = Math.max(cw / meta.width, ch / meta.height);
    const dx = (cw - meta.width * s) / 2, dy = (ch - meta.height * s) / 2;
    const out: Spot[] = [];
    for (const p of hs.points) {
      const u = (p.x * hs.sourceWidth - box.x) / box.w;
      const v = (p.y * hs.sourceHeight - box.y) / box.h;
      const left = dx + u * meta.width * s;
      const top = dy + v * meta.height * s;
      if (left > 24 && left < cw - 24 && top > 90 && top < ch - 40) out.push({ label: p.label, slug: p.slug, left, top });
    }
    setSpots(out);
  }, [meta, target]);

  /* ---------- size canvas ---------- */
  useEffect(() => {
    if (!meta) return;
    const resize = () => {
      const c = canvas.current;
      if (!c) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      draw();
      placeSpots();
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [meta, draw, placeSpots]);

  /* ---------- progressive frame loading: 1st → every 8th → every 2nd → rest ---------- */
  useEffect(() => {
    if (!meta || !target) return;
    if (reduced) {
      window.dispatchEvent(new Event("vms:hero-ready"));
      window.dispatchEvent(new Event("vms:scene-ready"));
      return;
    }
    let cancelled = false;
    imgs.current = new Array(meta.count).fill(null);
    const order: number[] = [0];
    for (const stride of [8, 2, 1]) for (let i = 0; i < meta.count; i += stride) if (!order.includes(i)) order.push(i);
    const firstPass = new Set(order.slice(0, Math.ceil(meta.count / 8) + 1));
    let firstPassLeft = firstPass.size;

    let cursor = 0;
    const loadNext = () => {
      if (cancelled || cursor >= order.length) return;
      const i = order[cursor++];
      const img = new window.Image();
      img.decoding = "async";
      img.onload = img.onerror = () => {
        if (cancelled) return;
        if (i === 0) { draw(); placeSpots(); window.dispatchEvent(new Event("vms:hero-ready")); }
        if (firstPass.has(i) && --firstPassLeft === 0) window.dispatchEvent(new Event("vms:scene-ready"));
        if (Math.abs(i - frame.current) < 2) draw();
        loadNext();
      };
      img.src = frameUrl(target, i);
      imgs.current[i] = img;
    };
    for (let k = 0; k < 6; k++) loadNext(); // 6 parallel requests
    return () => { cancelled = true; };
  }, [meta, target, reduced, draw, placeSpots]);

  /* ---------- scroll → frame ---------- */
  useEffect(() => {
    if (!meta || !section.current || reduced) return;
    const state = { f: 0 };
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.6,
      onUpdate: (self) => {
        const p = self.progress;
        gsap.to(state, {
          f: p * (meta.count - 1),
          duration: 0.25,
          ease: "power2.out",
          overwrite: true,
          onUpdate: () => { frame.current = state.f; draw(); },
        });
        if (bar.current) bar.current.style.transform = `scaleY(${p})`;
        if (heroRef.current) {
          const fade = Math.max(0, 1 - p / (ranges[0]?.[1] ?? 0.1));
          heroRef.current.style.opacity = String(fade);
          heroRef.current.style.pointerEvents = fade > 0.4 ? "auto" : "none";
        }
        const idx = ranges.findIndex(([a, b]) => p >= a && p <= b);
        if (idx >= 0) setActive((prev) => (prev === idx ? prev : idx));
      },
    });
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("vms:loaded", refresh);
    return () => { window.removeEventListener("vms:loaded", refresh); st.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta, reduced, draw]);

  const pick = (slug: string) => {
    const name = services.find((s) => s.slug === slug)?.name;
    if (name) window.dispatchEvent(new CustomEvent("vms:select-service", { detail: name }));
  };

  const chapterCopy = (id: string) => chapters.find((c) => c.id === id);
  const firstFrame = target ? frameUrl(target, 0) : null;

  /* ---------- hero overlay (frame 1) ---------- */
  const hero = (
    <div ref={heroRef} className="absolute inset-0 z-10">
      {spots.map((s) => (
        <Link
          key={s.slug}
          href="/#book"
          onClick={() => pick(s.slug)}
          className="group absolute hidden -translate-y-1/2 items-center md:flex"
          style={{ left: s.left, top: s.top }}
          aria-label={`Book ${s.label}`}
        >
          <span className="relative grid h-4 w-4 place-items-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-volt/50" />
            <span className="h-2.5 w-2.5 rounded-full border-2 border-white bg-ink group-hover:bg-volt" />
          </span>
          <span className="h-px w-8 bg-white/80 group-hover:bg-volt" />
          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-black shadow-lg transition group-hover:bg-volt">
            {s.label}
          </span>
        </Link>
      ))}

      {/* copy sits top-left (over the garage door / sky) so the truck stays clear, like the reference */}
      <div className="absolute inset-x-0 top-0 px-5 pt-24 md:max-w-[46vw] md:px-10 md:pt-[17vh] lg:px-14">
        <p className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-volt">
          <span className="h-px w-10 bg-volt" /> {business.hero.eyebrow}
        </p>
        <h1 className="font-display text-[16vw] uppercase leading-[0.84] drop-shadow-[0_4px_30px_rgba(0,0,0,0.7)] md:text-[7.4vw] xl:text-[7.5rem]">
          {business.hero.headline.map((line, i) => (
            <span key={line} className={`block ${i === 1 ? "text-volt" : ""}`}>{line}</span>
          ))}
        </h1>
        <p className="mt-5 max-w-md text-sm text-white/90 drop-shadow md:text-lg">{business.hero.sub}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/#book" className="btn-volt">{business.hero.primaryCta}</Link>
          <Link href="/#services" className="btn-ghost bg-black/30 backdrop-blur-sm">{business.hero.secondaryCta}</Link>
        </div>
      </div>
      <ul className="absolute bottom-20 left-5 flex flex-wrap gap-x-6 gap-y-2 text-[11px] uppercase tracking-[0.16em] text-white/80 md:bottom-8 md:left-10 lg:left-14">
        <li className="flex items-center gap-2"><Star size={14} className="fill-volt text-volt" /> {business.google.rating.toFixed(1)} Google · {business.google.reviewCount} reviews</li>
        {business.financing && <li className="flex items-center gap-2"><BadgeDollarSign size={14} className="text-volt" /> Financing available</li>}
        <li className="hidden items-center gap-2 sm:flex"><MapPin size={14} className="text-volt" /> {business.address.street}, Reno</li>
      </ul>
      {!reduced && (
        <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/60 md:flex" aria-hidden>
          <span className="flex h-9 w-5 justify-center rounded-full border border-white/40 pt-2"><span className="scroll-dot h-1.5 w-1 rounded-full bg-volt" /></span>
          Scroll
        </div>
      )}
    </div>
  );

  /* ---------- reduced motion: still hero + photo chapters ---------- */
  if (reduced) {
    return (
      <>
        <section id="top" className="relative h-[100svh] min-h-[620px] overflow-hidden">
          {firstFrame && <Image src={firstFrame} alt="Lifted Ram TRX outside VMS Tires & Suspension" fill priority sizes="100vw" className="object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/40" />
          {hero}
        </section>
        <StaticChapters />
      </>
    );
  }

  return (
    <section ref={section} id="top" aria-label="VMS builds" className="relative bg-ink" style={{ height: "700vh" }}>
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* first frame as a plain image so something shows before JS/canvas is ready */}
        {firstFrame && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={firstFrame} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
        )}
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" role="img" aria-label="Real VMS builds: lifted trucks, brake work, wheel and tire mounting, and alignment" />
        <div className="grain pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/70 via-transparent to-ink/80" />
        <div className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/75 via-ink/10 to-transparent transition-opacity duration-700 ${active === 0 ? "opacity-100" : "opacity-0"}`} />
        <div className={`pointer-events-none absolute inset-0 transition-opacity duration-700 md:bg-gradient-to-r md:from-ink/80 md:via-ink/20 md:to-transparent ${active === 0 ? "opacity-0" : "opacity-100"}`} />

        {hero}

        {/* chapter copy (skip intro — the hero covers it) */}
        <div className="absolute inset-x-0 bottom-24 z-10 px-5 md:bottom-auto md:left-0 md:right-auto md:top-1/2 md:w-[46%] md:-translate-y-1/2 md:px-12 lg:px-16">
          {meta?.chapters.map((c, i) => {
            const copy = chapterCopy(c.id);
            if (!copy || i === 0) return null;
            return (
              <div
                key={c.id}
                className={`transition-all duration-700 ease-out ${i === active ? "relative translate-y-0 opacity-100" : "pointer-events-none absolute inset-x-5 top-0 translate-y-6 opacity-0 md:inset-x-12"}`}
                aria-hidden={i !== active}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-volt">{copy.kicker}</p>
                <h2 className="font-display mt-3 text-5xl uppercase leading-[0.9] drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)] md:text-7xl">{copy.title}</h2>
                <p className="mt-4 max-w-md text-sm text-white/85 md:text-base">{copy.text}</p>
                {c.id === "book" && (
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link href="/#book" className="btn-volt">Book Your Service</Link>
                    <Link href="/#services" className="btn-ghost bg-black/30">See Services</Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* progress rail */}
        <div className={`absolute right-5 top-1/2 z-10 hidden -translate-y-1/2 items-stretch gap-4 transition-opacity md:flex lg:right-10 ${active === 0 ? "opacity-0" : "opacity-100"}`}>
          <ol className="flex flex-col justify-between py-1 text-right text-[10px] uppercase tracking-[0.2em]">
            {meta?.chapters.map((c, i) => (
              <li key={c.id} className={`transition-colors ${i === active ? "text-volt" : "text-white/35"}`}>
                {chapterCopy(c.id)?.kicker.split("—")[1]}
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

function StaticChapters() {
  return (
    <section aria-label="Inside a VMS build" className="bg-ink py-24">
      <div className="mx-auto max-w-[1400px] space-y-20 px-5 md:px-8">
        {chapters.slice(1).map((c, i) => (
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
