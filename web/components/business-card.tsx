import Image from "next/image";
import Link from "next/link";
import type { Business } from "@/lib/demo-data";
import { buttonClass, RatingChip } from "./ui";

/** The photo slot. Empty businesses show a neutral placeholder until photos arrive. */
export function BusinessPhoto({
  business,
  sizes,
  priority = false,
}: {
  business: Business;
  sizes: string;
  priority?: boolean;
}) {
  if (!business.image) return <div className="absolute inset-0 bg-surface-muted" aria-hidden />;
  return (
    <Image
      src={business.image}
      alt={business.name}
      fill
      sizes={sizes}
      priority={priority}
      className="object-cover"
    />
  );
}

export function BusinessCard({ business, priority }: { business: Business; priority?: boolean }) {
  const href = `/biznes/${business.slug}`;
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-card">
      <Link href={href} className="relative block h-[224px]" tabIndex={-1} aria-hidden>
        <BusinessPhoto business={business} sizes="(min-width: 768px) 50vw, 100vw" priority={priority} />
      </Link>
      <div className="flex flex-col gap-3 p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[17px] leading-[23px] font-semibold">
              <Link href={href} className="hover:underline">
                {business.name}
              </Link>
            </h3>
            <p className="text-sm leading-[21px] text-ink-muted">
              {business.area} · {business.specialty}
            </p>
          </div>
          <RatingChip rating={business.rating} />
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-line pt-[13px]">
          <p
            className={`text-xs leading-[17px] font-medium tracking-[0.1px] ${
              business.note.tone === "available" ? "text-success" : "text-ink-muted"
            }`}
          >
            {business.note.text}
          </p>
          <Link href={`${href}/rezervo`} className={buttonClass("primary", "md")}>
            Rezervo
          </Link>
        </div>
      </div>
    </article>
  );
}
