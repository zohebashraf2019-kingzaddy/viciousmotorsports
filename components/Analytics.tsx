"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";

const GA = process.env.NEXT_PUBLIC_GA_ID;
const KEY = "vms-analytics-consent";

/** Google Analytics only loads after the visitor accepts. Nothing renders if no GA ID is set. */
export default function Analytics() {
  const [consent, setConsent] = useState<"granted" | "denied" | null>(null);
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    if (!GA) return;
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch {}
    if (saved === "granted" || saved === "denied") setConsent(saved);
    else setAsk(true);
  }, []);

  const choose = (v: "granted" | "denied") => {
    try { localStorage.setItem(KEY, v); } catch {}
    setConsent(v);
    setAsk(false);
  };

  if (!GA) return null;

  return (
    <>
      {consent === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {ask && (
        <div className="fixed bottom-20 left-4 right-4 z-[70] max-w-md border border-white/10 bg-coal p-5 text-sm shadow-2xl md:bottom-6 md:left-6 md:right-auto" role="dialog" aria-label="Cookie consent">
          <p className="text-white/80">We use analytics cookies to see how the site is used. <Link href="/privacy" className="underline">Privacy policy</Link></p>
          <div className="mt-4 flex gap-3">
            <button onClick={() => choose("denied")} className="btn-ghost !px-4 !py-2">Decline</button>
            <button onClick={() => choose("granted")} className="btn-volt !px-4 !py-2">Accept</button>
          </div>
        </div>
      )}
    </>
  );
}
