import type { Metadata } from "next";
import LegalPage from "@/components/ui/LegalPage";
import { business, fullAddress } from "@/config/business";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

// Template — have the owner review. Not legal advice.
export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy" updated="December 2026">
      <p>This policy explains how {business.name} (&ldquo;we&rdquo;) handles information collected through this website.</p>
      <h2>What we collect</h2>
      <ul>
        <li>Details you submit in the booking or contact forms: name, phone, email, vehicle information, requested service, preferred date/time, your message, and an optional vehicle photo.</li>
        <li>If you accept analytics cookies, anonymized usage data through Google Analytics.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To respond to your request, schedule and confirm appointments, and contact you about your vehicle.</li>
        <li>To understand how the website is used and improve it (analytics, only with your consent).</li>
      </ul>
      <p>We don&apos;t sell your personal information.</p>
      <h2>Service providers</h2>
      <p>We use trusted providers to run this site: Vercel (hosting), Supabase (secure storage of appointment requests and photos), Resend (email delivery) and, with consent, Google Analytics. They process data only to provide those services.</p>
      <h2>Retention</h2>
      <p>We keep appointment records as long as needed to serve you and for normal business records. Ask us any time to delete your request.</p>
      <h2>Contact</h2>
      <p>{business.name}, {fullAddress} · {business.phone} · {business.email}</p>
    </LegalPage>
  );
}
