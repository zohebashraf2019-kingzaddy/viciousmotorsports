import Loader from "@/components/Loader";
import SequenceScroll from "@/components/SequenceScroll";
import ServiceSelector from "@/components/ServiceSelector";
import FinancingBand from "@/components/sections/FinancingBand";
import BookingSection from "@/components/sections/BookingSection";
import About from "@/components/sections/About";
import GoogleReviews from "@/components/GoogleReviews";
import Gallery from "@/components/sections/Gallery";
import FAQ from "@/components/sections/FAQ";
import Contact from "@/components/sections/Contact";
import { faqs } from "@/config/faqs";

export default function Home() {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <Loader />
      <SequenceScroll />
      <ServiceSelector />
      <FinancingBand />
      <BookingSection />
      <About />
      <GoogleReviews />
      <Gallery />
      <FAQ />
      <Contact />
    </>
  );
}
