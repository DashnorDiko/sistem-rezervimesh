import { formatMoney, normalizePhone, TIME_ZONE } from "./format";

/**
 * Pure booking helpers (no React, no storage). Dates are ISO calendar days
 * ("2026-12-15") and times are "HH:MM", both as wall-clock time in Tirana.
 */

export type ISODate = string;

export const WEEKDAY_SHORT = ["Hë", "Ma", "Më", "En", "Pr", "Sh", "Di"] as const;
export const WEEKDAY_LONG = [
  "E hënë",
  "E martë",
  "E mërkurë",
  "E enjte",
  "E premte",
  "E shtunë",
  "E diel",
] as const;
export const MONTHS = [
  "Janar", "Shkurt", "Mars", "Prill", "Maj", "Qershor",
  "Korrik", "Gusht", "Shtator", "Tetor", "Nëntor", "Dhjetor",
] as const;

const tiranaNow = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Current day and time in Tirana, whatever the device's time zone. */
export function nowInTirana(now: Date): { date: ISODate; time: string } {
  const p = Object.fromEntries(tiranaNow.formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

function toUTC(date: ISODate): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function fromUTC(d: Date): ISODate {
  return d.toISOString().slice(0, 10);
}

export function addDays(date: ISODate, days: number): ISODate {
  const d = toUTC(date);
  d.setUTCDate(d.getUTCDate() + days);
  return fromUTC(d);
}

/** 0 = Monday … 6 = Sunday (the Albanian week starts on Monday). */
export function weekdayIndex(date: ISODate): number {
  return (toUTC(date).getUTCDay() + 6) % 7;
}

/** The seven days, Monday to Sunday, of the week that contains `date`. */
export function weekOf(date: ISODate): ISODate[] {
  const monday = addDays(date, -weekdayIndex(date));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function dayOfMonth(date: ISODate): number {
  return Number(date.slice(8, 10));
}

/** "Dhjetor 2026" */
export function monthLabel(date: ISODate): string {
  return `${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;
}

/** "E martë, 15.12.2026" */
export function longDateLabel(date: ISODate): string {
  const [y, m, d] = date.split("-");
  return `${WEEKDAY_LONG[weekdayIndex(date)]}, ${d}.${m}.${y}`;
}

/** "Falas", "800 L", "3.200 L / person" */
export function priceLabel(service: { price: number | null; priceUnit?: string }): string {
  if (service.price == null) return "Falas";
  const amount = formatMoney(service.price);
  return service.priceUnit ? `${amount} / ${service.priceUnit}` : amount;
}

export type SlotState = "free" | "taken" | "past";

/**
 * Whether a start time can still be booked.
 * `takenTimes` are the times already booked for this business on that day.
 */
export function slotState(
  date: ISODate,
  time: string,
  now: { date: ISODate; time: string },
  takenTimes: ReadonlySet<string>,
): SlotState {
  if (date < now.date || (date === now.date && time <= now.time)) return "past";
  if (takenTimes.has(time)) return "taken";
  return "free";
}

/** "2 persona", "1 person" */
export function personsLabel(n: number): string {
  return n === 1 ? "1 person" : `${n} persona`;
}

export const MIN_PERSONS = 1;
export const MAX_PERSONS = 12;

export type CustomerDetails = { name: string; phone: string; notes: string };
export type DetailsErrors = Partial<Record<"name" | "phone", string>>;

export function validateDetails(details: CustomerDetails): DetailsErrors {
  const errors: DetailsErrors = {};
  if (details.name.trim().length < 2) {
    errors.name = "Shkruaj emrin dhe mbiemrin.";
  }
  if (!details.phone.trim()) {
    errors.phone = "Shkruaj numrin e telefonit.";
  } else if (!normalizePhone(details.phone)) {
    errors.phone = "Numri nuk duket i saktë. Shembull: 069 123 4567";
  }
  return errors;
}

/** Booking code shown to the customer, e.g. "RZ-4821". */
export function makeBookingCode(random: () => number, taken: ReadonlySet<string>): string {
  for (;;) {
    const code = `RZ-${1000 + Math.floor(random() * 9000)}`;
    if (!taken.has(code)) return code;
  }
}

/** iCalendar file for "Shto në kalendar". Times are written in Tirana time. */
export function toICS(event: {
  uid: string;
  title: string;
  location: string;
  date: ISODate;
  time: string;
  durationMin: number;
  description?: string;
}): string {
  const start = `${event.date.replaceAll("-", "")}T${event.time.replace(":", "")}00`;
  const [h, m] = event.time.split(":").map(Number);
  const endTotal = h * 60 + m + event.durationMin;
  const endDate = addDays(event.date, Math.floor(endTotal / 1440));
  const endMin = endTotal % 1440;
  const end =
    `${endDate.replaceAll("-", "")}T` +
    `${String(Math.floor(endMin / 60)).padStart(2, "0")}${String(endMin % 60).padStart(2, "0")}00`;
  const esc = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kurdo//Rezervime//SQ",
    "BEGIN:VEVENT",
    `UID:${event.uid}@kurdo`,
    `DTSTART;TZID=${TIME_ZONE}:${start}`,
    `DTEND;TZID=${TIME_ZONE}:${end}`,
    `SUMMARY:${esc(event.title)}`,
    `LOCATION:${esc(event.location)}`,
    ...(event.description ? [`DESCRIPTION:${esc(event.description)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
