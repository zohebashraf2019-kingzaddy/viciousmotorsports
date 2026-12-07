/**
 * Central business configuration.
 * Everything a client might ask to change lives here — no copy is hard-coded in components.
 * Items marked `// CONFIRM` still need the owner's sign-off before launch.
 */

export type DayHours = { day: string; open: string | null; close: string | null };

export const business = {
  name: "VMS Tires & Suspension",
  shortName: "VMS",
  altName: "Vicious Motorsports",
  tagline: "Tires · Wheels · Suspension",
  description:
    "Locally owned custom wheel, tire and suspension shop in Northeast Reno. Custom fitments, lift and lowering kits, alignments, brakes, TPMS and bolt-on upgrades — with financing available.",

  phone: "(775) 221-7174",
  phoneHref: "tel:+17752217174",
  smsHref: "sms:+17752217174",
  email: "Vmstires@gmail.com",

  address: {
    street: "465 Tacchino St",
    city: "Reno",
    region: "NV",
    postalCode: "89512",
    country: "US",
    area: "Northeast Reno, near Wells Avenue",
  },
  geo: { lat: 39.5216, lng: -119.7966 }, // CONFIRM: approximate — verify from Google Business Profile

  // Hours were not provided. Set open/close (24h "HH:MM") per day, or null for closed.
  // While every day is null, the site shows "Call for current hours" instead of a schedule.
  hours: [
    { day: "Monday", open: null, close: null },
    { day: "Tuesday", open: null, close: null },
    { day: "Wednesday", open: null, close: null },
    { day: "Thursday", open: null, close: null },
    { day: "Friday", open: null, close: null },
    { day: "Saturday", open: null, close: null },
    { day: "Sunday", open: null, close: null },
  ] as DayHours[], // CONFIRM

  financing: true,
  familyOwned: true, // shown on the storefront sign: "Family Owned and Operated"

  brandsCarried: ["WELD Racing", "KMC", "Toyo", "Mickey Thompson", "Falken"],

  google: {
    rating: 5.0, // CONFIRM before each update — from Google Business Profile
    reviewCount: 51,
    mapsUrl: "https://maps.google.com/?cid=7434131166229546658",
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=465+Tacchino+St,+Reno,+NV+89512",
    // Replace with https://search.google.com/local/writereview?placeid=YOUR_PLACE_ID once the Place ID is known
    writeReviewUrl: "https://maps.google.com/?cid=7434131166229546658",
    embedSrc:
      "https://www.google.com/maps?q=465+Tacchino+St,+Reno,+NV+89512&output=embed",
  },

  social: {
    instagram: "https://www.instagram.com/_viciousmotorsports/",
    instagramHandle: "@_viciousmotorsports",
    facebook: "https://www.facebook.com/p/VMS-Tires-Suspension-61571972747554/",
  },

  hero: {
    eyebrow: "Reno, NV · Custom fitment specialists",
    headline: ["BUILT", "VICIOUS."],
    sub: "Wheels, tires, lifts, drops and alignments done right. Get your build dialed in — and back on the road with confidence.",
    primaryCta: "Book Your Service",
    secondaryCta: "Explore Services",
  },

  // Owner-provided review quotes only. Leave empty to show the Google summary card alone.
  reviews: [] as { name: string; text: string; rating: number; source: "Google" | "Facebook" }[],

  credit: { label: "Designed & Developed by Nexora Digital LLC", url: "https://www.nexoradigital.live" },
};

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://viciousmotorsports.vercel.app").replace(/\/$/, "");

export const fullAddress = `${business.address.street}, ${business.address.city}, ${business.address.region} ${business.address.postalCode}`;

export const hasPublishedHours = business.hours.some((h) => h.open && h.close);

export const navLinks = [
  { label: "Home", href: "/#top" },
  { label: "Services", href: "/#services" },
  { label: "About Us", href: "/#about" },
  { label: "Videos", href: "/#videos" },
  { label: "Reviews", href: "/#reviews" },
  { label: "Contact", href: "/#contact" },
];
