import { describe, expect, it } from "vitest";
import {
  addDays,
  longDateLabel,
  makeBookingCode,
  monthLabel,
  nowInTirana,
  personsLabel,
  priceLabel,
  slotState,
  toICS,
  validateDetails,
  weekdayIndex,
  weekOf,
} from "./booking";

describe("nowInTirana", () => {
  it("uses Tirana time, not the device's", () => {
    // 23:30 UTC on 14.12 is already 00:30 on 15.12 in Tirana (UTC+1 in winter).
    expect(nowInTirana(new Date("2026-12-14T23:30:00Z"))).toEqual({ date: "2026-12-15", time: "00:30" });
    // Summer time, UTC+2.
    expect(nowInTirana(new Date("2026-07-01T10:05:00Z"))).toEqual({ date: "2026-07-01", time: "12:05" });
  });
});

describe("calendar helpers", () => {
  it("adds days across months and years", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("starts the week on Monday", () => {
    expect(weekdayIndex("2026-12-14")).toBe(0); // Monday
    expect(weekdayIndex("2026-12-20")).toBe(6); // Sunday
    expect(weekOf("2026-12-15")).toEqual([
      "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20",
    ]);
    expect(weekOf("2026-12-20")[0]).toBe("2026-12-14");
  });

  it("labels dates in Albanian", () => {
    expect(monthLabel("2026-12-15")).toBe("Dhjetor 2026");
    expect(longDateLabel("2026-12-15")).toBe("E martë, 15.12.2026");
  });
});

describe("slotState", () => {
  const now = { date: "2026-12-15", time: "18:10" };
  const taken = new Set(["19:00"]);

  it("marks earlier times today and earlier days as past", () => {
    expect(slotState("2026-12-15", "18:00", now, taken)).toBe("past");
    expect(slotState("2026-12-15", "18:10", now, taken)).toBe("past");
    expect(slotState("2026-12-14", "21:00", now, taken)).toBe("past");
  });

  it("marks booked times as taken and the rest as free", () => {
    expect(slotState("2026-12-15", "19:00", now, taken)).toBe("taken");
    expect(slotState("2026-12-15", "18:30", now, taken)).toBe("free");
    expect(slotState("2026-12-16", "09:00", now, taken)).toBe("free");
  });
});

describe("labels", () => {
  it("formats persons and prices", () => {
    expect(personsLabel(1)).toBe("1 person");
    expect(personsLabel(2)).toBe("2 persona");
    expect(priceLabel({ price: null })).toBe("Falas");
    expect(priceLabel({ price: 800 })).toBe("800\u00a0L");
    expect(priceLabel({ price: 3200, priceUnit: "person" })).toBe("3.200\u00a0L / person");
  });
});

describe("validateDetails", () => {
  it("accepts a name and an Albanian mobile number", () => {
    expect(validateDetails({ name: "Arben Krasniqi", phone: "069 204 5123", notes: "" })).toEqual({});
    expect(validateDetails({ name: "Ana", phone: "+355692045123", notes: "" })).toEqual({});
  });

  it("rejects a missing name and a bad phone", () => {
    const errors = validateDetails({ name: " ", phone: "123", notes: "" });
    expect(errors.name).toBeDefined();
    expect(errors.phone).toMatch(/nuk duket/);
    expect(validateDetails({ name: "Ana", phone: "", notes: "" }).phone).toMatch(/Shkruaj/);
  });
});

describe("makeBookingCode", () => {
  it("makes RZ- codes and skips ones already used", () => {
    const values = [0, 0, 0.5];
    const random = () => values.shift()!;
    expect(makeBookingCode(random, new Set(["RZ-1000"]))).toBe("RZ-5500");
  });
});

describe("toICS", () => {
  it("writes a calendar event in Tirana time, ending past midnight when needed", () => {
    const ics = toICS({
      uid: "RZ-4821",
      title: "Restorant Dielli, Tavolinë",
      location: "Rr. Ibrahim Rugova 42; Tiranë",
      date: "2026-12-31",
      time: "23:00",
      durationMin: 90,
    });
    expect(ics).toContain("DTSTART;TZID=Europe/Tirane:20261231T230000");
    expect(ics).toContain("DTEND;TZID=Europe/Tirane:20270101T003000");
    expect(ics).toContain("SUMMARY:Restorant Dielli\\, Tavolinë");
    expect(ics).toContain("LOCATION:Rr. Ibrahim Rugova 42\\; Tiranë");
    expect(ics.split("\r\n")[0]).toBe("BEGIN:VCALENDAR");
  });
});
