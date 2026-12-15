import { parsePhoneNumberFromString } from "libphonenumber-js";

/**
 * Albanian (sq-AL) display formatting. Safe to use on the server and the client.
 *
 * Time zone: everything is shown in Europe/Tirane, whatever the server's own
 * time zone is. ERPNext returns naive strings ("2026-12-15 14:30:00") already in
 * its system time zone (assumed Europe/Tirane), so those are shown as-is and
 * never converted.
 */

export const TIME_ZONE = "Europe/Tirane";

type DateInput = Date | string | number | null | undefined;

type WallClock = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

// "2026-12-15", "2026-12-15 14:30:00", "2026-12-15T14:30:00.123456" (no offset)
const FRAPPE_DATETIME =
  /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?)?$/;
// Frappe "Time" field: "14:30", "14:30:00", "9:05:00.000000"
const FRAPPE_TIME = /^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/;

const tiranaParts = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  hourCycle: "h23",
});

function toWallClock(input: Date | string | number): WallClock {
  if (typeof input === "string") {
    const match = FRAPPE_DATETIME.exec(input.trim());
    if (match) {
      const [, y, mo, d, h = "0", mi = "0"] = match;
      return { year: +y, month: +mo, day: +d, hour: +h, minute: +mi };
    }
  }

  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Datë e pavlefshme: ${String(input)}`);
  }
  const parts = Object.fromEntries(
    tiranaParts.formatToParts(date).map((p) => [p.type, p.value]),
  );
  return {
    year: +parts.year,
    month: +parts.month,
    day: +parts.day,
    hour: +parts.hour,
    minute: +parts.minute,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** 15.12.2026. Returns "" for null/undefined/empty. */
export function formatDate(input: DateInput): string {
  if (input == null || input === "") return "";
  const { day, month, year } = toWallClock(input);
  return `${pad(day)}.${pad(month)}.${year}`;
}

/** 14:30 (24-hour). Also accepts Frappe "Time" values such as "14:30:00". */
export function formatTime(input: DateInput): string {
  if (input == null || input === "") return "";
  if (typeof input === "string") {
    const match = FRAPPE_TIME.exec(input.trim());
    if (match) return `${pad(+match[1])}:${match[2]}`;
  }
  const { hour, minute } = toWallClock(input);
  return `${pad(hour)}:${pad(minute)}`;
}

/** 15.12.2026 14:30 */
export function formatDateTime(input: DateInput): string {
  if (input == null || input === "") return "";
  const { day, month, year, hour, minute } = toWallClock(input);
  return `${pad(day)}.${pad(month)}.${year} ${pad(hour)}:${pad(minute)}`;
}

/**
 * 12.400 L — whole lekë, dot as thousands separator, non-breaking space
 * before "L" so the amount never wraps. Returns "" for null/undefined.
 */
export function formatMoney(amount: number | null | undefined): string {
  if (amount == null) return "";
  if (!Number.isFinite(amount)) {
    throw new RangeError(`Shumë e pavlefshme: ${String(amount)}`);
  }
  const rounded = Math.round(Math.abs(amount));
  const sign = amount < 0 && rounded !== 0 ? "-" : "";
  const grouped = String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}${grouped} L`;
}

/**
 * Display form of a phone number:
 *   "0691234567"        -> "+355 69 123 4567"
 *   "00393123456789"    -> "+39 312 345 6789"
 * Bare numbers are assumed Albanian; "+" or "00" means international.
 * Invalid input is returned trimmed, never throws.
 */
export function formatPhone(input: string | null | undefined): string {
  if (!input) return "";
  const phone = parsePhoneNumberFromString(input.trim(), "AL");
  return phone?.isValid() ? phone.formatInternational() : input.trim();
}

/** E.164 form for storage ("+355691234567"), or null if the number is invalid. */
export function normalizePhone(input: string | null | undefined): string | null {
  if (!input) return null;
  const phone = parsePhoneNumberFromString(input.trim(), "AL");
  return phone?.isValid() ? phone.number : null;
}
