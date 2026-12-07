import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] flex-col items-center justify-center px-5 text-center">
      <p className="font-display text-[30vw] leading-none text-volt md:text-[14rem]">404</p>
      <h1 className="font-display text-4xl uppercase">Wrong turn</h1>
      <p className="mt-3 text-white/70">That page isn&apos;t in the shop.</p>
      <Link href="/" className="btn-volt mt-8">Back to home</Link>
    </section>
  );
}
