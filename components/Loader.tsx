"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

/**
 * Real progress loader: counts the hero video becoming playable, web fonts, and the 3D chunk.
 * Never blocks for more than ~5s — the page and booking form work without any of these.
 */
export default function Loader() {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const steps = { fonts: false, hero: false, scene: false };
    const update = () => {
      const n = Object.values(steps).filter(Boolean).length;
      setProgress(Math.round((n / 3) * 100));
      if (n === 3) setTimeout(() => setDone(true), 350);
    };
    document.fonts?.ready.then(() => { steps.fonts = true; update(); });
    const onHero = () => { steps.hero = true; update(); };
    const onScene = () => { steps.scene = true; update(); };
    window.addEventListener("vms:hero-ready", onHero);
    window.addEventListener("vms:scene-ready", onScene);
    const failsafe = setTimeout(() => setDone(true), 5000);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("vms:hero-ready", onHero);
      window.removeEventListener("vms:scene-ready", onScene);
      clearTimeout(failsafe);
    };
  }, []);

  useEffect(() => {
    if (done) {
      document.documentElement.style.overflow = "";
      window.dispatchEvent(new Event("vms:loaded"));
    }
  }, [done]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-ink"
          exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
          aria-live="polite"
        >
          <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6 }}>
            <Image src="/branding/logo.webp" alt="VMS Tires & Suspension" width={150} height={150} priority />
          </motion.div>
          <div className="mt-8 h-[2px] w-56 overflow-hidden bg-white/10">
            <motion.div className="h-full bg-volt" animate={{ width: `${progress}%` }} transition={{ ease: "easeOut" }} />
          </div>
          <p className="mt-3 font-mono text-xs tracking-[0.3em] text-mute">WARMING UP · {progress}%</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
