# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: customers in Tirana, locals as well as tourists and visitors, who want to book a table at a restaurant or an appointment at a barber, clinic or beauty studio. Mostly on their phone, often on the move or deciding at short notice. Their job: find a place, see a free time, book it and get a confirmation without calling or messaging.

Secondary: staff and owners of those businesses, who confirm bookings, mark arrivals and cancel no-shows during the working day (counter computer, tablet or phone). Their screens matter, but customer screens lead design decisions.

## Product Purpose

Kurdo lets people book local services in Tirana online: pick a business, a service, a day and a time, leave a name and phone number, and get an SMS confirmation. Some businesses confirm instantly (restaurants); others confirm by hand (barbers, clinics).

Bookings come first. The longer-term plan, from the original ERP plan, adds loyalty cards and visits, usage-based billing for businesses, and sales (CRM), all backed by ERPNext. Success means booking is quick and easy on a phone, with no calls or messages needed.

## Positioning

One place for all of it: restaurants, barbers, clinics and beauty studios in Tirana, all bookable in the same app, instead of calling each business or messaging it on Instagram.

## Operating Context

- Customers browse by category (Restorant, Berber, Klinikë, Bukuri) or search by name, then book in four steps: service → date and time → their details → confirm.
- Confirmations go out by SMS to an Albanian (+355) number; customers see their bookings under "Rezervimet e mia" and can cancel or add them to a calendar.
- Staff see today's bookings for their business and act on each one: confirm, mark arrived, cancel.
- Businesses today take bookings by phone and Instagram messages; Kurdo replaces that back-and-forth.

## Capabilities and Constraints

- Web app in Next.js (`web/`), self-hosted, talking to ERPNext through its REST API. Server-only API keys.
- Albanian (sq-AL) is the main language, with full support for ë and ç. English is also required, so tourists and visitors can book; it is not built yet, and how people switch language is undecided.
- Dates as DD.MM.YYYY, 24-hour time, weeks start on Monday, money in lekë (`12.400 L`), phones with +355, all shown in Tirana time.
- Booking data currently lives in the browser (demo data) until booking DocTypes exist in ERPNext.
- Restaurants ask for the number of people; other businesses book one customer per time slot.
- Undecided: how staff and owners sign in; the exact ERPNext booking model; whether 20% VAT applies to every business; the loyalty card, visits and billing screens (planned, not designed yet).

## Brand Commitments

- Name: Kurdo. Logo, favicon and slogan files are in the repository root (`Kurdo Logo.png`, `Kurdo FavIcon.png`, `Kurso Logo + Slogan.png`, `Kurdo-Preview.png`).
- Existing hero line: "Bëj vend për planet." ("Make room for your plans.")
- The approved designs are in the Figma file "Design system rezervime" (customer and staff screens, desktop and mobile).

## Evidence on Hand

- Two real photos: `web/public/images/restorant-dielli.png` and `web/public/images/studio-aura.png`. The other businesses have no photos yet; they will be added later.
- The businesses, services, prices, ratings and bookings in `web/lib/demo-data.ts` are demo content from the Figma file, not real businesses or reviews. Do not present them as real, and do not invent testimonials, user counts or partner claims.

## Product Principles

1. Phone first: every customer flow must be quick and comfortable with one hand on a small screen.
2. Quick booking: few steps, clear free times, no account needed to book.
3. One app for every kind of business: categories differ, but the booking pattern stays the same.
4. Local by default: Albanian first, Tirana time, lekë and +355 everywhere, never as an afterthought, while staying usable in English for visitors.
5. Honest status: the customer always knows whether a booking is confirmed, waiting or cancelled.

## Accessibility & Inclusion

Target: WCAG 2.2 level AA for every screen. Customers include people booking on older or smaller phones, so touch targets and readable text sizes matter.
