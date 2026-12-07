import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import Contact from "@/components/sections/Contact";
import FAQ from "@/components/sections/FAQ";
import { business, fullAddress } from "@/config/business";

export const metadata: Metadata = {
  title: "Contact & Directions",
  description: `Visit ${business.name} at ${fullAddress}. Call ${business.phone}.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero kicker="Contact" title="465 Tacchino St, Reno" sub={business.address.area} image="/images/gallery/storefront-corvette-f150.webp" />
      <Contact />
      <FAQ />
    </>
  );
}
