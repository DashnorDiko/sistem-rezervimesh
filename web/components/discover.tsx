"use client";

import { useDeferredValue, useState } from "react";
import { CATEGORIES, type Business, type Category } from "@/lib/demo-data";
import { BusinessCard } from "./business-card";
import { Icon } from "./ui";

/** Albanian-friendly search: case-insensitive, and "e" also matches "ë", "c" matches "ç". */
function fold(s: string) {
  return s.toLocaleLowerCase("sq").replace(/ë/g, "e").replace(/ç/g, "c");
}

export function Discover({ businesses }: { businesses: Business[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | null>(null);
  const q = fold(useDeferredValue(query).trim());

  const shown = businesses.filter(
    (b) =>
      (!category || b.category === category) &&
      (!q || fold(`${b.name} ${b.area} ${b.specialty}`).includes(q)),
  );

  return (
    <>
      <section
        aria-labelledby="hero-title"
        className="flex flex-col gap-4 md:rounded-2xl md:bg-forest md:p-8 md:shadow-card"
      >
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-forest p-6 md:rounded-none md:bg-transparent md:p-0">
          <div className="flex max-w-[672px] flex-col gap-2">
            <h1
              id="hero-title"
              className="font-display text-[32px] leading-[36px] tracking-[-0.5px] text-white md:text-[40px] md:leading-[46px]"
            >
              Bëj vend për planet.
            </h1>
            <p className="text-sm leading-[21px] text-forest-ink md:text-base md:leading-6">
              Rezervo ku do, kur do. Zgjidh restorantin ose berberin, orarin e lirë dhe konfirmo
              direkt në Tiranë.
            </p>
          </div>
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold md:size-16">
            <Icon name="sun" size={36} className="scale-75 md:scale-100" />
          </span>
        </div>

        <label className="relative block w-full md:max-w-[576px]">
          <span className="sr-only">Kërko restorant ose berber</span>
          <Icon
            name="search"
            size={20}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Kërko restorant ose berber"
            className="h-[52px] w-full rounded-xl border border-line bg-surface pr-4 pl-12 text-base text-ink placeholder:text-ink-subtle focus:border-primary focus:outline-none"
          />
        </label>
      </section>

      <div
        role="group"
        aria-label="Kategoritë"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0"
      >
        <CategoryButton selected={category === null} onClick={() => setCategory(null)}>
          Të gjitha
        </CategoryButton>
        {CATEGORIES.map((c) => (
          <CategoryButton
            key={c.id}
            selected={category === c.id}
            onClick={() => setCategory(category === c.id ? null : c.id)}
            icon={c.icon}
          >
            {c.label}
          </CategoryButton>
        ))}
      </div>

      <section aria-labelledby="list-title" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2
            id="list-title"
            className="text-xl leading-[26px] font-semibold tracking-[-0.2px] md:text-2xl md:leading-[30px]"
          >
            <span className="md:hidden">Të përzgjedhura sot</span>
            <span className="hidden md:inline">Bizneset e rekomanduara</span>
          </h2>
          <p className="text-sm leading-[21px] text-ink-muted" aria-live="polite">
            {shown.length} {shown.length === 1 ? "biznes" : "biznese"}
          </p>
        </div>

        {shown.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 md:gap-6">
            {shown.map((b, i) => (
              <BusinessCard key={b.slug} business={b} priority={i < 2} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-line bg-surface p-8 text-center">
            <p className="font-semibold">Asnjë biznes nuk u gjet.</p>
            <p className="mt-1 text-sm text-ink-muted">Provo një fjalë tjetër ose një kategori tjetër.</p>
          </div>
        )}
      </section>
    </>
  );
}

function CategoryButton({
  selected,
  onClick,
  icon,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  icon?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full px-6 text-sm leading-[19px] font-semibold tracking-[0.1px] transition-colors ${
        selected
          ? "bg-primary text-white"
          : "border border-line bg-surface text-ink hover:bg-surface-muted"
      }`}
    >
      {icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  );
}
