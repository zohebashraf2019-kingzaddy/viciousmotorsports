import BookingForm from "@/components/BookingForm";
import SectionHeading from "@/components/ui/SectionHeading";

export default function BookingSection({ defaultService }: { defaultService?: string }) {
  return (
    <section id="book" className="grain relative overflow-hidden py-24 md:py-32">
      <video
        className="absolute inset-0 h-full w-full object-cover opacity-35"
        src="/videos/booking.mp4"
        poster="/images/booking.webp"
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        aria-hidden
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/80 to-ink" />
      <div className="relative mx-auto max-w-[1200px] px-5 md:px-8">
        <SectionHeading kicker="Book appointment" title="Get it on the schedule" sub="Send a request and we'll confirm a time that works. Prefer to talk it through? Call us." />
        <div className="mt-12">
          <BookingForm defaultService={defaultService} />
        </div>
      </div>
    </section>
  );
}
