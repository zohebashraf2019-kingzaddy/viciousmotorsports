import { ExternalLink, Quote, Star } from "lucide-react";
import { business } from "@/config/business";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

/**
 * Shows the Google rating summary plus any owner-approved review quotes from config/business.ts.
 * No reviews are invented. To pull live reviews later, swap in the Google Places API (see README).
 */
export default function GoogleReviews() {
  const { rating, reviewCount, mapsUrl, writeReviewUrl } = business.google;
  return (
    <section id="reviews" className="relative border-y border-white/5 bg-coal py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <SectionHeading kicker="Reviews" title="Rated by Reno drivers" />
          <Reveal className="flex items-center gap-6">
            <div>
              <p className="font-display text-7xl leading-none text-volt">{rating.toFixed(1)}</p>
              <div className="mt-2 flex gap-1" aria-label={`${rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={18} className={i < Math.round(rating) ? "fill-volt text-volt" : "text-white/20"} />
                ))}
              </div>
            </div>
            <div className="text-sm text-white/70">
              <p className="font-semibold text-white">{reviewCount} Google reviews</p>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 hover:text-volt">
                Read them on Google <ExternalLink size={13} />
              </a>
            </div>
          </Reveal>
        </div>

        {business.reviews.length > 0 && (
          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {business.reviews.map((r, i) => (
              <Reveal key={i} delay={i * 0.06} className="flex flex-col border border-white/10 bg-ink p-7">
                <Quote className="text-volt" size={26} />
                <p className="mt-4 flex-1 text-white/80">{r.text}</p>
                <div className="mt-6 flex items-center justify-between text-sm">
                  <span className="font-semibold">{r.name}</span>
                  <span className="text-mute">{r.source}</span>
                </div>
              </Reveal>
            ))}
          </div>
        )}

        <Reveal className="mt-14 flex flex-col items-start justify-between gap-6 border border-volt/30 bg-ink p-8 md:flex-row md:items-center">
          <div>
            <h3 className="font-display text-3xl uppercase">Had work done with us?</h3>
            <p className="mt-1 text-white/65">A quick Google review helps other Reno drivers find a shop they can trust.</p>
          </div>
          <a href={writeReviewUrl} target="_blank" rel="noopener noreferrer" className="btn-volt">Leave a Google review</a>
        </Reveal>
      </div>
    </section>
  );
}
