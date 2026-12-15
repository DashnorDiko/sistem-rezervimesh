"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { use, useMemo, useState } from "react";
import { browser } from "react-dom";
import { nowInTirana, personsLabel, toICS } from "@/lib/booking";
import { getBusiness, getService } from "@/lib/demo-data";
import { formatDate, formatPhone } from "@/lib/format";
import { setReservationStatus, useReservations } from "@/lib/reservations-store";
import { buttonClass, Icon, StatusChip } from "./ui";

// Figma: "Konfirmimi (Desktop)" / "(Mobile)". Also used for "Shiko detajet".

export function ReservationDetails() {
  use(browser("Rezervimet ruhen në këtë shfletues."));

  const { kodi } = useParams<{ kodi: string }>();
  const today = useMemo(() => nowInTirana(new Date()).date, []);
  const reservation = useReservations(today).find((r) => r.code === decodeURIComponent(kodi));
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const business = reservation && getBusiness(reservation.businessSlug);
  const service = reservation && business && getService(business, reservation.serviceId);

  if (!reservation || !business || !service) {
    return (
      <Card>
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <h1 className="font-display text-[28px] leading-[34px]">Rezervimi nuk u gjet</h1>
          <p className="text-sm text-ink-muted">Kontrollo kodin ose shiko listën e rezervimeve.</p>
        </div>
        <Link href="/rezervimet" className={buttonClass("primary", "lg", "w-full")}>
          Shiko te Rezervimet e mia
        </Link>
      </Card>
    );
  }

  const { status } = reservation;
  const isPast = reservation.date < today;
  const canCancel = (status === "konfirmuar" || status === "ne-pritje") && !isPast;

  const hero = {
    konfirmuar: {
      title: "U rezervua!",
      text: (
        <>
          Rezervimi juaj u konfirmua me SMS te{" "}
          <span className="font-mono font-medium">{formatPhone(reservation.customerPhone)}</span>.
        </>
      ),
    },
    "ne-pritje": {
      title: "Kërkesa u dërgua!",
      text: (
        <>
          {business.name} do ta konfirmojë së shpejti. Do të marrësh SMS te{" "}
          <span className="font-mono font-medium">{formatPhone(reservation.customerPhone)}</span>.
        </>
      ),
    },
    mberriti: { title: "Faleminderit!", text: <>Shpresojmë që të të ketë pëlqyer. Mirë se të vish sërish.</> },
    anuluar: { title: "Rezervimi u anulua", text: <>Ky rezervim nuk është më aktiv.</> },
  }[status];

  function addToCalendar() {
    if (!reservation || !business || !service) return;
    const ics = toICS({
      uid: reservation.code,
      title: `${business.name} · ${service.name}`,
      location: business.address,
      date: reservation.date,
      time: reservation.time,
      durationMin: service.durationMin,
      description: `Kodi: #${reservation.code}`,
    });
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `rezervimi-${reservation.code}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Card>
      <div
        className={`flex flex-col items-center gap-2 rounded-xl p-6 text-center ${
          status === "anuluar" ? "bg-surface-muted" : "bg-forest"
        }`}
      >
        <span
          className={`flex size-14 items-center justify-center rounded-full ${
            status === "anuluar" ? "bg-line text-ink-muted" : "bg-forest-ink text-forest"
          }`}
        >
          <Icon name="check-circle-lg" size={32} />
        </span>
        <h1
          className={`font-display text-[32px] leading-[38px] tracking-[-0.25px] ${
            status === "anuluar" ? "text-ink" : "text-white"
          }`}
        >
          {hero.title}
        </h1>
        <p className={`text-sm leading-[21px] ${status === "anuluar" ? "text-ink-muted" : "text-forest-ink"}`}>
          {hero.text}
        </p>
      </div>

      <section className="flex flex-col gap-3 rounded-xl bg-surface-muted p-6">
        <div className="flex items-center justify-between gap-3 border-b border-line pb-[13px]">
          <div className="min-w-0">
            <h2 className="text-[17px] leading-[23px] font-semibold">
              <Link href={`/biznes/${business.slug}`} className="hover:underline">
                {business.name}
              </Link>
            </h2>
            <p className="text-xs leading-[17px] font-medium tracking-[0.1px] text-ink-muted">{business.address}</p>
          </div>
          <StatusChip status={status} withIcon={false} />
        </div>
        <dl className="grid grid-cols-2 gap-3 pt-1">
          <Item label="Data" mono>{formatDate(reservation.date)}</Item>
          <Item label="Ora" mono>{reservation.time}</Item>
          {reservation.persons != null ? (
            <Item label="Persona">{personsLabel(reservation.persons)}</Item>
          ) : (
            <Item label="Shërbimi">{service.name}</Item>
          )}
          <Item label="Kodi" mono>#{reservation.code}</Item>
        </dl>
      </section>

      <div className="flex flex-col gap-2">
        <Link href="/rezervimet" className={buttonClass("primary", "lg", "w-full")}>
          Shiko te Rezervimet e mia
        </Link>
        {canCancel && (
          // Side by side when both labels fit; each takes a full row on narrow phones.
          <div className="flex flex-wrap gap-2">
            {confirmingCancel ? (
              <>
                <button
                  type="button"
                  onClick={() => setConfirmingCancel(false)}
                  className={buttonClass("outline", "md", "flex-[1_1_auto]")}
                >
                  Jo, mbaje
                </button>
                <button
                  type="button"
                  onClick={() => setReservationStatus(reservation.code, "anuluar")}
                  className={buttonClass("ghost-danger", "md", "flex-[1_1_auto] border border-danger/30")}
                  autoFocus
                >
                  Po, anuloje
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={addToCalendar} className={buttonClass("outline", "md", "flex-[1_1_auto]")}>
                  <Icon name="calendar-add" size={18} />
                  Shto në kalendar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingCancel(true)}
                  className={buttonClass("ghost-danger", "md", "flex-[1_1_auto]")}
                >
                  Anulo rezervimin
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <main className="w-full max-w-[512px] rounded-2xl border border-line bg-surface p-5 shadow-card md:p-[33px]">
      <div className="flex flex-col gap-6">{children}</div>
    </main>
  );
}

function Item({ label, mono, children }: { label: string; mono?: boolean; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-overline text-ink-muted">{label}</dt>
      <dd className={`font-semibold ${mono ? "font-mono text-[13px] leading-[18px]" : "text-sm leading-[21px]"}`}>
        {children}
      </dd>
    </div>
  );
}
