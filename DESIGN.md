---
name: Kurdo
description: Book restaurants, barbers, clinics and beauty studios in Tirana, all in one place.
colors:
  canvas: "#f8f6f0"
  surface: "#ffffff"
  surface-muted: "#efeee7"
  line: "#dddcd2"
  ink: "#202620"
  ink-muted: "#555d53"
  ink-subtle: "#8b9087"
  ink-disabled: "#b8b8ae"
  ink-placeholder: "#6b7068"
  stamp-red: "#a82d22"
  stamp-red-hover: "#922519"
  stamp-red-soft: "#fbe7e0"
  on-stamp-red-soft: "#68150e"
  evening-green: "#212e27"
  evening-green-ink: "#d5e4d4"
  confirmed-soft: "#e5f1e8"
  on-confirmed-soft: "#183b29"
  confirmed-text: "#295d43"
  pending-soft: "#ffdbca"
  on-pending-soft: "#331200"
  danger: "#ba1a1a"
  rating-gold: "#f3c477"
typography:
  display:
    fontFamily: "DM Serif Display, Georgia, serif"
    fontSize: "40px"
    fontWeight: 400
    lineHeight: "46px"
    letterSpacing: "-0.5px"
  headline:
    fontFamily: "DM Serif Display, Georgia, serif"
    fontSize: "32px"
    fontWeight: 400
    lineHeight: "38px"
    letterSpacing: "-0.25px"
  section:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: "30px"
    letterSpacing: "-0.2px"
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: "23px"
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "21px"
  body-lg:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: "19px"
    letterSpacing: "0.1px"
  label-sm:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: "16px"
    letterSpacing: "0.2px"
  caption:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "17px"
    letterSpacing: "0.1px"
  overline:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    lineHeight: "14px"
    letterSpacing: "0.3px"
  figure:
    fontFamily: "Spline Sans Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: "18px"
  figure-lg:
    fontFamily: "Spline Sans Mono, ui-monospace, monospace"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: "23px"
rounded:
  control: "8px"
  card: "12px"
  panel: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  3xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.stamp-red}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.stamp-red-hover}"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "44px"
  button-muted:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.ink}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "40px"
  button-danger-ghost:
    textColor: "{colors.danger}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "40px"
  category-pill:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "44px"
  category-pill-selected:
    backgroundColor: "{colors.stamp-red}"
    textColor: "{colors.surface}"
  chip-confirmed:
    backgroundColor: "{colors.confirmed-soft}"
    textColor: "{colors.on-confirmed-soft}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  chip-pending:
    backgroundColor: "{colors.pending-soft}"
    textColor: "{colors.on-pending-soft}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "24px"
  evening-panel:
    backgroundColor: "{colors.evening-green}"
    textColor: "{colors.surface}"
    rounded: "{rounded.panel}"
    padding: "32px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-lg}"
    rounded: "{rounded.card}"
    padding: "0 16px"
    height: "52px"
  time-slot:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.figure}"
    rounded: "{rounded.control}"
    height: "44px"
  time-slot-selected:
    backgroundColor: "{colors.stamp-red}"
    textColor: "{colors.surface}"
  time-slot-taken:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.ink-subtle}"
---

# Design System: Kurdo

## Overview

**Creative North Star: "The Neighborhood Ledger"**

Kurdo looks like the reservation book a good local place keeps behind the counter: warm off-white paper, dark green-black ink, ruled lines between entries, and one red stamp that marks the thing to do. The work is practical before it is pretty. A customer on a phone in Tirana should feel they are writing their name into a trusted book, not signing up for a platform.

The paper (canvas `#f8f6f0`) carries everything, and white cards sit on it like slips tucked into the ledger, separated by hairline rules (`#dddcd2`) rather than shadows. Type does the rest: a warm serif (DM Serif Display) for the few headings that set the mood, a plain sans (Inter) for everything you read and tap, and a monospace (Spline Sans Mono) for the figures you check: times, dates, prices and booking codes, the way a ledger keeps its columns. Deep evening green appears in a single panel per screen, the "tonight" moment: the welcome on the home page, the confirmation, today's list for staff.

