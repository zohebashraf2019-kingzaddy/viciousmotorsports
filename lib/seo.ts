import { business, siteUrl } from "@/config/business";
import { services } from "@/config/services";

const dayCode: Record<string, string> = {
  Monday: "Mo", Tuesday: "Tu", Wednesday: "We", Thursday: "Th", Friday: "Fr", Saturday: "Sa", Sunday: "Su",
};

export function localBusinessJsonLd() {
  const hours = business.hours
    .filter((h) => h.open && h.close)
    .map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${h.day}`,
      opens: h.open,
      closes: h.close,
    }));

  return {
    "@context": "https://schema.org",
    "@type": ["AutoRepair", "TireShop"],
    "@id": `${siteUrl}/#business`,
    name: business.name,
    alternateName: business.altName,
    description: business.description,
    url: siteUrl,
    telephone: business.phone,
    email: business.email,
    image: `${siteUrl}/branding/og-image.jpg`,
    logo: `${siteUrl}/branding/logo.png`,
    priceRange: "$$",
    paymentAccepted: business.financing ? "Financing available" : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address.street,
      addressLocality: business.address.city,
      addressRegion: business.address.region,
      postalCode: business.address.postalCode,
      addressCountry: business.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: business.geo.lat, longitude: business.geo.lng },
    areaServed: ["Reno, NV", "Sparks, NV"],
    hasMap: business.google.mapsUrl,
    sameAs: [business.social.instagram, business.social.facebook],
    ...(hours.length ? { openingHoursSpecification: hours } : {}),
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: business.google.rating,
      reviewCount: business.google.reviewCount,
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.name, url: `${siteUrl}/services/${s.slug}` },
      })),
    },
  };
}

export { dayCode };
