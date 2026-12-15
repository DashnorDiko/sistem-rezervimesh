import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, Logo } from "./ui";

export type Section = "zbuloni" | "rezervimet" | "stafi";

const NAV: { id: Section; href: string; label: string; short: string; icon: string }[] = [
  { id: "zbuloni", href: "/", label: "Zbuloni", short: "Zbuloni", icon: "tab-zbuloni" },
  {
    id: "rezervimet",
    href: "/rezervimet",
    label: "Rezervimet e mia",
    short: "Rezervimet",
    icon: "tab-rezervimet",
  },
  { id: "stafi", href: "/stafi", label: "Paneli i stafit", short: "Stafi", icon: "tab-stafi" },
];

/** Top bar (desktop links / mobile logo) and the mobile bottom tab bar. */
export function SiteShell({
  active,
  children,
  topRight,
}: {
  active: Section | null;
  children: ReactNode;
  /** Replaces the city chip at the top right (e.g. the business on /stafi). */
  topRight?: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-4 py-3 md:px-[72px]">
          <Link href="/" aria-label="Kurdo, faqja kryesore">
            <span className="md:hidden">
              <Logo size={32} />
            </span>
            <span className="hidden md:inline">
              <Logo />
            </span>
          </Link>

          <nav aria-label="Navigimi kryesor" className="hidden items-center gap-8 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                aria-current={item.id === active ? "page" : undefined}
                className={`text-sm leading-[19px] font-semibold tracking-[0.1px] ${
                  item.id === active ? "text-primary" : "text-ink-muted hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {topRight ?? (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-3 py-1 text-xs leading-4 font-semibold tracking-[0.2px]">
              <Icon name="pin" size={16} className="text-primary" />
              Tiranë
            </span>
          )}
        </div>
      </header>

      <div className="flex-1 pb-[72px] md:pb-0">{children}</div>

      <BottomNav active={active} />
    </div>
  );
}

export function BottomNav({ active }: { active: Section | null }) {
  return (
    <nav
      aria-label="Navigimi kryesor"
      className="fixed inset-x-0 bottom-0 z-20 flex gap-1 border-t border-line bg-surface px-3 pt-[5px] pb-[max(4px,env(safe-area-inset-bottom))] md:hidden"
    >
      {NAV.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          aria-current={item.id === active ? "page" : undefined}
          className={`flex min-h-12 flex-1 flex-col items-center justify-center rounded-lg py-[5px] ${
            item.id === active ? "text-primary" : "text-ink-muted"
          }`}
        >
          <Icon name={item.icon} size={22} />
          <span className="pt-0.5 text-[10px] leading-[14px] font-bold tracking-[0.4px]">
            {item.short}
          </span>
        </Link>
      ))}
    </nav>
  );
}

/** Centered page column used under the top bar. */
export function PageColumn({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <main className={`mx-auto w-full max-w-[1280px] px-4 md:px-[72px] ${className}`}>{children}</main>
  );
}
