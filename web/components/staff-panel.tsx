"use client";

import { use, useMemo } from "react";
import { browser } from "react-dom";
import { longDateLabel, nowInTirana, personsLabel } from "@/lib/booking";
import { getService, type Business } from "@/lib/demo-data";
import { formatPhone } from "@/lib/format";
import {
  setReservationStatus,
  useReservations,
  type Reservation,
} from "@/lib/reservations-store";
import { buttonClass, StatusChip } from "./ui";

// Figma: "Paneli i stafit (Desktop)" / "(Mobile)": today's bookings for one business.

export function StaffToday({ business }: { business: Business }) {
  use(browser("Lista e sotme varet nga data e sotme dhe nga rezervimet e ruajtura në këtë shfletues."));

  const today = useMemo(() => nowInTirana(new Date()).date, []);
  const rows = useReservations(today)
    .filter((r) => r.businessSlug === business.slug && r.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));
  const active = rows.filter((r) => r.status !== "anuluar").length;

  return (
    <>
      <header className="flex items-center justify-between gap-4 rounded-2xl bg-forest p-6 shadow-card">
        <div className="min-w-0">
          <h1 className="font-display text-[32px] leading-[38px] tracking-[-0.25px] text-white">
            Sot<span className="hidden md:inline"> — Rezervimet e ditës</span>
          </h1>
          <p className="text-sm leading-[21px] text-forest-ink">
            {longDateLabel(today)}
            <span className="hidden md:inline"> · {business.name}</span>
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-forest-ink px-4 py-2 font-mono text-sm leading-[19px] font-semibold tracking-[0.1px] text-forest">
          {active}
          <span className="md:hidden"> sot</span>
          <span className="hidden md:inline"> {active === 1 ? "rezervim" : "rezervime"} sot</span>
        </span>
      </header>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center font-semibold">
          Asnjë rezervim për sot.
        </p>
      ) : (
        <>
          {/* Desktop and tablet: table */}
          <div className="hidden overflow-hidden rounded-2xl border border-line bg-surface shadow-card md:block">
            <table className="w-full text-left">
              <thead className="border-b border-line bg-surface-muted">
                <tr className="text-xs leading-4 font-semibold tracking-[0.2px] text-ink-muted">
                  <th scope="col" className="px-6 py-3 font-semibold">Ora</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Klienti</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Shërbimi</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Statusi</th>
                  <th scope="col" className="px-6 py-3 text-right font-semibold">Veprime</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.code} className={r.status === "anuluar" ? "opacity-60" : undefined}>
                    <td className="px-6 py-4 font-mono text-[13px] leading-[18px] font-semibold text-primary">
                      {r.time}
                    </td>
                    <td className="px-6 py-4">
                      <span className="block text-sm leading-[19px] font-semibold tracking-[0.1px]">
                        {r.customerName}
                      </span>
                      <a
                        href={`tel:${r.customerPhone}`}
                        className="font-mono text-xs text-ink-muted hover:underline"
                      >
                        {formatPhone(r.customerPhone)}
                      </a>
                    </td>
                    <td className="px-6 py-4 text-sm leading-[21px] text-ink-muted">
                      {serviceLine(business, r)}
                      {r.notes && <span className="block text-xs italic">“{r.notes}”</span>}
                    </td>
                    <td className="px-6 py-4">
                      <StatusChip status={r.status} />
                    </td>
                    <td className="px-6 py-4">
                      <Actions reservation={r} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile: cards */}
          <ul className="flex flex-col gap-3 md:hidden">
            {rows.map((r) => (
              <li
                key={r.code}
                className={`flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 ${
                  r.status === "anuluar" ? "opacity-60" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[15px] leading-5 font-semibold text-primary">{r.time}</p>
                    <p className="text-[17px] leading-[23px] font-semibold">{r.customerName}</p>
                    <p className="text-sm leading-[21px] text-ink-muted">{serviceLine(business, r)}</p>
                  </div>
                  <StatusChip status={r.status} />
                </div>
                {(r.status === "konfirmuar" || r.status === "ne-pritje") && (
                  <div className="border-t border-line pt-3">
                    <Actions reservation={r} wide />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function serviceLine(business: Business, r: Reservation) {
  const service = getService(business, r.serviceId);
  const name = (service?.name ?? "").replace(/\s*\(.*\)$/, "").replace(/ mesdhetare$/, "");
  return [name, r.persons != null ? personsLabel(r.persons) : null].filter(Boolean).join(" · ");
}

function Actions({ reservation: r, wide = false }: { reservation: Reservation; wide?: boolean }) {
  if (r.status === "anuluar" || r.status === "mberriti") {
    return <span className="block text-right text-xs text-ink-muted">—</span>;
  }
  const main =
    r.status === "ne-pritje" ? (
      <button
        type="button"
        onClick={() => setReservationStatus(r.code, "konfirmuar")}
        className={buttonClass("primary", "sm", wide ? "flex-1" : "")}
      >
        Konfirmo
      </button>
    ) : (
      <button
        type="button"
        onClick={() => setReservationStatus(r.code, "mberriti")}
        className={buttonClass("muted", "sm", wide ? "flex-1" : "")}
      >
        Mbërriti
      </button>
    );
  return (
    <div className={`flex items-center gap-2 ${wide ? "" : "justify-end"}`}>
      {main}
      <button
        type="button"
        onClick={() => setReservationStatus(r.code, "anuluar")}
        className={buttonClass("ghost-danger", "sm")}
        aria-label={`Anulo rezervimin e ${r.customerName} në ${r.time}`}
      >
        Anulo
      </button>
    </div>
  );
}
