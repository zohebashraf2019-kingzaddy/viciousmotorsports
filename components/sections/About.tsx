import Image from "next/image";
import Link from "next/link";
import { BadgeDollarSign, Gauge, Users, Wrench } from "lucide-react";
import { business } from "@/config/business";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

// Only verified advantages — each comes from VMS's sign, profiles or listings. Edit with the owner.
const reasons = [
  { icon: Users, title: "Family owned & operated", text: "Locally owned in Northeast Reno. You deal with the people who do the work." },
  { icon: Wrench, title: "Custom fitment specialists", text: `Wheels, tires and suspension are the whole focus — with brands like ${business.brandsCarried.slice(0, 3).join(", ")} and more.` },
  { icon: Gauge, title: "Lifted, lowered or stock", text: "Alignments that account for aftermarket suspension, not just factory specs." },
  { icon: BadgeDollarSign, title: "Financing available", text: "Spread the cost of your wheel, tire or suspension package. Ask us about options." },
];

export default function About() {
  return (
    <section id="about" className="relative bg-ink py-24 md:py-32">
      <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-5 md:px-8 lg:grid-cols-2">
        <Reveal className="relative">
          <div className="relative aspect-[4/5] overflow-hidden">
            <Image src="/images/gallery/bmw-m3-storefront.webp" alt="VMS Tires & Suspension storefront at 465 Tacchino St, Reno" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-8 -right-2 hidden w-56 border border-white/10 bg-coal p-5 md:block lg:-right-8">
            <p className="font-display text-5xl text-volt">{business.google.rating.toFixed(1)}</p>
            <p className="text-xs uppercase tracking-[0.2em] text-mute">Google rating · {business.google.reviewCount} reviews</p>
          </div>
        </Reveal>

        <div>
          <SectionHeading kicker="About us" title="Reno's wheel, tire & suspension shop" />
          <Reveal delay={0.1}>
            <p className="mt-6 text-white/75 md:text-lg">
              {business.name} — known on social as <span className="text-white">{business.altName}</span> — is a locally owned custom wheel,
              tire and suspension shop in {business.address.area}. From a fresh set of tires on the daily to a full lift, wheel and tire package
              on the truck, or a drop and alignment on the weekend car, we build it like it&apos;s our own.
            </p>
            <p className="mt-4 text-white/60">
              We also install select bolt-ons like exhaust systems, tuners and bed covers while your vehicle is already in the bay.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-px bg-white/10 sm:grid-cols-2">
            {reasons.map((r, i) => (
              <Reveal key={r.title} delay={0.05 * i} className="bg-ink p-6">
                <r.icon className="text-volt" size={26} />
                <h3 className="mt-4 text-lg font-bold uppercase tracking-wide">{r.title}</h3>
                <p className="mt-2 text-sm text-white/65">{r.text}</p>
              </Reveal>
            ))}
          </div>
          <Link href="/about" className="btn-ghost mt-8">More about VMS</Link>
        </div>
      </div>
    </section>
  );
}
