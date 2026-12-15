"use client";

import { useSyncExternalStore } from "react";
import { addDays, type ISODate } from "./booking";

/**
 * Bookings kept in this browser's localStorage so that the whole flow works
 * before there is a backend: book → confirmation → "Rezervimet e mia" →
 * staff panel actions all see the same data.
 *
 * TODO(backend): replace with ERPNext calls once the booking DocTypes exist.
 * Only components that already render in the browser (use(browser())) may use
 * this module, because the data does not exist on the server.
 */

export type ReservationStatus = "konfirmuar" | "ne-pritje" | "mberriti" | "anuluar";

export type Reservation = {
  code: string;
  businessSlug: string;
  serviceId: string;
  date: ISODate;
  time: string;
  persons: number | null;
  customerName: string;
  /** E.164, e.g. "+355692045123". */
  customerPhone: string;
  notes: string;
  /** Staff member, for businesses that assign one (e.g. a barber). */
  staff?: string;
  status: ReservationStatus;
  /** Made by the person using this browser (shown in "Rezervimet e mia"). */
  mine: boolean;
};

const KEY = "kurdo.rezervimet.v1";
const listeners = new Set<() => void>();
let cache: Reservation[] | null = null;
let seededFor: ISODate | null = null;

/** Example bookings from the Figma screens, dated relative to today. */
function seed(today: ISODate): Reservation[] {
  return [
    {
      code: "RZ-4821",
      businessSlug: "restorant-dielli",
      serviceId: "tavoline-brenda",
      date: today,
      time: "18:30",
      persons: 2,
      customerName: "Arben Krasniqi",
      customerPhone: "+355692045123",
      notes: "",
      status: "konfirmuar",
      mine: true,
    },
    {
      code: "RZ-4835",
      businessSlug: "berber-klasik",
      serviceId: "qethje-mjeker",
      date: addDays(today, 3),
      time: "16:00",
      persons: null,
      customerName: "Arben Krasniqi",
      customerPhone: "+355692045123",
      notes: "",
      staff: "Kledi Hoxha",
      status: "ne-pritje",
      mine: true,
    },
    {
      code: "RZ-4790",
      businessSlug: "studio-aura",
      serviceId: "fen",
      date: addDays(today, -9),
      time: "10:00",
      persons: null,
      customerName: "Arben Krasniqi",
      customerPhone: "+355692045123",
      notes: "",
      status: "mberriti",
      mine: true,
    },
    {
      code: "RZ-4829",
      businessSlug: "restorant-dielli",
      serviceId: "tavoline-tarrace",
      date: today,
      time: "19:30",
      persons: 4,
      customerName: "Elira Dervishi",
      customerPhone: "+355684412907",
      notes: "",
      status: "ne-pritje",
      mine: false,
    },
    {
      code: "RZ-4833",
      businessSlug: "restorant-dielli",
      serviceId: "darke-degustimi",
      date: today,
      time: "20:30",
      persons: 6,
      customerName: "Gentian Leka",
      customerPhone: "+355675530218",
      notes: "Ditëlindje",
      status: "konfirmuar",
      mine: false,
    },
  ];
}

function read(today: ISODate): Reservation[] {
  seededFor = today;
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as Reservation[]) : seed(today);
  } catch {
    cache = seed(today);
  }
  if (!localStorage.getItem(KEY)) write(cache);
  return cache;
}

function write(next: Reservation[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or full storage: keep working in memory.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY: Reservation[] = [];

/** All bookings. `today` seeds the demo data the first time. */
export function useReservations(today: ISODate): Reservation[] {
  return useSyncExternalStore(
    subscribe,
    () => read(today),
    () => EMPTY,
  );
}

function current(): Reservation[] {
  return cache ?? (seededFor ? read(seededFor) : []);
}

export function addReservation(r: Reservation) {
  write([...current(), r]);
}

export function setReservationStatus(code: string, status: ReservationStatus) {
  write(current().map((r) => (r.code === code ? { ...r, status } : r)));
}
