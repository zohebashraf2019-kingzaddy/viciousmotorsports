"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Facebook, Instagram, Play, Volume2, X } from "lucide-react";
import { reels } from "@/config/reels";
import { business } from "@/config/business";
import SectionHeading from "@/components/ui/SectionHeading";

/**
 * "Watch the work" — VMS's own videos with sound. Cards are just posters (nothing plays
 * while you scroll); tapping one opens a player that starts with audio on.
 */
export default function VideoReels() {
  const [open, setOpen] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const rest = reels.slice(1);

  useEffect(() => {
    if (open === null) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % reels.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + reels.length) % reels.length));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Start with sound — allowed because the user just tapped. Fall back to muted if the browser refuses.
  useEffect(() => {
    const v = videoRef.current;
    if (open === null || !v) return;
    v.muted = false;
    v.volume = 1;
    v.play().catch(() => {
      v.muted = true;
      v.play().catch(() => {});
    });
  }, [open]);

  return (
    <section id="videos" className="bg-ink py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading kicker="Watch the work" title="Straight from the bay" sub="Real installs and builds from the VMS shop. Sound on." />
          <div className="flex flex-wrap gap-3">
            <a href={business.social.instagram} target="_blank" rel="noopener noreferrer" className="btn-ghost"><Instagram size={16} /> Instagram</a>
            <a href={business.social.facebook} target="_blank" rel="noopener noreferrer" className="btn-ghost"><Facebook size={16} /> Facebook</a>
          </div>
        </div>

        <div className="mt-12">
          <Card i={0} big onPlay={setOpen} />
        </div>
        {/* vertical reels: swipe row on phones, grid on desktop */}
        <div className="-mx-5 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
          {rest.map((r, k) => (
            <div key={r.src} className="w-[62vw] shrink-0 snap-start sm:w-[40vw] md:w-auto">
              <Card i={k + 1} onPlay={setOpen} />
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-mute">
          More builds every week on Instagram{" "}
          <a href={business.social.instagram} target="_blank" rel="noopener noreferrer" className="text-volt hover:underline">{business.social.instagramHandle}</a>
        </p>
      </div>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/95 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
            role="dialog"
            aria-modal="true"
            aria-label={reels[open].title}
          >
            <div className="flex max-h-full w-full flex-col items-center" onClick={(e) => e.stopPropagation()}>
              <video
                ref={videoRef}
                key={reels[open].src}
                src={reels[open].src}
                poster={reels[open].poster}
                controls
                playsInline
                preload="auto"
                onEnded={() => setOpen((i) => (i === null ? i : (i + 1) % reels.length))}
                className={`max-h-[82vh] bg-black ${reels[open].vertical ? "aspect-[9/16] h-[82vh] max-w-full" : "aspect-video w-full max-w-5xl"}`}
              />
              <p className="mt-4 text-center text-sm text-white/80">
                <span className="mr-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-volt">{reels[open].tag}</span>
                {reels[open].title}
              </p>
            </div>
            <button className="absolute right-4 top-4 grid h-11 w-11 place-items-center border border-white/20 bg-black/50" onClick={() => setOpen(null)} aria-label="Close video"><X /></button>
            <button className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center border border-white/20 bg-black/50" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + reels.length) % reels.length); }} aria-label="Previous video"><ChevronLeft /></button>
            <button className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center border border-white/20 bg-black/50" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % reels.length); }} aria-label="Next video"><ChevronRight /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function Card({ i, big, onPlay }: { i: number; big?: boolean; onPlay: (i: number) => void }) {
  const r = reels[i];
  return (
    <motion.button
      onClick={() => onPlay(i)}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: big ? 0 : (i % 5) * 0.06 }}
      className={`group relative w-full overflow-hidden bg-coal text-left ${big ? "aspect-video" : "aspect-[9/16]"}`}
      aria-label={`Play video: ${r.title}`}
    >
      <Image src={r.poster} alt="" fill sizes={big ? "(max-width:1024px) 100vw, 60vw" : "(max-width:768px) 60vw, 20vw"} className="object-cover transition duration-700 group-hover:scale-105" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />
      <span className={`absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-volt text-black shadow-[0_0_40px_rgba(255,208,0,0.45)] transition group-hover:scale-110 ${big ? "h-20 w-20" : "h-14 w-14"}`}>
        <Play className="ml-1 fill-black" size={big ? 30 : 22} />
      </span>
      <span className="absolute right-3 top-3 flex items-center gap-1 bg-black/60 px-2 py-1 text-[11px] font-semibold tabular-nums">
        <Volume2 size={12} className="text-volt" /> {r.duration}
      </span>
      <span className="absolute inset-x-0 bottom-0 p-4">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.25em] text-volt">{r.tag}</span>
        <span className={`mt-1 block font-semibold leading-tight ${big ? "text-2xl md:text-3xl" : "text-sm"}`}>{r.title}</span>
      </span>
    </motion.button>
  );
}
