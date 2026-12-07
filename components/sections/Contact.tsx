import { Clock, Facebook, Instagram, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { business, fullAddress, hasPublishedHours } from "@/config/business";
import SectionHeading from "@/components/ui/SectionHeading";
import ContactForm from "./ContactForm";

const to12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
};

export default function Contact() {
  return (
    <section id="contact" className="bg-ink py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading kicker="Contact" title="Pull up to the shop" />

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div className="space-y-px bg-white/10">
            <a href={business.google.directionsUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-4 bg-ink p-6 hover:bg-coal">
              <MapPin className="mt-1 text-volt" size={20} />
              <span>
                <span className="block text-xs uppercase tracking-[0.2em] text-mute">Address</span>
                <span className="text-lg">{fullAddress}</span>
                <span className="block text-sm text-mute">{business.address.area}</span>
              </span>
            </a>
            <a href={business.phoneHref} className="flex items-start gap-4 bg-ink p-6 hover:bg-coal">
              <Phone className="mt-1 text-volt" size={20} />
              <span>
                <span className="block text-xs uppercase tracking-[0.2em] text-mute">Phone</span>
                <span className="text-lg">{business.phone}</span>
              </span>
            </a>
            <a href={`mailto:${business.email}`} className="flex items-start gap-4 bg-ink p-6 hover:bg-coal">
              <Mail className="mt-1 text-volt" size={20} />
              <span>
                <span className="block text-xs uppercase tracking-[0.2em] text-mute">Email</span>
                <span className="text-lg">{business.email}</span>
              </span>
            </a>
            <div className="flex items-start gap-4 bg-ink p-6">
              <Clock className="mt-1 text-volt" size={20} />
              <div className="flex-1">
                <span className="block text-xs uppercase tracking-[0.2em] text-mute">Hours</span>
                {hasPublishedHours ? (
                  <dl className="mt-2 grid grid-cols-2 gap-y-1 text-sm">
                    {business.hours.map((h) => (
                      <div key={h.day} className="contents">
                        <dt className="text-white/70">{h.day}</dt>
                        <dd>{h.open && h.close ? `${to12(h.open)} – ${to12(h.close)}` : "Closed"}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="text-lg">Call for current hours</p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-3 bg-ink p-6">
              <a href={business.google.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn-volt"><Navigation size={15} /> Get directions</a>
              <a href={business.social.instagram} target="_blank" rel="noopener noreferrer" className="btn-ghost" aria-label="Instagram"><Instagram size={16} /></a>
              <a href={business.social.facebook} target="_blank" rel="noopener noreferrer" className="btn-ghost" aria-label="Facebook"><Facebook size={16} /></a>
            </div>
          </div>

          <div className="grid gap-8">
            <div className="relative aspect-[16/10] overflow-hidden border border-white/10">
              <iframe
                title={`Map to ${business.name}`}
                src={business.google.embedSrc}
                className="absolute inset-0 h-full w-full grayscale invert-[0.92] hue-rotate-180"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
