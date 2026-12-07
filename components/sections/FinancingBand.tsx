import Link from "next/link";
import { business } from "@/config/business";

/** Scrolling marquee of services + financing callout. */
export default function FinancingBand() {
  const items = ["New tires", "Custom wheels", "Lift kits", "Lowering", "Coilovers", "Alignments", "Brakes", "TPMS", "Exhaust", "Tuners", "Bed covers"];
  const row = [...items, ...items];
  return (
    <section aria-label="Services and financing" className="relative overflow-hidden border-y border-white/10 bg-volt text-black">
      <div className="flex w-max animate-[marquee_40s_linear_infinite] gap-10 py-5 motion-reduce:animate-none">
        {row.map((t, i) => (
          <span key={i} className="font-display flex items-center gap-10 text-3xl uppercase md:text-4xl">
            {t} <span className="h-2 w-2 rotate-45 bg-black" />
          </span>
        ))}
      </div>
      {business.financing && (
        <div className="flex flex-col items-center justify-center gap-3 bg-ink py-6 text-center text-white md:flex-row md:gap-6">
          <p className="font-display text-2xl uppercase">Financing available on wheels, tires &amp; suspension</p>
          <Link href="/#book" className="btn-volt !py-2.5">Ask about financing</Link>
        </div>
      )}
      <style>{`@keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
    </section>
  );
}
