import Reveal from "./Reveal";

export default function SectionHeading({ kicker, title, sub, center }: { kicker: string; title: string; sub?: string; center?: boolean }) {
  return (
    <Reveal className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className={`flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-volt ${center ? "justify-center" : ""}`}>
        <span className="h-px w-8 bg-volt" /> {kicker}
      </p>
      <h2 className="font-display mt-3 text-5xl uppercase leading-[0.92] md:text-7xl">{title}</h2>
      {sub && <p className="mt-4 text-white/70 md:text-lg">{sub}</p>}
    </Reveal>
  );
}
