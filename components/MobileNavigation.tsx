"use client";

import Link from "next/link";
import { CalendarCheck, Phone } from "lucide-react";
import { business } from "@/config/business";

/** Persistent call + book bar on phones. */
export default function MobileNavigation() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-white/10 bg-ink/90 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <a href={business.phoneHref} className="flex items-center justify-center gap-2 py-4 text-sm font-semibold uppercase tracking-wider">
        <Phone size={17} className="text-volt" /> Call
      </a>
      <Link href="/#book" className="flex items-center justify-center gap-2 bg-volt py-4 text-sm font-bold uppercase tracking-wider text-black">
        <CalendarCheck size={17} /> Book
      </Link>
    </div>
  );
}
