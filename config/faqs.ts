import { business } from "./business";

// Answers avoid promises the owner hasn't confirmed (prices, warranties, turnaround). Edit with the owner.
export const faqs = [
  {
    q: "How do I book an appointment?",
    a: `Use the booking form above or call ${business.phone}. Online requests aren't final until we confirm a time with you by phone or email.`,
  },
  {
    q: "Can I get a price before I come in?",
    a: "Yes — tell us your vehicle and what you're after (wheel/tire size, lift height, etc.) in the form or over the phone and we'll put together a quote. Pricing depends on parts and fitment.",
  },
  {
    q: "Do you offer financing?",
    a: "Yes, financing is available. Ask us about current options when you request a quote.",
  },
  {
    q: "What kind of vehicles do you work on?",
    a: "Cars, trucks, SUVs and Jeeps — daily drivers, lifted trucks, lowered cars and performance builds.",
  },
  {
    q: "Do you align lifted or lowered vehicles?",
    a: "Yes. We do alignments for aftermarket suspension setups, including after lift kit and lowering installs.",
  },
  {
    q: "Which wheel and tire brands do you carry?",
    a: `We work with brands like ${business.brandsCarried.join(", ")}. If you have something specific in mind, just ask.`,
  },
  {
    q: "Where are you located?",
    a: `${business.address.street}, ${business.address.city}, ${business.address.region} ${business.address.postalCode} — in ${business.address.area}.`,
  },
];
