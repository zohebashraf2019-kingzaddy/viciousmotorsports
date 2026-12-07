import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { services } from "@/config/services";
import PageHero from "@/components/ui/PageHero";
import FinancingBand from "@/components/sections/FinancingBand";

export const metadata: Metadata = {
  title: "Services — Wheels, Tires, Lift Kits, Lowering & Alignments",
  description: "Custom wheels, tires, lift kits, lowering springs, coilovers, alignments, brakes, TPMS and bolt-on upgrades in Reno, NV.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero kicker="Services" title="Everything between the road and the fender" image="/images/gallery/silverado-storefront.webp" />
      <section className="mx-auto grid max-w-[1400px] gap-px bg-white/10 px-0 py-0 md:grid-cols-2 lg:grid-cols-4">
        {services.map((s) => (
          <Link key={s.slug} href={`/services/${s.slug}`} className="group relative block aspect-[3/4] overflow-hidden bg-ink">
            <Image src={s.poster} alt={s.alt} fill sizes="(max-width:768px) 100vw, 25vw" className="object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-90" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
            <div className="absolute bottom-0 p-6">
              <h2 className="font-display text-4xl uppercase group-hover:text-volt">{s.name}</h2>
              <p className="mt-2 text-sm text-white/70">{s.pitch}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-volt">Details <ArrowRight size={14} /></span>
            </div>
          </Link>
        ))}
      </section>
      <FinancingBand />
    </>
  );
}
