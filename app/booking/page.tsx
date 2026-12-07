import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import BookingForm from "@/components/BookingForm";

export const metadata: Metadata = {
  title: "Book an Appointment",
  description: "Request a tire, wheel, lift kit, lowering, alignment, brake or TPMS appointment at VMS Tires & Suspension in Reno, NV.",
  alternates: { canonical: "/booking" },
};

export default function BookingPage() {
  return (
    <>
      <PageHero kicker="Book appointment" title="Get it on the schedule" image="/images/gallery/durango-alignment-rack.webp" />
      <section className="mx-auto max-w-[1200px] px-5 py-16 md:px-8">
        <BookingForm />
      </section>
    </>
  );
}
