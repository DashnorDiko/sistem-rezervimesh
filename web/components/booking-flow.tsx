"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { use, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { browser } from "react-dom";
import {
  addDays,
  dayOfMonth,
  makeBookingCode,
  MAX_PERSONS,
  MIN_PERSONS,
  monthLabel,
  nowInTirana,
  personsLabel,
  priceLabel,
  slotState,
  validateDetails,
  weekdayIndex,
  weekOf,
  WEEKDAY_SHORT,
  type CustomerDetails,
  type DetailsErrors,
  type ISODate,
} from "@/lib/booking";
import { getService, type Business } from "@/lib/demo-data";
import { formatDate, formatMoney, formatPhone, normalizePhone } from "@/lib/format";
import { addReservation, useReservations, type Reservation } from "@/lib/reservations-store";
import { buttonClass, Icon } from "./ui";

/*
 * Figma: "Rezervimi (Desktop)" / "(Mobile)" draws step 2 only. Steps 1, 3 and 4
 * follow the same card, typography and footer so the flow reads as one piece.
 */

const STEPS = [
  { long: "Shërbimi", short: "Shërbimi" },
  { long: "Data dhe ora", short: "Data & ora" },
  { long: "Të dhënat", short: "Të dhënat" },
  { long: "Konfirmo", short: "Konfirmo" },
] as const;

type Step = 1 | 2 | 3 | 4;

/** How many weeks ahead a customer can book. */
const WEEKS_AHEAD = 8;

/** Short service name for summaries: "Tavolinë brenda (2–4 persona)" → "Tavolinë brenda". */
function shortName(name: string) {
  return name.replace(/\s*\(.*\)$/, "");
}

/**
 * Demo stand-in for other customers' bookings, so some slots show as taken.
 * TODO(backend): availability comes from the server.
 */
