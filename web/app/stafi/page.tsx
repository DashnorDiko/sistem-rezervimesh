import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BottomNav } from "@/components/site-shell";
import { StaffToday } from "@/components/staff-panel";
import { Icon, Logo } from "@/components/ui";
import { getBusiness, STAFF_BUSINESS_SLUG } from "@/lib/demo-data";

// Figma: "Paneli i stafit (Desktop)" / "(Mobile)".
// TODO(auth): restrict to the business's staff once sign-in is decided, and
// take the business from the signed-in user instead of STAFF_BUSINESS_SLUG.

export const metadata: Metadata = {
  title: "Paneli i stafit",
  robots: { index: false, follow: false },
};

export default function StaffPage() {
  const business = getBusiness(STAFF_BUSINESS_SLUG)!;

  return (
    <div className="flex min-h-dvh">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col justify-between border-r border-line bg-surface p-6 lg:flex">
        <div className="flex flex-col gap-8">
          <Link href="/" aria-label="Kurdo, faqja kryesore">
            <Logo subtitle="Paneli i biznesit" />
          </Link>
          <nav aria-label="Menyja e stafit" className="flex flex-col gap-1">
            <Link
              href="/stafi"
              aria-current="page"
              className="flex min-h-11 items-center gap-3 rounded-lg bg-primary-soft p-3 text-sm leading-[19px] font-semibold tracking-[0.1px] text-on-primary-soft"
            >
              <Icon name="nav-today" size={20} />
              Rezervimet e sotme
            </Link>
            <Link
              href={`/biznes/${business.slug}`}
              className="flex min-h-11 items-center gap-3 rounded-lg p-3 text-sm leading-[19px] font-semibold tracking-[0.1px] text-ink-muted hover:bg-surface-muted"
            >
              <Icon name="nav-explore" size={20} />
              Faqja e klientit
            </Link>
          </nav>
        </div>
        <div className="rounded-xl border border-line bg-surface-muted p-[13px]">
          <p className="text-xs leading-4 font-semibold tracking-[0.2px]">{business.name}</p>
          <p className="text-xs leading-[17px] font-medium tracking-[0.1px] text-ink-muted">{business.area}</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile and tablet top bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-surface px-4 py-3 lg:hidden">
          <Link href="/" aria-label="Kurdo, faqja kryesore">
            <Logo size={32} />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs leading-4 font-semibold tracking-[0.2px]">
            <Icon name="tab-stafi" size={16} className="text-primary" />
            {business.name}
          </span>
        </header>

        <main className="flex flex-col gap-6 px-4 pt-6 pb-24 md:gap-8 md:px-12 md:py-8">
          <Suspense
            fallback={
              <div aria-busy className="flex flex-col gap-8">
                <div className="h-[90px] motion-safe:animate-pulse rounded-2xl bg-forest" />
                <div className="h-[260px] motion-safe:animate-pulse rounded-2xl border border-line bg-surface" />
              </div>
            }
          >
            <StaffToday business={business} />
          </Suspense>
        </main>
      </div>

      <BottomNav active="stafi" />
    </div>
  );
}
