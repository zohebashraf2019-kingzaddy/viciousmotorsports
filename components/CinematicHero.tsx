"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BadgeDollarSign, MapPin, Star } from "lucide-react";
import { business } from "@/config/business";

/** Full-screen hero over VMS's own shop footage, with a headlight-flash reveal and slow push-in. */
export default function CinematicHero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onLoaded = () => setReady(true);
    window.addEventListener("vms:loaded", onLoaded);
    if (reduced) window.dispatchEvent(new Event("vms:hero-ready"));
    else setSrc(mobile ? "/videos/hero-mobile.mp4" : "/videos/hero.mp4");
    return () => window.removeEventListener("vms:loaded", onLoaded);
  }, []);

  // Pause the background video when it is off-screen.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  const signal = () => window.dispatchEvent(new Event("vms:hero-ready"));

  return (
    <section id="top" className="grain relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-ink">
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.18 }}
        animate={ready ? { scale: 1.02 } : {}}
        transition={{ duration: 6, ease: [0.16, 1, 0.3, 1] }}
      >
        {src ? (
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            src={src}
            poster="/images/gallery/storefront-corvette-f150.webp"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onCanPlay={signal}
            onError={signal}
            aria-hidden="true"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/images/gallery/storefront-corvette-f150.webp" alt="" className="h-full w-full object-cover" />
        )}
      </motion.div>

      {/* grade + vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/60" />
      <div className="vignette absolute inset-0" />

      {/* headlight flash on reveal */}
      <motion.div
        className="pointer-events-none absolute inset-0 flex items-center justify-center gap-[18vw] mix-blend-screen"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: [0, 1, 0.35, 0.9, 0] } : {}}
        transition={{ duration: 2.2, times: [0, 0.1, 0.25, 0.4, 1] }}
        aria-hidden
      >
        <span className="h-[38vh] w-[38vh] rounded-full bg-[radial-gradient(circle,rgba(255,250,220,0.9),rgba(255,208,0,0.2)_40%,transparent_70%)]" />
        <span className="h-[38vh] w-[38vh] rounded-full bg-[radial-gradient(circle,rgba(255,250,220,0.9),rgba(255,208,0,0.2)_40%,transparent_70%)]" />
      </motion.div>

      <div className="relative z-10 mx-auto flex h-full max-w-[1400px] flex-col justify-end px-5 pb-28 md:px-8 md:pb-24">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-volt"
        >
          <span className="h-px w-10 bg-volt" /> {business.hero.eyebrow}
        </motion.p>

        <h1 className="font-display text-[19vw] uppercase leading-[0.82] md:text-[11.5vw] xl:text-[10rem]">
          {business.hero.headline.map((line, i) => (
            <span key={line} className="block overflow-hidden">
              <motion.span
                className={`block ${i === 1 ? "text-volt" : ""}`}
                initial={{ y: "105%" }}
                animate={ready ? { y: 0 } : {}}
                transition={{ delay: 1.1 + i * 0.15, duration: 1, ease: [0.16, 1, 0.3, 1] }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ delay: 1.6, duration: 0.8 }}>
            <p className="max-w-xl text-base text-white/80 md:text-lg">{business.hero.sub}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/#book" className="btn-volt">{business.hero.primaryCta}</Link>
              <Link href="/#services" className="btn-ghost">{business.hero.secondaryCta}</Link>
            </div>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={ready ? { opacity: 1 } : {}}
            transition={{ delay: 2, duration: 0.8 }}
            className="flex flex-wrap gap-x-6 gap-y-2 text-xs uppercase tracking-[0.16em] text-white/70"
          >
            <li className="flex items-center gap-2"><Star size={14} className="fill-volt text-volt" /> {business.google.rating.toFixed(1)} Google · {business.google.reviewCount} reviews</li>
            {business.financing && <li className="flex items-center gap-2"><BadgeDollarSign size={14} className="text-volt" /> Financing available</li>}
            <li className="flex items-center gap-2"><MapPin size={14} className="text-volt" /> {business.address.street}, Reno</li>
          </motion.ul>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/50 md:flex" aria-hidden>
        <span className="flex h-9 w-5 justify-center rounded-full border border-white/40 pt-2">
          <span className="scroll-dot h-1.5 w-1 rounded-full bg-volt" />
        </span>
        Scroll
      </div>
    </section>
  );
}
