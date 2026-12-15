/**
 * Demo data for the booking frontend, taken from the Figma screens.
 *
 * TODO(backend): bookings are not in the ERPNext plan yet (README, "Ende të
 * pavendosura"). Replace this module with ERPNext reads once the booking
 * DocTypes exist. Every screen reads businesses only through the functions
 * at the bottom of this file.
 */

export type Category = "restorant" | "berber" | "klinike" | "bukuri";

export type Service = {
  id: string;
  name: string;
  /** Short details line, e.g. "Salla kryesore · Pa pagesë paraprake". */
  details: string;
  /** Whole lekë; null means free ("Falas"). */
  price: number | null;
  /** Shown after the price, e.g. "person". */
  priceUnit?: string;
  durationMin: number;
};

export type Business = {
  slug: string;
  name: string;
  category: Category;
  area: string;
  /** Short specialty shown on cards, e.g. "Kuzhinë mesdhetare". */
  specialty: string;
  tagline: string;
  rating: number;
  reviews: number;
  address: string;
  hours: string;
  phone: string;
  /** Path under /public, or null until the photo is provided. */
  image: string | null;
  /** Card footer line. "available" renders in green. */
  note: { text: string; tone: "available" | "neutral" };
  /** Restaurants ask for the number of people. */
  asksForPersons: boolean;
  /** New bookings are confirmed at once; otherwise they wait for the business. */
  autoConfirm: boolean;
  /** Bookable start times, every day the business is open. */
  slots: string[];
  /** Days with no bookings, 0 = Monday … 6 = Sunday. */
  closedWeekdays: number[];
  services: Service[];
};

export const CATEGORIES: { id: Category; label: string; icon: string }[] = [
  { id: "restorant", label: "Restorant", icon: "restorant" },
  { id: "berber", label: "Berber", icon: "berber" },
  { id: "klinike", label: "Klinikë", icon: "klinike" },
  { id: "bukuri", label: "Bukuri", icon: "bukuri" },
];

const EVENING = ["17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"];
const DAYTIME = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
];

const BUSINESSES: Business[] = [
  {
    slug: "restorant-dielli",
    name: "Restorant Dielli",
    category: "restorant",
    area: "Blloku, Tiranë",
    specialty: "Kuzhinë mesdhetare",
    tagline: "Kuzhinë mesdhetare dhe peshk i freskët",
    rating: 4.8,
    reviews: 142,
    address: "Rr. Ibrahim Rugova 42, Blloku, Tiranë",
    hours: "E hënë – E diel: 11:00 – 23:30",
    phone: "+355692104480",
    image: "/images/restorant-dielli.png",
    note: { text: "Orari i lirë: 18:30", tone: "available" },
    asksForPersons: true,
    autoConfirm: true,
    slots: EVENING,
    closedWeekdays: [],
    services: [
      {
        id: "tavoline-brenda",
        name: "Tavolinë brenda (2–4 persona)",
        details: "Salla kryesore · Pa pagesë paraprake",
        price: null,
        durationMin: 90,
      },
      {
        id: "tavoline-tarrace",
        name: "Tavolinë në tarracë",
        details: "Verandë me ngrohës · Pamje nga rruga",
        price: null,
        durationMin: 90,
      },
      {
        id: "darke-degustimi",
        name: "Darkë degustimi mesdhetare",
        details: "Menu me 4 pjata · 120 min",
        price: 3200,
        priceUnit: "person",
        durationMin: 120,
      },
    ],
  },
  {
    slug: "berber-klasik",
    name: "Berber Klasik",
    category: "berber",
    area: "Myslym Shyri, Tiranë",
    specialty: "Qethje & mjekër",
    tagline: "Qethje klasike, rruajtje me brisk dhe kujdes për mjekrën",
    rating: 4.9,
    reviews: 87,
    address: "Rr. Myslym Shyri 18, Tiranë",
    hours: "E hënë – E shtunë: 09:00 – 20:00",
    phone: "+355682210345",
    image: null,
    note: { text: "Nga 800 L · Sot 16:00", tone: "available" },
    asksForPersons: false,
    autoConfirm: false,
    slots: DAYTIME,
    closedWeekdays: [6],
    services: [
      {
        id: "qethje",
        name: "Qethje klasike",
        details: "30 min · Larje e përfshirë",
        price: 800,
        durationMin: 30,
      },
      {
        id: "qethje-mjeker",
        name: "Qethje + Rregullim mjekre",
        details: "45 min · Peshqir i ngrohtë",
        price: 1500,
        durationMin: 45,
      },
      {
        id: "rruajtje",
        name: "Rruajtje me brisk",
        details: "30 min · Peshqir i ngrohtë",
        price: 900,
        durationMin: 30,
      },
    ],
  },
  {
    slug: "klinika-shendeti",
    name: "Klinika Shëndeti",
    category: "klinike",
    area: "Komuna e Parisit, Tiranë",
    specialty: "Stomatologji",
    tagline: "Stomatologji e përgjithshme dhe estetike",
    rating: 4.7,
    reviews: 64,
    address: "Rr. Medar Shtylla 7, Komuna e Parisit, Tiranë",
    hours: "E hënë – E premte: 09:00 – 18:00",
    phone: "+355672009911",
    image: null,
    note: { text: "Kontroll bazë · 2.500 L", tone: "neutral" },
    asksForPersons: false,
    autoConfirm: false,
    slots: DAYTIME,
    closedWeekdays: [5, 6],
    services: [
      {
        id: "kontroll",
        name: "Kontroll bazë",
        details: "30 min · Me konsultë",
        price: 2500,
        durationMin: 30,
      },
      {
        id: "pastrim",
        name: "Pastrim profesional",
        details: "45 min · Me ultratinguj",
        price: 4000,
        durationMin: 45,
      },
    ],
  },
  {
    slug: "studio-aura",
    name: "Studio Aura",
    category: "bukuri",
    area: "Qendra, Tiranë",
    specialty: "Estetikë & flokë",
    tagline: "Flokë, ngjyrim dhe trajtime estetike",
    rating: 4.8,
    reviews: 119,
    address: "Rr. e Durrësit 23, Qendra, Tiranë",
    hours: "E hënë – E shtunë: 09:00 – 19:00",
    phone: "+355694455120",
    image: "/images/studio-aura.png",
    note: { text: "Nga 1.200 L · Nesër 10:00", tone: "neutral" },
    asksForPersons: false,
    autoConfirm: true,
    slots: DAYTIME,
    closedWeekdays: [6],
    services: [
      {
        id: "fen",
        name: "Larje + Fen",
        details: "45 min",
        price: 1200,
        durationMin: 45,
      },
      {
        id: "ngjyrim",
        name: "Ngjyrim flokësh",
        details: "120 min · Produkte pa amoniak",
        price: 4500,
        durationMin: 120,
      },
      {
        id: "manikyr",
        name: "Manikyr me xhel",
        details: "60 min",
        price: 1800,
        durationMin: 60,
      },
    ],
  },
];

export function listBusinesses(): Business[] {
  return BUSINESSES;
}

export function getBusiness(slug: string): Business | undefined {
  return BUSINESSES.find((b) => b.slug === slug);
}

export function getService(business: Business, serviceId: string): Service | undefined {
  return business.services.find((s) => s.id === serviceId);
}

/** The business whose staff panel is shown at /stafi. */
export const STAFF_BUSINESS_SLUG = "restorant-dielli";
