"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Instagram, X } from "lucide-react";
import { gallery } from "@/config/gallery";
import { business } from "@/config/business";
import SectionHeading from "@/components/ui/SectionHeading";

const FEATURED = 5;

export default function Gallery() {
  const [open, setOpen] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % gallery.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + gallery.length) % gallery.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <section id="gallery" className="bg-ink py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading kicker="Recent builds" title="Out of our bay" />
          <a href={business.social.instagram} target="_blank" rel="noopener noreferrer" className="btn-ghost">
            <Instagram size={16} /> {business.social.instagramHandle}
          </a>
        </div>

        {/* featured: 1 large + 4 small, all the same clean grid */}
        <div className="mt-12 grid grid-cols-2 gap-3 md:h-[620px] md:grid-cols-4 md:grid-rows-2">
          {gallery.slice(0, FEATURED).map((g, i) => (
            <Tile key={g.src} i={i} onOpen={setOpen} className={i === 0 ? "col-span-2 aspect-[4/3] md:row-span-2 md:aspect-auto" : "aspect-square md:aspect-auto"} />
          ))}
        </div>

        {/* the rest: hidden until asked for */}
        <AnimatePresence initial={false}>
          {showAll && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
                {gallery.slice(FEATURED).map((g, k) => (
                  <Tile key={g.src} i={k + FEATURED} onOpen={setOpen} className="aspect-square" />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {gallery.length > FEATURED && (
          <div className="mt-8 flex justify-center">
            <button onClick={() => setShowAll((v) => !v)} className="btn-ghost" aria-expanded={showAll}>
              {showAll ? <>Show less <ChevronUp size={16} /></> : <>View more photos (+{gallery.length - FEATURED}) <ChevronDown size={16} /></>}
            </button>
          </div>
        )}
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
            aria-label={gallery[open].alt}
          >
            <div className="relative h-[82vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
              <Image src={gallery[open].src} alt={gallery[open].alt} fill sizes="100vw" className="object-contain" />
            </div>
            <p className="absolute bottom-6 left-0 right-0 text-center text-sm text-white/70">{gallery[open].alt}</p>
            <button className="absolute right-4 top-4 grid h-11 w-11 place-items-center border border-white/20" onClick={() => setOpen(null)} aria-label="Close"><X /></button>
            <button className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center border border-white/20 bg-black/50" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + gallery.length) % gallery.length); }} aria-label="Previous"><ChevronLeft /></button>
            <button className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center border border-white/20 bg-black/50" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % gallery.length); }} aria-label="Next"><ChevronRight /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function Tile({ i, className, onOpen }: { i: number; className: string; onOpen: (i: number) => void }) {
  const g = gallery[i];
  return (
    <button onClick={() => onOpen(i)} className={`group relative overflow-hidden bg-coal ${className}`} aria-label={`Open photo: ${g.alt}`}>
      <Image src={g.src} alt={g.alt} fill sizes={i === 0 ? "(max-width:768px) 100vw, 50vw" : "(max-width:768px) 50vw, 25vw"} className="object-cover transition duration-700 group-hover:scale-105" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
      <span className="absolute bottom-3 left-3 right-3 translate-y-2 text-left text-xs text-white opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">{g.alt}</span>
    </button>
  );
}
