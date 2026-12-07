export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-3xl px-5 pb-24 pt-36">
      <h1 className="font-display text-6xl uppercase">{title}</h1>
      <p className="mt-2 text-sm text-mute">Last updated {updated}</p>
      <div className="mt-10 space-y-5 text-white/75 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-6">
        {children}
      </div>
    </section>
  );
}