Kurdo rejects three looks. It is not a generic SaaS dashboard (no blue-purple gradients, glassy cards or heavy shadows), not a bank or government site (no cold grey, dense, bureaucratic forms), and not a luxury hotel booking site (no gold and black, no serif everywhere, nothing that makes a local barber feel exclusive).

**Key Characteristics:**
- Warm paper canvas with white cards and hairline rules; flat, not lifted.
- One red, used only to mark the action.
- Serif for mood, sans for reading, mono for figures.
- One evening-green panel per screen, at most.
- Albanian-first content with dates (15.12.2026), 24-hour times and lekë (3.200 L) set in the figure face.

## Colors

A warm, quiet ledger palette: paper, ink, one red stamp, and an evening green, with soft status tints that never compete with the action.

### Primary
- **Stamp Red** (#a82d22): The action color. Primary buttons ("Rezervo", "Vazhdo", "Konfirmo"), the selected day and time, the selected category, the active navigation item and the focus ring. Hover deepens to **Stamp Red Deep** (#922519).
- **Stamp Red Wash** (#fbe7e0) with **Stamp Red Ink** (#68150e): The selected item in the staff sidebar.

### Secondary
- **Evening Green** (#212e27): The single dark panel per screen (home welcome, booking confirmation, staff "Sot" header). Text on it is white; supporting text uses **Evening Green Ink** (#d5e4d4).

### Neutral
- **Ledger Paper** (#f8f6f0): The page background everywhere.
- **Slip White** (#ffffff): Cards, inputs, the top bar and the bottom tab bar.
- **Worn Paper** (#efeee7): Quiet fills: the day picker tray, the location chip, segmented tabs, taken time slots, summary blocks.
- **Ruled Line** (#dddcd2): Dividers and card borders. Field edges use Pencil, because a field must stand out against white (3:1).
- **Ink** (#202620): Headings and primary text.
- **Faded Ink** (#555d53): Supporting text, inactive navigation, table headers.
- **Pencil** (#8b9087): Text-field borders at rest and taken time slots.
- **Graphite** (#6b7068): Placeholder text in fields (5.1:1 on white), kept lighter than labels and typed values.
- **Erased** (#b8b8ae): Disabled days.

### Status
- **Confirmed** (#e5f1e8 with #183b29): "E konfirmuar" chips and the rating chip. **Available Green** (#295d43) marks availability text such as "Orari i lirë: 18:30".
- **Pending** (#ffdbca with #331200): "Në pritje" chips.
- **Danger** (#ba1a1a): Cancel actions ("Anulo") and form errors.
- **Rating Gold** (#f3c477): The star in rating chips and the sun mark in the home welcome.

### Named Rules
**The One Stamp Rule.** Stamp Red marks what the person can do next and nothing else: buttons, the current selection, the active tab, the focus ring. The red logo mark is the only non-action exception. Prices, times and free text are never red.

**The One Evening Rule.** At most one Evening Green panel per screen. It marks the moment that matters (welcome, "U rezervua!", "Sot") and loses meaning if repeated.

## Typography

**Display Font:** DM Serif Display (fallback Georgia, serif), a warm, slightly bookish serif used sparingly for mood: the hero, page titles, the business name and confirmation headlines.
**Body Font:** Inter (fallback system sans), plain and legible on small phones, for every label, paragraph and control.
**Figure Font:** Spline Sans Mono (fallback system monospace) for times, dates, prices, phone numbers, counts and booking codes, so figures line up and read as data.

### Hierarchy
- **Display** (400, 40px/46px, -0.5px; 32px/36px on phones): The home welcome line only.
- **Headline** (400, 32px/38px, -0.25px; 28px/34px on phones): Page titles, the business name, "U rezervua!", "Sot — Rezervimet e ditës".
- **Section** (Inter 600, 24px/30px, -0.2px): Section and step headings ("Bizneset e rekomanduara", "Zgjidh datën dhe orën").
- **Title** (Inter 600, 17px/23px): Card titles: business, service and customer names.
- **Body** (Inter 400, 14px/21px) and **Body Large** (16px/24px): Descriptions, addresses, supporting lines; Body Large for the hero intro and form inputs.
- **Label** (Inter 600, 14px/19px, 0.1px): Buttons, navigation, category pills, tabs.
- **Small Label** (Inter 600, 12px/16px, 0.2px): Chips, table headers, small buttons.
- **Caption** (Inter 500, 12px/17px, 0.1px): Card footnotes and service details.
- **Overline** (Inter 700, 11px/14px, 0.3px; the floor for functional text, never smaller): Field labels in summaries (Data, Ora, Kodi), weekday names, tab-bar labels.
- **Figure** (Spline Sans Mono 600, 13px/18px) and **Large Figure** (17px/23px): Times, prices, codes; large figures for day numbers in the date picker and the people counter.

### Named Rules
**The Ledger Column Rule.** Any value a person checks or compares (time, date, price, phone, booking code, count) is set in the figure face. Words stay in Inter.

## Layout

The page column is 1280px wide at most, with 72px side margins on desktop and 16px on phones. Content pages use a 12-column grid with 32px gutters: the profile splits 7/5 (content and a sticky info card), the booking flow 8/4 (the step and a sticky summary). Below 1024px these stack into one column, and below 768px the top navigation moves to a fixed bottom tab bar (Zbuloni, Rezervimet, Stafi) and the booking flow's buttons pin to the bottom of the screen.

Spacing follows a 4px base: 4, 8, 12, 16, 24, 32 and 48px. Cards pad 24px, large panels 32px, and page sections sit 32px apart on desktop and 24px on phones. Every touch target is at least 44px tall. Card grids are two columns on desktop and one on phones.

## Elevation & Depth

Flat with tonal layering. Depth comes from paper against slip (canvas versus white card) and hairline rules, not from shadows. The only shadow is a barely-there contact line under cards and panels.

**Shadow Vocabulary**
- **Contact** (`0 1px 2px 0 #0000000d`): Business cards, booking cards, the info and summary cards, the evening panel. Nothing else casts a shadow.

**The Hairline Rule.** Separate things with a 1px Ruled Line border or a change from paper to slip. If a shadow is needed to tell two surfaces apart, the layout is wrong.

## Shapes

Gently rounded, never pill-soft except where something is a tag or a filter. Controls (buttons, time slots, day buttons) use 8px corners; cards and inputs 12px; large panels and the photo frames 16px; chips, category pills and the location chip are fully rounded (999px). Borders are always 1px Ruled Line, and a selected control swaps its border for a 2px Stamp Red border or a Stamp Red fill. Photos fill their frame edge to edge and are cropped, never letterboxed.

## Components

### Buttons
Plain, confident, one per decision.
- **Primary** (Stamp Red fill, white Label text, 8px corners, 44px tall, 24px side padding; 48px or 52px tall for the page's main call to action): Hover deepens to Stamp Red Deep. Disabled drops to 50% opacity. Focus shows a 2px Stamp Red ring with a 2px gap.
- **Outline** (white, 1px Ruled Line border, Ink text): Secondary moves such as "Mbrapa" and "Shto në kalendar". Hover fills Worn Paper.
- **Muted** (Worn Paper fill, Ink Small Label, 40px tall): Staff actions such as "Mbërriti".
- **Danger ghost** (no fill, Danger text): "Anulo" and "Anulo rezervimin". A destructive action always asks once more ("Po, anuloje") before it happens.

### Chips
- **Status chips** (fully rounded, 4px 12px, Small Label, optional 16px icon): Confirmed, Pending, Arrived (Evening Green Ink with Evening Green text) and Cancelled (Worn Paper with Faded Ink).
- **Rating chip** (Confirmed tint, gold star, figure-face rating with the review count in brackets).
- **Category pills** (white, Ruled Line border, Label text, 44px tall, 18px icon): Selected pills fill Stamp Red with white text. On phones they scroll sideways in one row.

### Cards
- **Business card**: a 224px photo (or a Worn Paper placeholder until the photo exists), then the name (Title), area and specialty (Body, Faded Ink), the rating chip, a ruled footer with an availability or price note (Caption) and a Primary "Rezervo".
- **Recessed block** (inside a card: Worn Paper fill, 12px corners, no border): the booking summary on the details page and the people counter in booking. A block inside a card never gets its own border or shadow, or it reads as a card inside a card.
- **Booking card**: business name, details line, date and time with 18px icons, price in the figure face, and a ruled footer with the booking code and "Shiko detajet".

### Inputs
White, 1px Pencil border (Faded Ink on hover), 12px corners (8px inside forms), Body Large text, Graphite placeholders. Focus thickens the edge to 2px Stamp Red (border plus a 1px inset line, so nothing shifts) and replaces the page-wide focus outline. Errors turn the border Danger and add a Caption message in Danger below. The phone field carries a fixed "+355" prefix in a Worn Paper block with the same Pencil edge. All fields share one style (`fieldClass` in `web/components/ui.tsx`).

### Navigation
- **Top bar** (white, Ruled Line bottom): logo and wordmark, centered Label links (active in Stamp Red), the location chip on the right.
- **Bottom tab bar** (phones only, white, Ruled Line top): three equal tabs with a 22px icon over an Overline label; active in Stamp Red.
- **Staff sidebar** (256px, white): the selected item sits on Stamp Red Wash with Stamp Red Ink text.

### Signature: Date and time picker
A Worn Paper tray of seven day buttons, Monday to Sunday, each an Overline weekday over a Large Figure date. The selected day fills Stamp Red; past and closed days fade to Erased. Below, time slots in a 4-column grid (3 on phones) in the figure face: free slots are white with a Ruled Line border, the selected slot fills Stamp Red, taken slots sit on Worn Paper in Pencil with a strike-through.

### Signature: Step progress
Four equal bars (8px, 6px on phones) above the booking step. Completed and current steps fill Stamp Red; later steps stay Ruled Line. Completed steps can be tapped to go back.

## Do's and Don'ts

### Do:
- **Do** keep Stamp Red (#a82d22) for actions and the current selection only.
- **Do** set every time, date, price, phone number and booking code in Spline Sans Mono.
- **Do** separate surfaces with 1px Ruled Line (#dddcd2) borders and the paper-to-slip change; give text fields a Pencil (#8b9087) edge.
- **Do** keep touch targets at least 44px tall and test every screen at 390px wide first.
- **Do** write dates as 15.12.2026, times as 18:30 and money as 3.200 L.
- **Do** show the booking status in words and color together ("E konfirmuar", "Në pritje"), never color alone.
- **Do** give every movement a reduced-motion path: when "reduce motion" is on, scrolls jump instead of gliding and loading placeholders hold still; color changes on hover and selection stay.

### Don't:
- **Don't** color prices, times or decorative text in Stamp Red.
- **Don't** use more than one Evening Green panel on a screen.
- **Don't** add shadows beyond the Contact shadow (`0 1px 2px 0 #0000000d`).
- **Don't** drift toward a generic SaaS dashboard: no blue-purple gradients, glassy cards or heavy shadows.
- **Don't** drift toward a bank or government site: no cold grey, dense, bureaucratic forms.
- **Don't** drift toward luxury hotel booking: no gold and black, and no serif beyond headings.
- **Don't** use DM Serif Display for body text, buttons or labels.
