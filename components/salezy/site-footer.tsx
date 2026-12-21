import Link from "next/link";
import { Logo } from "./logo";

/**
 * App-wide footer, rendered once from the root layout so the legal docs and
 * the accessibility statement (WCAG 2.1 AA / תקן 5568 requires it be
 * reachable from every page, not just the marketing landing) are always one
 * click away, regardless of route.
 *
 * The `site-footer` class is a spacing hook, not a style: see the reserve
 * rule in globals.css, which keeps the page's last line clear of the floating
 * accessibility button. It is a class, not the bare <footer> element, so that
 * a footer inside a card or a dialog never picks up that reserve.
 */
export function SiteFooter() {
  return (
    <footer className="site-footer border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-4 py-8 text-sm text-zinc-500 sm:flex-row sm:justify-between">
        <Logo />
        <nav aria-label="קישורים משפטיים ונגישות" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <Link href="/privacy" className="transition-colors hover:text-foreground">
            מדיניות פרטיות
          </Link>
          <Link href="/terms" className="transition-colors hover:text-foreground">
            תנאי שימוש
          </Link>
          <Link href="/dpa" className="transition-colors hover:text-foreground">
            הסכם עיבוד נתונים
          </Link>
          <Link href="/accessibility" className="transition-colors hover:text-foreground">
            הצהרת נגישות
          </Link>
        </nav>
        <p dir="ltr" className="font-mono text-xs tabular-nums text-zinc-500">
          © {new Date().getFullYear()} Salezy
        </p>
      </div>
    </footer>
  );
}
