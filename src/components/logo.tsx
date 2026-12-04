/* eslint-disable @next/next/no-img-element -- SVG brand files are served as-is */
import { cx } from "@/lib/format";

/**
 * Bengalot wordmark. Follows the site theme (white lettering on dark, dark lettering on light).
 * `dark` forces dark lettering (e.g. on the white invoice paper).
 */
export function Logo({ className, dark }: { className?: string; dark?: boolean }) {
  const cls = cx("h-9 w-auto select-none", className);
  if (dark) return <img src="/brand/wordmark-dark.svg" alt="Bengalot" width={192} height={48} className={cls} draggable={false} />;
  return (
    <>
      <img src="/brand/wordmark.svg" alt="Bengalot" width={192} height={48} className={cx(cls, "logo-on-dark")} draggable={false} />
      <img src="/brand/wordmark-dark.svg" alt="" aria-hidden width={192} height={48} className={cx(cls, "logo-on-light")} draggable={false} />
    </>
  );
}

/** Square brand mark (the "B"). */
export function LogoMark({ className }: { className?: string }) {
  return <img src="/brand/mark.svg" alt="" aria-hidden width={48} height={48} className={cx("size-9", className)} draggable={false} />;
}
