import type { Metadata } from "next";
import LegalPage from "@/components/ui/LegalPage";
import { business } from "@/config/business";

export const metadata: Metadata = { title: "Terms of Use", alternates: { canonical: "/terms" } };

// Template — have the owner review. Not legal advice.
export default function Terms() {
  return (
    <LegalPage title="Terms of Use" updated="December 2026">
      <h2>Appointment requests</h2>
      <p>Submitting the booking form sends a <strong>request</strong>. An appointment is only scheduled once {business.name} confirms it with you by phone, text or email.</p>
      <h2>Pricing &amp; information</h2>
      <p>Service descriptions on this site are general. Pricing and availability depend on your vehicle, parts and fitment and are confirmed directly with the shop. Financing is subject to approval by the financing provider.</p>
      <h2>Photos &amp; content</h2>
      <p>Photos and video on this site show vehicles serviced by {business.name} and are used with permission. Please don&apos;t reuse them without asking.</p>
      <h2>Third-party links</h2>
      <p>Links to Google, Instagram, Facebook and other sites are provided for convenience; we aren&apos;t responsible for their content.</p>
      <h2>Contact</h2>
      <p>Questions? Call {business.phone} or email {business.email}.</p>
    </LegalPage>
  );
}
