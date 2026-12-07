import Image from "next/image";

export default function PageHero({ kicker, title, sub, image }: { kicker: string; title: string; sub?: string; image: string }) {
  return (
    <section className="grain relative flex min-h-[62svh] items-end overflow-hidden pb-14 pt-32">
      <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
      <div className="relative mx-auto w-full max-w-[1400px] px-5 md:px-8">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-volt"><span className="h-px w-8 bg-volt" />{kicker}</p>
        <h1 className="font-display mt-3 max-w-4xl text-6xl uppercase leading-[0.88] md:text-8xl">{title}</h1>
        {sub && <p className="mt-5 max-w-2xl text-lg text-white/75">{sub}</p>}
      </div>
    </section>
  );
}
