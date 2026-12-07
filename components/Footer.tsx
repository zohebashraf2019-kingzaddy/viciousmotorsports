import Image from "next/image";
import Link from "next/link";
import { Facebook, Instagram } from "lucide-react";
import { business, fullAddress, navLinks } from "@/config/business";
import { services } from "@/config/services";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-ink pb-24 pt-16 md:pb-10">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 md:grid-cols-2 md:px-8 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-4">
            <Image src="/branding/logo.webp" alt={business.name} width={72} height={72} />
            <div>
              <p className="font-display text-2xl">{business.name}</p>
              <p className="text-xs uppercase tracking-[0.2em] text-mute">aka {business.altName}</p>
            </div>
          </div>
          <p className="mt-5 max-w-sm text-sm text-white/60">{business.description}</p>
          <div className="mt-5 flex gap-3">
            <a href={business.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-10 w-10 place-items-center border border-white/15 hover:border-volt hover:text-volt"><Instagram size={17} /></a>
            <a href={business.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid h-10 w-10 place-items-center border border-white/15 hover:border-volt hover:text-volt"><Facebook size={17} /></a>
          </div>
        </div>

        <nav aria-label="Footer">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-volt">Explore</p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            {navLinks.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-white">{l.label}</Link></li>)}
            <li><Link href="/#book" className="hover:text-white">Book Appointment</Link></li>
            <li><Link href="/#gallery" className="hover:text-white">Gallery</Link></li>
            <li><Link href="/#faq" className="hover:text-white">FAQ</Link></li>
          </ul>
        </nav>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-volt">Services</p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            {services.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`} className="hover:text-white">{s.name}</Link></li>)}
          </ul>
        </div>

        <div className="text-sm text-white/70">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-volt">Visit</p>
          <address className="mt-4 not-italic">{fullAddress}</address>
          <a href={business.phoneHref} className="mt-2 block hover:text-white">{business.phone}</a>
          <a href={`mailto:${business.email}`} className="block hover:text-white">{business.email}</a>
          {business.financing && <p className="mt-4 inline-block border border-volt/40 px-3 py-1 text-xs uppercase tracking-widest text-volt">Financing available</p>}
        </div>
      </div>

      <div className="mx-auto mt-14 flex max-w-[1400px] flex-col gap-4 border-t border-white/10 px-5 pt-6 text-xs text-mute md:flex-row md:items-center md:justify-between md:px-8">
        <p>© {new Date().getFullYear()} {business.name}. All rights reserved.</p>
        <div className="flex gap-5">
          <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-white">Terms</Link>
        </div>
        <a href={business.credit.url} target="_blank" rel="noopener" className="hover:text-volt">{business.credit.label}</a>
      </div>
    </footer>
  );
}
