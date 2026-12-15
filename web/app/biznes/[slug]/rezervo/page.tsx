import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookingFlow } from "@/components/booking-flow";
import { Icon } from "@/components/ui";
import { getBusiness, listBusinesses } from "@/lib/demo-data";

// Figma: "Rezervimi (Desktop)" / "(Mobile)". Uses the task-flow header (no main nav).
//
// The header bar and page frame do not depend on the URL, so they form a shell
// shared by every business and navigation stays instant. The parts that need
// the business read `params` inside <Suspense>.

type Params = PageProps<"/biznes/[slug]/rezervo">["params"];

export function generateStaticParams() {
  return listBusinesses().map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/biznes/[slug]/rezervo">): Promise<Metadata> {
  const business = getBusiness((await params).slug);
  return { title: business ? `Rezervo · ${business.name}` : "Rezervo" };
}

export default function BookPage({ params }: PageProps<"/biznes/[slug]/rezervo">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-[69px] max-w-[1280px] items-center justify-between gap-4 px-4 py-3 md:px-[72px]">
          <Suspense
            fallback={
              <>
                <span className="inline-flex min-h-11 items-center gap-1 text-[17px] leading-[23px] font-semibold">
                  <Icon name="arrow-back-lg" size={22} />
                  Rezervo
                </span>
                <span className="h-10 w-32 rounded-full border border-line bg-surface-muted" />
              </>
            }
          >
            <BookingHeader params={params} />
          </Suspense>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-6 px-4 pb-28 md:gap-8 md:px-[72px] md:py-8">
        <Suspense fallback={<BookingSkeleton />}>
          <BookingBody params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function BookingHeader({ params }: { params: Params }) {
  const business = getBusiness((await params).slug);
  if (!business) notFound();
  return (
    <>
      <Link
        href={`/biznes/${business.slug}`}
        className="inline-flex min-h-11 items-center gap-1 text-[17px] leading-[23px] font-semibold"
      >
        <Icon name="arrow-back-lg" size={22} />
        <span className="md:hidden">Rezervo</span>
        <span className="hidden md:inline">Kthehu te profili</span>
      </Link>
      <span className="inline-flex min-h-10 items-center truncate rounded-full border border-line bg-surface-muted px-[17px] text-xs leading-4 font-semibold tracking-[0.2px]">
        {business.name}
      </span>
    </>
  );
}

async function BookingBody({ params }: { params: Params }) {
  const business = getBusiness((await params).slug);
  if (!business) notFound();
  // BookingFlow renders only in the browser (it needs today's date and saved
  // bookings), so it suspends to the same skeleton.
  return <BookingFlow business={business} />;
}

function BookingSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-8 pt-4 md:pt-0">
      <div className="flex gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-2 flex-1 rounded-full bg-line" />
        ))}
      </div>
      <div className="h-[420px] motion-safe:animate-pulse rounded-2xl border border-line bg-surface lg:w-2/3" />
      <span className="sr-only">Duke ngarkuar oraret…</span>
    </div>
  );
}
