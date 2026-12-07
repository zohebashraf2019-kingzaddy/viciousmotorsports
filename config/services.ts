/**
 * Service catalog — drives the service selector, /services pages, booking dropdown and SEO.
 * All services below came from VMS's own listings (Instagram / Google). Owner should confirm
 * wording before launch. Do not add prices, warranties or certifications without owner approval.
 */

export type Service = {
  slug: string;
  name: string;
  short: string;
  pitch: string;
  bullets: string[];
  /** Optional looping clip. When omitted the poster photo is shown with a slow push-in. */
  video?: string;
  poster: string;
  alt: string;
  keywords: string[];
};

export const services: Service[] = [
  {
    slug: "custom-wheels",
    name: "Custom Wheels",
    short: "Wheels",
    pitch: "The right size, offset and finish for your build — mounted, balanced and torqued in-house.",
    bullets: [
      "Custom wheel fitment & offset guidance",
      "Brands like WELD Racing and KMC",
      "Mount & balance",
      "Lug & hub-centric checks",
      "Financing available",
    ],
    video: "/videos/wheels.mp4",
    poster: "/images/wheels.webp",
    alt: "Polished WELD Racing wheel on a tire in the VMS shop",
    keywords: ["custom wheels Reno", "rims Reno NV", "wheel fitment Reno"],
  },
  {
    slug: "tires",
    name: "Tires",
    short: "Tires",
    pitch: "New tires for daily drivers, trucks and performance cars, mounted on modern machines.",
    bullets: [
      "New tire sales & installation",
      "Brands like Toyo, Falken and Mickey Thompson",
      "Mount & balance",
      "Tire inspections",
      "Flat & puncture checks",
    ],
    video: "/videos/tires.mp4",
    poster: "/images/tires.webp",
    alt: "Technician mounting a low-profile tire on a bronze wheel",
    keywords: ["tire shop Reno", "new tires Reno NV", "tire installation Reno"],
  },
  {
    slug: "lift-kits",
    name: "Lift Kits",
    short: "Lifts",
    pitch: "Leveling and lift kits for trucks and SUVs, installed and aligned so it drives right.",
    bullets: [
      "Leveling kits",
      "Suspension lift kits",
      "Bigger wheel & tire packages",
      "Post-install alignment",
      "Financing available",
    ],
    poster: "/images/gallery/ram-trx-lifted.webp",
    alt: "Lifted white Ram TRX on beadlock-style wheels and all-terrain tires outside VMS",
    keywords: ["lift kits Reno", "truck lift Reno NV", "leveling kit Reno"],
  },
  {
    slug: "lowering-coilovers",
    name: "Lowering & Coilovers",
    short: "Drops",
    pitch: "Lowering springs and coilovers for a tighter stance and sharper handling.",
    bullets: [
      "Lowering springs",
      "Coilover installation",
      "Ride-height setup",
      "Aftermarket suspension alignment",
      "Fitment checks",
    ],
    video: "/videos/lowering.mp4",
    poster: "/images/lowering.webp",
    alt: "Box of red lowering springs next to a Dodge Challenger Hellcat",
    keywords: ["lowering springs Reno", "coilovers Reno NV", "lowering kit Reno"],
  },
  {
    slug: "alignments",
    name: "Alignments",
    short: "Alignment",
    pitch: "Alignments for stock and modified setups — including lifted and lowered vehicles.",
    bullets: [
      "Four-wheel alignment",
      "Aftermarket suspension alignment",
      "Alignment after lift / lowering",
      "Uneven tire-wear checks",
      "Pulling & steering-wheel-off-center fixes",
    ],
    poster: "/images/gallery/durango-alignment-rack.webp",
    alt: "White Dodge Durango SRT on the VMS alignment rack with alignment targets mounted",
    keywords: ["wheel alignment Reno", "alignment shop Reno NV", "lifted truck alignment Reno"],
  },
  {
    slug: "brakes",
    name: "Brakes",
    short: "Brakes",
    pitch: "Brake service and upgrades to match the way your build goes — and stops.",
    bullets: [
      "Brake inspections",
      "Pad replacement",
      "Rotor replacement",
      "Brake upgrades",
      "Brake system checks",
    ],
    video: "/videos/brakes.mp4",
    poster: "/images/brakes.webp",
    alt: "Red brake caliper behind a removed wheel on a Challenger",
    keywords: ["brake repair Reno", "brake service Reno NV", "brake pads Reno"],
  },
  {
    slug: "tpms",
    name: "TPMS Service",
    short: "TPMS",
    pitch: "Tire pressure sensor service so that warning light stays off after new wheels and tires.",
    bullets: [
      "TPMS sensor service",
      "Sensor replacement",
      "Programming & relearn",
      "TPMS light diagnosis",
    ],
    video: "/videos/tpms.mp4",
    poster: "/images/tpms.webp",
    alt: "Corvette interior and dashboard",
    keywords: ["TPMS service Reno", "tire pressure sensor Reno NV"],
  },
  {
    slug: "accessories",
    name: "Bolt-On Upgrades",
    short: "Upgrades",
    pitch: "Select bolt-on accessories installed while your vehicle is already in the bay.",
    bullets: ["Exhaust systems", "Tuners", "Bed covers", "Aftermarket performance parts"],
    video: "/videos/accessories.mp4",
    poster: "/images/accessories.webp",
    alt: "Engine bay of a Dodge Challenger Hellcat",
    keywords: ["exhaust install Reno", "tuner install Reno NV", "bed covers Reno"],
  },
];

export const serviceNames = services.map((s) => s.name);
export const getService = (slug: string) => services.find((s) => s.slug === slug);
