"use client";

import Link from "next/link";
import { use, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { browser } from "react-dom";
import { nowInTirana, personsLabel } from "@/lib/booking";
import { getBusiness, getService } from "@/lib/demo-data";
import { formatDate, formatMoney } from "@/lib/format";
import { useReservations, type Reservation } from "@/lib/reservations-store";
import { buttonClass, Icon, StatusChip } from "./ui";

// Figma: "Rezervimet e mia (Desktop)" / "(Mobile)".

type Tab = "ardhshme" | "kaluara";

const TABS: { id: Tab; label: string }[] = [
  { id: "ardhshme", label: "Të ardhshme" },
  { id: "kaluara", label: "Të kaluara" },
];

function isUpcoming(r: Reservation, now: { date: string; time: string }) {
  if (r.status === "anuluar" || r.status === "mberriti") return false;
  return r.date > now.date || (r.date === now.date && r.time >= now.time);
}

export function MyReservations() {
  use(browser("Rezervimet ruhen në këtë shfletues."));

  const now = useMemo(() => nowInTirana(new Date()), []);
  const all = useReservations(now.date);
  const [tab, setTab] = useState<Tab>("ardhshme");
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ ardhshme: null, kaluara: null });

  // Tabs keyboard pattern: one Tab stop for the group, arrows move between
  // tabs (wrapping), Home and End jump to the ends. The list is already
  // rendered, so moving also selects.
  function onTabKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const i = TABS.findIndex((t) => t.id === tab);
    const next =
      e.key === "ArrowRight" ? (i + 1) % TABS.length
      : e.key === "ArrowLeft" ? (i - 1 + TABS.length) % TABS.length
      : e.key === "Home" ? 0
      : e.key === "End" ? TABS.length - 1
      : null;
    if (next === null) return;
    e.preventDefault();
    const id = TABS[next].id;
    setTab(id);
    tabRefs.current[id]?.focus();
  }

  const mine = all.filter((r) => r.mine);
  const upcoming = mine
    .filter((r) => isUpcoming(r, now))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  const past = mine
    .filter((r) => !isUpcoming(r, now))
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  const shown = tab === "ardhshme" ? upcoming : past;

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="font-display text-[28px] leading-[34px] tracking-[-0.25px] md:text-[32px] md:leading-[38px]">
          Rezervimet e mia
        </h1>
        <div role="tablist" aria-label="Statusi i rezervimeve" className="flex rounded-xl border border-line bg-surface-muted p-[5px]">
          {TABS.map((t) => (
            <TabButton
              key={t.id}
              id={`tab-${t.id}`}
              ref={(el) => {
                tabRefs.current[t.id] = el;
              }}
              selected={tab === t.id}
              onClick={() => setTab(t.id)}
              onKeyDown={onTabKeyDown}
              controls="lista"
            >
              {t.label}
            </TabButton>
          ))}
        </div>
      </div>

      <section id="lista" role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0} className="rounded-xl">
        {shown.length > 0 ? (
          <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
            {shown.map((r) => (
              <li key={r.code}>
                <ReservationCard reservation={r} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line bg-surface p-10 text-center">
            <p className="font-semibold">
              {tab === "ardhshme" ? "Nuk ke rezervime të ardhshme." : "Nuk ke rezervime të kaluara."}
            </p>
            {tab === "ardhshme" && (
              <Link href="/" className={buttonClass("primary", "md")}>
                Zbulo biznese
              </Link>
            )}
          </div>
        )}
      </section>
    </>
  );
}

function TabButton({
  id,
  ref,
  selected,
  onClick,
  onKeyDown,
  controls,
  children,
}: {
  id: string;
  ref: React.Ref<HTMLButtonElement>;
  selected: boolean;
  onClick: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
  controls: string;
  children: React.ReactNode;
}) {
  return (
    <button
      ref={ref}
      id={id}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={controls}
      tabIndex={selected ? 0 : -1}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={`min-h-10 flex-1 rounded-lg px-6 text-sm leading-[19px] font-semibold tracking-[0.1px] md:flex-none ${
        selected ? "bg-surface text-ink shadow-card" : "text-ink-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function ReservationCard({ reservation: r }: { reservation: Reservation }) {
  const business = getBusiness(r.businessSlug);
  const service = business && getService(business, r.serviceId);
  if (!business || !service) return null;

  const subtitle = [
    r.persons != null ? personsLabel(r.persons) : null,
    service.name.replace(/\s*\(.*\)$/, ""),
    r.staff ?? null,
  ]
    .filter(Boolean)
    .join(" · ");
  const price = service.price != null && !service.priceUnit ? formatMoney(service.price) : null;
  const href = `/rezervimet/${r.code}`;

  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border border-line bg-surface p-[25px] shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[17px] leading-[23px] font-semibold">
            <Link href={href} className="hover:underline">
              {business.name}
            </Link>
          </h2>
          <p className="text-sm leading-[21px] text-ink-muted">{subtitle}</p>
        </div>
        <StatusChip status={r.status} />
      </div>
      <div className="flex flex-wrap items-center gap-4 text-sm leading-[21px] text-ink-muted">
        <span className="inline-flex items-center gap-1">
          <Icon name="calendar" size={18} />
          {formatDate(r.date)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Icon name="clock" size={18} />
          {r.time}
        </span>
        {price && <span className="font-mono font-semibold text-ink">{price}</span>}
      </div>
      <div className="mt-auto flex min-h-[57px] items-center justify-between border-t border-line pt-[13px]">
        <span className="font-mono text-[13px] leading-[18px] font-medium text-ink-muted">#{r.code}</span>
        {r.status === "ne-pritje" ? (
          <Link href={href} className="text-xs leading-[17px] font-medium tracking-[0.1px] text-ink-muted hover:text-ink">
            Pret konfirmim
          </Link>
        ) : (
          <Link href={href} className={buttonClass("ghost-primary", "md", "px-3")}>
            Shiko detajet
          </Link>
        )}
      </div>
    </article>
  );
}