function demoTaken(slug: string, date: ISODate, time: string) {
  let h = 0;
  for (const c of `${slug}|${date}|${time}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 6 === 0;
}

export function BookingFlow({ business }: { business: Business }) {
  use(browser("Orari i lirë varet nga data e sotme dhe nga rezervimet e ruajtura në këtë shfletues."));

  const router = useRouter();
  const preselected = useSearchParams().get("sherbimi");
  const now = useMemo(() => nowInTirana(new Date()), []);
  const reservations = useReservations(now.date);

  const initialService =
    preselected && getService(business, preselected) ? preselected : null;

  const [step, setStep] = useState<Step>(initialService ? 2 : 1);
  const [serviceId, setServiceId] = useState<string | null>(initialService);
  const [persons, setPersons] = useState(2);
  const [time, setTime] = useState<string | null>(null);
  const [details, setDetails] = useState<CustomerDetails>({ name: "", phone: "", notes: "" });
  const [errors, setErrors] = useState<DetailsErrors>({});
  const [submitting, setSubmitting] = useState(false);

  // A barber or clinic serves one customer per slot. A restaurant has many
  // tables, so one booking does not fill the slot (TODO(backend): real capacity).
  const takenFor = (date: ISODate) =>
    new Set([
      ...(business.asksForPersons
        ? []
        : reservations
            .filter((r) => r.businessSlug === business.slug && r.date === date && r.status !== "anuluar")
            .map((r) => r.time)),
      ...business.slots.filter((t) => demoTaken(business.slug, date, t)),
    ]);

  const isOpen = (date: ISODate) => !business.closedWeekdays.includes(weekdayIndex(date));
  const hasFreeSlot = (date: ISODate) => {
    if (!isOpen(date)) return false;
    const taken = takenFor(date);
    return business.slots.some((t) => slotState(date, t, now, taken) === "free");
  };

  const [date, setDate] = useState<ISODate>(() => {
    for (let i = 0; i < WEEKS_AHEAD * 7; i++) {
      const d = addDays(now.date, i);
      if (hasFreeSlot(d)) return d;
    }
    return now.date;
  });
  const [weekStart, setWeekStart] = useState<ISODate>(() => weekOf(date)[0]);

  const service = serviceId ? getService(business, serviceId) : undefined;

  // Move focus to the new step's heading so keyboard and screen reader users follow along.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  function back() {
    if (step === 1) router.push(`/biznes/${business.slug}`);
    else setStep((s) => (s - 1) as Step);
  }

  function next() {
    if (step === 1 && service) setStep(2);
    else if (step === 2 && time) setStep(3);
    else if (step === 3) {
      const found = validateDetails(details);
      setErrors(found);
      if (Object.keys(found).length === 0) setStep(4);
    } else if (step === 4) confirm();
  }

  function confirm() {
    if (!service || !time || submitting) return;
    setSubmitting(true);
    const code = makeBookingCode(Math.random, new Set(reservations.map((r) => r.code)));
    const reservation: Reservation = {
      code,
      businessSlug: business.slug,
      serviceId: service.id,
      date,
      time,
      persons: business.asksForPersons ? persons : null,
      customerName: details.name.trim(),
      customerPhone: normalizePhone(details.phone) ?? details.phone.trim(),
      notes: details.notes.trim(),
      status: business.autoConfirm ? "konfirmuar" : "ne-pritje",
      mine: true,
    };
    addReservation(reservation);
    router.push(`/rezervimet/${code}`);
  }

  const canContinue =
    (step === 1 && !!service) || (step === 2 && !!time) || step === 3 || (step === 4 && !submitting);

  const nextLabel = {
    1: "Vazhdo te data dhe ora",
    2: "Vazhdo te të dhënat",
    3: "Vazhdo te konfirmimi",
    4: submitting ? "Duke rezervuar…" : "Konfirmo rezervimin",
  }[step];

  const summaryDetails = [
    business.asksForPersons ? personsLabel(persons) : null,
    service ? shortName(service.name) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <Progress step={step} onGoTo={(s) => s < step && setStep(s)} />

      <div className="grid gap-8 lg:grid-cols-12">
        <form
          className="flex flex-col gap-6 md:rounded-2xl md:border md:border-line md:bg-surface md:p-[33px] md:shadow-card lg:col-span-8"
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
          noValidate
        >
          {step === 1 && (
            <StepServices
              business={business}
              serviceId={serviceId}
              onService={setServiceId}
              persons={persons}
              onPersons={setPersons}
              headingRef={headingRef}
            />
          )}
          {step === 2 && (
            <StepDateTime
              weekStart={weekStart}
              onWeek={(w) => setWeekStart(w)}
              today={now.date}
              date={date}
              onDate={(d) => {
                setDate(d);
                setTime(null);
              }}
              time={time}
              onTime={setTime}
              slots={business.slots}
              stateOf={(d, t) => slotState(d, t, now, takenFor(d))}
              isDayBookable={hasFreeSlot}
              headingRef={headingRef}
            />
          )}
          {step === 3 && (
            <StepDetails
              details={details}
              onChange={(d) => {
                setDetails(d);
                if (Object.keys(errors).length) setErrors(validateDetails(d));
              }}
              errors={errors}
              headingRef={headingRef}
            />
          )}
          {step === 4 && service && time && (
            <StepReview
              business={business}
              serviceName={service.name}
              price={
                service.price == null
                  ? "Falas"
                  : service.priceUnit === "person" && business.asksForPersons
                    ? `${formatMoney(service.price * persons)} (${priceLabel(service)})`
                    : priceLabel(service)
              }
              date={date}
              time={time}
              persons={business.asksForPersons ? persons : null}
              details={details}
              headingRef={headingRef}
            />
          )}

          <div className="fixed inset-x-0 bottom-0 z-20 flex gap-2 border-t border-line bg-surface px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] md:static md:justify-between md:bg-transparent md:px-0 md:pt-[17px] md:pb-0">
            <button type="button" onClick={back} className={buttonClass("outline", "md", "px-[25px]")}>
              Mbrapa
            </button>
            <button
              type="submit"
              disabled={!canContinue}
              className={buttonClass("primary", "md", "flex-1 px-8 md:flex-none")}
            >
              {nextLabel}
            </button>
          </div>
        </form>

        <aside className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-24 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[25px] shadow-card">
            <h2 className="border-b border-line pb-[13px] text-[17px] leading-[23px] font-semibold">
              Përmbledhja
            </h2>
            <SummaryRow label="Biznesi">{business.name}</SummaryRow>
            <SummaryRow label="Data dhe ora" mono>
              {step >= 2 && time ? `${formatDate(date)} · ${time}` : "—"}
            </SummaryRow>
            <SummaryRow label="Detaje">{summaryDetails || "—"}</SummaryRow>
            {service && service.price != null && (
              <SummaryRow label="Çmimi" mono>
                {priceLabel(service)}
              </SummaryRow>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}

function SummaryRow({ label, mono, children }: { label: string; mono?: boolean; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm leading-[21px]">
      <span className="text-ink-muted">{label}</span>
      <span className={`text-right font-semibold ${mono ? "font-mono" : ""}`}>{children}</span>
    </div>
  );
}

function Progress({ step, onGoTo }: { step: Step; onGoTo: (s: Step) => void }) {
  return (
    <nav aria-label="Hapat e rezervimit" className="-mx-4 border-b border-line bg-surface px-4 py-3 md:mx-0 md:border-0 md:bg-transparent md:p-0">
      <ol className="flex gap-1 md:gap-3">
        {STEPS.map((s, i) => {
          const n = (i + 1) as Step;
          const done = n < step;
          const current = n === step;
          const content = (
            <>
              <span className={`block h-1.5 rounded-full md:h-2 ${n <= step ? "bg-primary" : "bg-line"}`} />
              <span
                className={`mt-1 block text-[10px] leading-[14px] font-semibold tracking-[0.2px] md:text-xs md:leading-4 ${
                  n <= step ? "text-ink" : "text-ink-muted"
                }`}
              >
                {n}. <span className="md:hidden">{s.short}</span>
                <span className="hidden md:inline">{s.long}</span>
              </span>
            </>
          );
          return (
            <li key={s.long} className="flex-1" aria-current={current ? "step" : undefined}>
              {done ? (
                <button type="button" onClick={() => onGoTo(n)} className="block w-full text-left">
                  {content}
                  <span className="sr-only"> (kthehu te ky hap)</span>
                </button>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function StepHeading({
  headingRef,
  children,
  aside,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl leading-[30px] font-semibold tracking-[-0.2px] focus:outline-none"
      >
        {children}
      </h1>
      {aside}
    </div>
  );
}

/* ---------- Step 1: service ---------- */

function StepServices({
  business,
  serviceId,
  onService,
  persons,
  onPersons,
  headingRef,
}: {
  business: Business;
  serviceId: string | null;
  onService: (id: string) => void;
  persons: number;
  onPersons: (n: number) => void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <>
      <StepHeading headingRef={headingRef}>Zgjidh shërbimin</StepHeading>

      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">Shërbimi</legend>
        {business.services.map((s) => {
          const selected = s.id === serviceId;
          return (
            <label
              key={s.id}
              className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border bg-surface p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary ${
                selected ? "border-2 border-primary p-[15px]" : "border-line hover:border-ink-subtle"
              }`}
            >
              <input
                type="radio"
                name="sherbimi"
                value={s.id}
                checked={selected}
                onChange={() => onService(s.id)}
                className="sr-only"
              />
              <span className="flex min-w-0 flex-col gap-1">
                <span className="text-[17px] leading-[23px] font-semibold">{s.name}</span>
                <span className="text-xs leading-[17px] font-medium tracking-[0.1px] text-ink-muted">
                  {s.details}
                </span>
                <span className="font-mono text-[13px] leading-[18px] font-semibold text-primary">
                  {priceLabel(s)}
                </span>
              </span>
              <span
                aria-hidden
                className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 ${
                  selected ? "border-primary bg-primary text-white" : "border-line"
                }`}
              >
                {selected && <span className="size-2.5 rounded-full bg-white" />}
              </span>
            </label>
          );
        })}
      </fieldset>

      {business.asksForPersons && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-line bg-surface-muted p-[13px]">
          <span className="text-sm leading-[19px] font-semibold tracking-[0.1px]" id="persons-label">
            Numri i personave
          </span>
          <div className="flex items-center gap-2" role="group" aria-labelledby="persons-label">
            <button
              type="button"
              onClick={() => onPersons(Math.max(MIN_PERSONS, persons - 1))}
              disabled={persons <= MIN_PERSONS}
              className={buttonClass("outline", "md", "size-11 px-0 text-lg")}
              aria-label="Një person më pak"
            >
              −
            </button>
            <output aria-live="polite" className="w-28 text-center font-mono whitespace-nowrap text-[17px] leading-[23px] font-semibold">
              {personsLabel(persons)}
            </output>
            <button
              type="button"
              onClick={() => onPersons(Math.min(MAX_PERSONS, persons + 1))}
              disabled={persons >= MAX_PERSONS}
              className={buttonClass("outline", "md", "size-11 px-0 text-lg")}
              aria-label="Një person më shumë"
            >
              +
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------- Step 2: date and time (the step drawn in Figma) ---------- */

function StepDateTime({
  weekStart,
  onWeek,
  today,
  date,
  onDate,
  time,
  onTime,
  slots,
  stateOf,
  isDayBookable,
  headingRef,
}: {
  weekStart: ISODate;
  onWeek: (monday: ISODate) => void;
  today: ISODate;
  date: ISODate;
  onDate: (d: ISODate) => void;
  time: string | null;
  onTime: (t: string) => void;
  slots: string[];
  stateOf: (d: ISODate, t: string) => "free" | "taken" | "past";
  isDayBookable: (d: ISODate) => boolean;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const days = weekOf(weekStart);
  const firstWeek = weekOf(today)[0];
  const lastWeek = addDays(firstWeek, (WEEKS_AHEAD - 1) * 7);
  const visible = slots.filter((t) => stateOf(date, t) !== "past");

  return (
    <>
      <StepHeading
        headingRef={headingRef}
        aside={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onWeek(addDays(weekStart, -7))}
              disabled={weekStart <= firstWeek}
              className={"inline-flex size-10 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"}
              aria-label="Java e kaluar"
            >
              <Icon name="arrow-back" size={20} />
            </button>
            <span className="text-sm leading-[19px] font-semibold tracking-[0.1px] whitespace-nowrap text-ink-muted">
              {monthLabel(days[3])}
            </span>
            <button
              type="button"
              onClick={() => onWeek(addDays(weekStart, 7))}
              disabled={weekStart >= lastWeek}
              className={"inline-flex size-10 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"}
              aria-label="Java tjetër"
            >
              <Icon name="arrow-back" size={20} className="rotate-180" />
            </button>
          </div>
        }
      >
        Zgjidh datën dhe orën
      </StepHeading>

      <fieldset className="grid grid-cols-7 gap-1 rounded-xl border border-line bg-surface p-2 md:gap-2 md:bg-surface-muted md:p-[13px]">
        <legend className="sr-only">Data</legend>
        {days.map((d, i) => {
          const selected = d === date;
          const bookable = isDayBookable(d);
          return (
            <button
              key={d}
              type="button"
              disabled={!bookable}
              onClick={() => onDate(d)}
              aria-pressed={selected}
              aria-label={`${WEEKDAY_SHORT[i]} ${formatDate(d)}${bookable ? "" : ", nuk ka orare"}`}
              className={`flex min-h-[60px] flex-col items-center justify-center rounded-lg py-2 transition-colors ${
                selected
                  ? "bg-primary text-white"
                  : bookable
                    ? "text-ink hover:bg-surface-muted md:bg-surface md:hover:bg-line"
                    : "cursor-not-allowed text-ink-disabled"
              }`}
            >
              <span
                className={`text-[10px] leading-[14px] font-bold tracking-[0.4px] ${
                  selected ? "text-white" : bookable ? "text-ink-muted" : ""
                }`}
              >
                {WEEKDAY_SHORT[i]}
              </span>
              <span className="font-mono text-[17px] leading-[23px] font-semibold">{dayOfMonth(d)}</span>
            </button>
          );
        })}
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 flex w-full items-center justify-between text-sm leading-[19px] font-semibold tracking-[0.1px]">
          <span>{time ? `Ora e zgjedhur: ${time}` : "Zgjidh një orë"}</span>
          <span className="text-xs font-medium text-ink-muted md:hidden">24h</span>
        </legend>
        {visible.length > 0 ? (
          <div className="grid grid-cols-3 gap-2 md:grid-cols-4 md:gap-3">
            {visible.map((t) => {
              const taken = stateOf(date, t) === "taken";
              const selected = t === time;
              return (
                <button
                  key={t}
                  type="button"
                  disabled={taken}
                  onClick={() => onTime(t)}
                  aria-pressed={selected}
                  aria-label={taken ? `${t}, e zënë` : t}
                  className={`min-h-11 rounded-lg border font-mono text-[13px] leading-[18px] font-medium transition-colors ${
                    selected
                      ? "border-2 border-primary bg-primary text-white"
                      : taken
                        ? "cursor-not-allowed border-line/60 bg-surface-muted text-ink-subtle line-through"
                        : "border-line bg-surface text-ink hover:border-ink-subtle"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-line p-4 text-sm text-ink-muted">
            Nuk ka orare të lira për këtë ditë. Zgjidh një ditë tjetër.
          </p>
        )}
      </fieldset>
    </>
  );
}

