import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatPhone,
  formatTime,
  normalizePhone,
} from "./format";

const NBSP = " ";

describe("formatDate", () => {
  it("formats Frappe date strings as DD.MM.YYYY", () => {
    expect(formatDate("2026-12-05")).toBe("05.12.2026");
  });

  it("does not shift Frappe naive datetimes", () => {
    expect(formatDate("2026-12-31 23:59:59")).toBe("31.12.2026");
    expect(formatDate("2026-01-01 00:00:00.000000")).toBe("01.01.2026");
  });

  it("shows Date objects in Tirana time, not UTC", () => {
    // 23:30 UTC on 31 Dec is already 1 Jan in Tirana (UTC+1 in winter)
    expect(formatDate(new Date("2026-12-31T23:30:00Z"))).toBe("01.01.2027");
  });

  it("returns empty string for missing values", () => {
    expect(formatDate(null)).toBe("");
    expect(formatDate(undefined)).toBe("");
    expect(formatDate("")).toBe("");
  });

  it("throws on invalid input", () => {
    expect(() => formatDate("jo datë")).toThrow(RangeError);
  });
});

describe("formatTime", () => {
  it("uses 24-hour format", () => {
    expect(formatTime("2026-12-15 14:05:00")).toBe("14:05");
    expect(formatTime("2026-12-15 00:00:00")).toBe("00:00");
  });

  it("accepts Frappe Time field values", () => {
    expect(formatTime("9:05:00")).toBe("09:05");
    expect(formatTime("21:30:00.000000")).toBe("21:30");
  });

  it("converts Date objects to Tirana time, including summer time", () => {
    expect(formatTime(new Date("2026-01-15T12:00:00Z"))).toBe("13:00"); // CET
    expect(formatTime(new Date("2026-07-15T12:00:00Z"))).toBe("14:00"); // CEST
  });
});

describe("formatDateTime", () => {
  it("combines date and time", () => {
    expect(formatDateTime("2026-12-15 14:30:00")).toBe("15.12.2026 14:30");
  });
});

describe("formatMoney", () => {
  it("uses a dot as thousands separator and L suffix", () => {
    expect(formatMoney(12400)).toBe(`12.400${NBSP}L`);
    expect(formatMoney(1234567)).toBe(`1.234.567${NBSP}L`);
  });

  it("handles small amounts and zero", () => {
    expect(formatMoney(0)).toBe(`0${NBSP}L`);
    expect(formatMoney(999)).toBe(`999${NBSP}L`);
    expect(formatMoney(1000)).toBe(`1.000${NBSP}L`);
  });

  it("rounds to whole lekë", () => {
    expect(formatMoney(12400.4)).toBe(`12.400${NBSP}L`);
    expect(formatMoney(12400.5)).toBe(`12.401${NBSP}L`);
  });

  it("puts the minus sign first and rounds negatives symmetrically", () => {
    expect(formatMoney(-12400)).toBe(`-12.400${NBSP}L`);
    expect(formatMoney(-12400.5)).toBe(`-12.401${NBSP}L`);
    expect(formatMoney(-0.4)).toBe(`0${NBSP}L`);
  });

  it("returns empty string for missing values and throws on NaN", () => {
    expect(formatMoney(null)).toBe("");
    expect(() => formatMoney(Number.NaN)).toThrow(RangeError);
  });
});

describe("formatPhone", () => {
  it.each([
    "0691234567",
    "069 123 4567",
    "691234567",
    "+355691234567",
    "+355 69 123 4567",
    "00355 69 123 4567",
  ])("formats Albanian mobile %s", (input) => {
    expect(formatPhone(input)).toBe("+355 69 123 4567");
  });

  it("formats Albanian landlines", () => {
    expect(formatPhone("042234567")).toBe("+355 4 223 4567");
  });

  it("formats foreign numbers in their own grouping", () => {
    expect(formatPhone("+39 312 345 6789")).toBe("+39 312 345 6789");
    expect(formatPhone("00393123456789")).toBe("+39 312 345 6789");
    expect(formatPhone("+447911123456")).toBe("+44 7911 123456");
  });

  it("returns invalid input trimmed instead of throwing", () => {
    expect(formatPhone("  123  ")).toBe("123");
    expect(formatPhone("abc")).toBe("abc");
    expect(formatPhone(null)).toBe("");
  });
});

describe("normalizePhone", () => {
  it("returns E.164", () => {
    expect(normalizePhone("069 123 4567")).toBe("+355691234567");
    expect(normalizePhone("0044 7911 123456")).toBe("+447911123456");
  });

  it("returns null for invalid numbers", () => {
    expect(normalizePhone("123")).toBeNull();
    expect(normalizePhone("")).toBeNull();
  });
});
