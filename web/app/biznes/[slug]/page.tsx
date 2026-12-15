import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BusinessPhoto } from "@/components/business-card";
import { PageColumn, SiteShell } from "@/components/site-shell";
import { buttonClass, Icon, RatingChip } from "@/components/ui";
import { priceLabel } from "@/lib/booking";
import { getBusiness, listBusinesses } from "@/lib/demo-data";
import { formatPhone } from "@/lib/format";

// Figma: "Profili i biznesit (Desktop)" / "(Mobile)".

export function generateStaticParams() {
  return listBusinesses().map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/biznes/[slug]">): Promise<Metadata> {
  const business = getBusiness((await params).slug);
  return { title: business?.name ?? "Biznesi" };
}

// The shell (top bar, back link) does not depend on the URL, so it is shared by
// every business page and navigation stays instant. Only the business content
// reads `params`, inside <Suspense>.
export default function BusinessPage({ params }: PageProps<"/biznes/[slug]">) {
  return (
    <SiteShell active="zbuloni">
      <PageColumn className="flex flex-col gap-4 py-4 md:gap-6 md:py-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1 self-start text-sm leading-[19px] font-semibold tracking-[0.1px] text-ink-muted hover:text-ink"
        >
          <Icon name="arrow-back" size={20} />
          Kthehu te Zbuloni
        </Link>

        <Suspense fallback={<ProfileSkeleton />}>
          <BusinessProfile params={params} />
        </Suspense>
      </PageColumn>
    </SiteShell>
  );
}

function ProfileSkeleton() {
  return (
    <div aria-busy className="grid gap-6 lg:grid-cols-12 lg:gap-8">
      <div className="flex flex-col gap-6 lg:col-span-7">
        <div className="h-[200px] motion-safe:animate-pulse rounded-2xl border border-line bg-surface-muted md:h-[288px]" />
        <div className="h-[30px] w-2/3 rounded-lg bg-surface-muted" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[100px] rounded-xl border border-line bg-surface" />
        ))}
      </div>
      <div className="hidden h-[300px] motion-safe:animate-pulse rounded-2xl border border-line bg-surface lg:col-span-5 lg:block" />
      <span className="sr-only">Duke ngarkuar…</span>
    </div>
  );
}

async function BusinessProfile({ params }: Pick<PageProps<"/biznes/[slug]">, "params">) {
  const business = getBusiness((await params).slug);
  if (!business) notFound();

  const book = `/biznes/${business.slug}/rezervo`;

  return (
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="relative h-[200px] overflow-hidden rounded-2xl border border-line md:h-[288px]">
              <BusinessPhoto business={business} sizes="(min-width: 1024px) 60vw, 100vw" priority />
            </div>

            {/* On mobile the info card comes right after the photo. */}
            <div className="lg:hidden">
              <InfoCard business={business} book={book} />
            </div>

            <section aria-labelledby="services-title" className="flex flex-col gap-3">
              <h2 id="services-title" className="text-2xl leading-[30px] font-semibold tracking-[-0.2px]">
                Shërbimet e disponueshme
              </h2>
              <ul className="flex flex-col gap-3">
                {business.services.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-line bg-surface p-[17px]"
                  >
                    <div className="flex min-w-0 flex-col gap-1">
                      <h3 className="text-[17px] leading-[23px] font-semibold">{s.name}</h3>
                      <p className="text-xs leading-[17px] font-medium tracking-[0.1px] text-ink-muted">
                        {s.details}
                      </p>
                      <p className="font-mono text-[13px] leading-[18px] font-semibold text-ink">
                        {priceLabel(s)}
                      </p>
                    </div>
                    <Link
                      href={`${book}?sherbimi=${s.id}`}
                      className={buttonClass("primary", "md")}
                      aria-label={`Rezervo: ${s.name}`}
                    >
                      Rezervo
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-24">
              <InfoCard business={business} book={book} />
            </div>
          </aside>
        </div>
  );
}

function InfoCard({
  business,
  book,
}: {
  business: NonNullable<ReturnType<typeof getBusiness>>;
  book: string;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 shadow-card md:p-[25px]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="font-display text-[28px] leading-[34px] tracking-[-0.25px] md:text-[32px] md:leading-[38px]">
            {business.name}
          </h1>
          <p className="text-sm leading-[21px] text-ink-muted">{business.tagline}</p>
        </div>
        <RatingChip rating={business.rating} reviews={business.reviews} />
      </div>
      <ul className="flex flex-col gap-3 border-t border-line pt-[17px] text-sm leading-[21px]">
        <li className="flex items-center gap-2">
          <Icon name="place" size={20} className="text-primary" />
          {business.address}
        </li>
        <li className="flex items-center gap-2">
          <Icon name="schedule" size={20} className="text-primary" />
          {business.hours}
        </li>
        <li className="flex items-center gap-2">
          <Icon name="phone" size={20} className="text-primary" />
          <a href={`tel:${business.phone}`} className="font-mono text-[13px] leading-[18px] font-medium hover:underline">
            {formatPhone(business.phone)}
          </a>
        </li>
      </ul>
      <Link href={book} className={buttonClass("primary", "lg", "min-h-[52px] w-full")}>
        Rezervo tani
      </Link>
    </div>
  );
}
