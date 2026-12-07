"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Phone, X } from "lucide-react";
import { business, navLinks } from "@/config/business";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? "border-b border-white/5 bg-ink/80 backdrop-blur-md" : "bg-gradient-to-b from-black/70 to-transparent"
      }`}
    >
      <nav className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between px-5 md:px-8" aria-label="Main">
        <Link href="/#top" className="flex items-center gap-3" aria-label={`${business.name} home`}>
          <Image src="/branding/logo.webp" alt="" width={44} height={44} priority className="h-11 w-11" />
          <span className="leading-none">
            <span className="font-display block text-xl tracking-wide">VMS</span>
            <span className="block text-[10px] uppercase tracking-[0.22em] text-mute">Tires &amp; Suspension</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-8 lg:flex">
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="text-[13px] font-medium uppercase tracking-[0.14em] text-white/80 transition hover:text-volt">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <a href={business.phoneHref} className="hidden items-center gap-2 text-sm text-white/80 hover:text-volt md:flex">
            <Phone size={15} /> {business.phone}
          </a>
          <Link href="/#book" className="btn-volt hidden !py-3 sm:inline-flex">
            Book Appointment
          </Link>
          <button
            onClick={() => setOpen(true)}
            className="grid h-11 w-11 place-items-center border border-white/15 lg:hidden"
            aria-label="Open menu"
            aria-expanded={open}
          >
            <Menu size={20} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex flex-col bg-ink/97 px-6 pb-10 pt-5 backdrop-blur-xl lg:hidden"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between">
              <Image src="/branding/logo.webp" alt={business.name} width={48} height={48} />
              <button onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center border border-white/15" aria-label="Close menu">
                <X size={20} />
              </button>
            </div>
            <ul className="mt-12 space-y-2">
              {[...navLinks, { label: "Book Appointment", href: "/#book" }].map((l, i) => (
                <motion.li key={l.href} initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.05 * i }}>
                  <Link href={l.href} onClick={() => setOpen(false)} className="font-display block py-2 text-5xl uppercase hover:text-volt">
                    {l.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="mt-auto space-y-2 text-sm text-mute">
              <a href={business.phoneHref} className="block text-lg text-white">{business.phone}</a>
              <p>{business.address.street}, {business.address.city}, {business.address.region}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
