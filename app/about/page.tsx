import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import About from "@/components/sections/About";
import GoogleReviews from "@/components/GoogleReviews";
import Gallery from "@/components/sections/Gallery";
import { business } from "@/config/business";

export const metadata: Metadata = {
  title: "About Us — Family-Owned Tire & Suspension Shop",
  description: `${business.name} (${business.altName}) is a family-owned wheel, tire and suspension shop in Northeast Reno, NV.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero kicker="About us" title="Family owned. Built vicious." sub={`Locally owned and operated at ${business.address.street} in ${business.address.area}.`} image="/images/gallery/ram-trx-lifted.webp" />
      <About />
      <GoogleReviews />
      <Gallery />
    </>
  );
}
