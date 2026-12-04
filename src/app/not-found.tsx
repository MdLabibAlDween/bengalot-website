import Link from "next/link";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-4 text-center">
      <div className="glow pointer-events-none absolute inset-0" />
      <div className="relative">
        <Link href="/" className="inline-flex"><Logo /></Link>
        <p className="mt-10 font-mono text-sm text-brand">404</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">This page doesn&apos;t exist.</h1>
        <p className="mt-3 text-muted">The link may be broken or the page may have moved.</p>
        <Link href="/" className="mt-8 inline-flex h-11 items-center rounded-full bg-ink px-6 text-sm font-medium text-bg">Back to home</Link>
      </div>
    </div>
  );
}