/* ---------- Step 3: customer details ---------- */

function StepDetails({
  details,
  onChange,
  errors,
  headingRef,
}: {
  details: CustomerDetails;
  onChange: (d: CustomerDetails) => void;
  errors: DetailsErrors;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const input =
    "h-12 w-full rounded-lg border bg-surface px-4 text-base text-ink placeholder:text-ink-subtle focus:border-primary focus:outline-none";
  return (
    <>
      <StepHeading headingRef={headingRef}>Të dhënat e tua</StepHeading>
      <p className="-mt-3 text-sm leading-[21px] text-ink-muted">
        Do të të dërgojmë konfirmimin me SMS në këtë numër.
      </p>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="emri" className="text-sm leading-[19px] font-semibold tracking-[0.1px]">
          Emri dhe mbiemri
        </label>
        <input
          id="emri"
          name="emri"
          autoComplete="name"
          value={details.name}
          onChange={(e) => onChange({ ...details, name: e.target.value })}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "emri-gabim" : undefined}
          placeholder="p.sh. Arben Krasniqi"
          className={`${input} ${errors.name ? "border-danger" : "border-line"}`}
        />
        {errors.name && (
          <p id="emri-gabim" className="text-xs font-medium text-danger">
            {errors.name}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="telefoni" className="text-sm leading-[19px] font-semibold tracking-[0.1px]">
          Numri i telefonit
        </label>
        <div className="flex">
          <span className="flex items-center rounded-l-lg border border-r-0 border-line bg-surface-muted px-3 font-mono text-sm font-medium text-ink-muted">
            +355
          </span>
          <input
            id="telefoni"
            name="telefoni"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={details.phone}
            onChange={(e) => onChange({ ...details, phone: e.target.value })}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "telefoni-gabim" : "telefoni-ndihme"}
            placeholder="69 123 4567"
            className={`${input} rounded-l-none font-mono ${errors.phone ? "border-danger" : "border-line"}`}
          />
        </div>
        {errors.phone ? (
          <p id="telefoni-gabim" className="text-xs font-medium text-danger">
            {errors.phone}
          </p>
        ) : (
          <p id="telefoni-ndihme" className="text-xs text-ink-muted">
            Numër jashtë Shqipërisë? Shkruaje me + në fillim.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="shenime" className="text-sm leading-[19px] font-semibold tracking-[0.1px]">
          Shënime <span className="font-normal text-ink-muted">(opsionale)</span>
        </label>
        <textarea
          id="shenime"
          name="shenime"
          rows={3}
          maxLength={300}
          value={details.notes}
          onChange={(e) => onChange({ ...details, notes: e.target.value })}
          placeholder="p.sh. karrige për fëmijë, alergji, ditëlindje"
          className="w-full rounded-lg border border-line bg-surface px-4 py-3 text-base text-ink placeholder:text-ink-subtle focus:border-primary focus:outline-none"
        />
      </div>
    </>
  );
}

/* ---------- Step 4: review ---------- */

function StepReview({
  business,
  serviceName,
  price,
  date,
  time,
  persons,
  details,
  headingRef,
}: {
  business: Business;
  serviceName: string;
  price: string;
  date: ISODate;
  time: string;
  persons: number | null;
  details: CustomerDetails;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <>
      <StepHeading headingRef={headingRef}>Kontrollo dhe konfirmo</StepHeading>

      <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface-muted p-[25px]">
        <div className="border-b border-line pb-[13px]">
          <h2 className="text-[17px] leading-[23px] font-semibold">{business.name}</h2>
          <p className="text-xs leading-[17px] font-medium tracking-[0.1px] text-ink-muted">{business.address}</p>
        </div>
        <dl className="grid grid-cols-2 gap-3 pt-1">
          <ReviewItem label="Data" mono>{formatDate(date)}</ReviewItem>
          <ReviewItem label="Ora" mono>{time}</ReviewItem>
          <ReviewItem label="Shërbimi">{serviceName}</ReviewItem>
          {persons != null && <ReviewItem label="Persona">{personsLabel(persons)}</ReviewItem>}
          <ReviewItem label="Çmimi" mono>{price}</ReviewItem>
          <ReviewItem label="Emri">{details.name.trim()}</ReviewItem>
          <ReviewItem label="Telefoni" mono>{formatPhone(details.phone)}</ReviewItem>
          {details.notes.trim() && <ReviewItem label="Shënime">{details.notes.trim()}</ReviewItem>}
        </dl>
      </div>

      <p className="text-sm leading-[21px] text-ink-muted">
        {business.autoConfirm
          ? "Rezervimi konfirmohet menjëherë dhe merr një SMS me kodin."
          : `${business.name} do ta konfirmojë rezervimin. Do të marrësh SMS sapo të konfirmohet.`}{" "}
        Mund ta anulosh nga “Rezervimet e mia”.
      </p>
    </>
  );
}

function ReviewItem({ label, mono, children }: { label: string; mono?: boolean; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] leading-[14px] font-bold tracking-[0.4px] text-ink-muted">{label}</dt>
      <dd className={`text-sm leading-[21px] font-semibold break-words ${mono ? "font-mono text-[13px]" : ""}`}>
        {children}
      </dd>
    </div>
  );
}
