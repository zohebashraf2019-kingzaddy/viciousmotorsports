import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Check, Phone } from "lucide-react";
import { getService, services } from "@/config/services";
import { business, siteUrl } from "@/config/business";
import PageHero from "@/components/ui/PageHero";
import BookingSection from "@/components/sections/BookingSection";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  return {
    title: `${s.name} in Reno, NV`,
    description: `${s.pitch} ${business.name}, ${business.address.street}, Reno. Call ${business.phone}.`,
    keywords: s.keywords,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: { title: `${s.name} in Reno, NV | ${business.name}`, images: [{ url: s.poster }] },
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();

  const ld = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    serviceType: s.name,
    description: s.pitch,
    areaServed: { "@type": "City", name: "Reno, NV" },
    provider: { "@id": `${siteUrl}/#business` },
    url: `${siteUrl}/services/${s.slug}`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHero kicker="Services" title={`${s.name} in Reno`} sub={s.pitch} image={s.poster} />
      <section className="mx-auto grid max-w-[1400px] gap-12 px-5 py-20 md:px-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 className="font-display text-4xl uppercase">What&apos;s included</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {s.bullets.map((b) => (
              <li key={b} className="flex gap-3 border border-white/10 bg-coal p-4"><Check className="mt-0.5 shrink-0 text-volt" size={18} /> {b}</li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#book" className="btn-volt">Book {s.short}</Link>
            <a href={business.phoneHref} className="btn-ghost"><Phone size={15} /> {business.phone}</a>
          </div>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden border border-white/10">
          {s.video ? (
            <video src={s.video} poster={s.poster} className="h-full w-full object-cover" autoPlay muted loop playsInline aria-label={s.alt} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.poster} alt={s.alt} className="h-full w-full object-cover" />
          )}
        </div>
      </section>
      <section className="mx-auto max-w-[1400px] px-5 pb-10 md:px-8">
        <p className="text-xs uppercase tracking-[0.25em] text-mute">Other services</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {services.filter((o) => o.slug !== s.slug).map((o) => (
            <Link key={o.slug} href={`/services/${o.slug}`} className="border border-white/15 px-4 py-2 text-sm hover:border-volt hover:text-volt">{o.name}</Link>
          ))}
        </div>
      </section>
      <BookingSection defaultService={s.name} />
    </>
  );
}
