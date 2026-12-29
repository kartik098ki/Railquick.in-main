import { SEO_ITEM_PAGES, type SeoItemPage } from "@/data/seoItemPages";

export type DelhiStationCode = "anvt" | "ndls" | "nzm" | "dli" | "dee" | "dec";
export type DelhiCategorySlug =
  | "food"
  | "water-drinks"
  | "snacks"
  | "medicines"
  | "chargers-electronics"
  | "hygiene-baby-care"
  | "comfort-essentials";

export interface DelhiStationDef {
  slug: DelhiStationCode;
  code: string;
  name: string;
  shortName: string;
  area: string;
  status: "live" | "coming-soon";
  platformNote: string;
  corridors: string;
  hindiName: string;
  trainCountNote: string;
}

export interface DelhiCategoryDef {
  slug: DelhiCategorySlug;
  title: string;
  shortTitle: string;
  hindiTitle: string;
  hinglishPhrase: string;
  summary: string;
  deliveryTip: string;
  keywords: string[];
}

export const DELHI_STATIONS: DelhiStationDef[] = [
  {
    slug: "anvt",
    code: "ANVT",
    name: "Anand Vihar Terminal",
    shortName: "Anand Vihar (ANVT)",
    area: "East Delhi",
    status: "live",
    platformNote: "Live now across ANVT scheduled halts (06:00 AM – 11:30 PM; order 15 min before arrival).",
    corridors: "Eastern UP, Bihar, Jharkhand, West Bengal, Assam & Uttarakhand Express / Vande Bharat trains",
    hindiName: "आनंद विहार टर्मिनल (ANVT)",
    trainCountNote: "54+ essentials & RailQuick Cafe live daily",
  },
  {
    slug: "ndls",
    code: "NDLS",
    name: "New Delhi Railway Station",
    shortName: "New Delhi (NDLS)",
    area: "Central Delhi (Ajmeri Gate & Paharganj)",
    status: "coming-soon",
    platformNote: "Platforms 1–16 span long foot-overbridges — on-seat delivery is launching next for NDLS passengers.",
    corridors: "Pan-India Rajdhani, Shatabdi, Vande Bharat, Duronto & Superfast corridors",
    hindiName: "नई दिल्ली रेलवे स्टेशन (NDLS)",
    trainCountNote: "Waitlist open • Live PNR & train tracking 24/7",
  },
  {
    slug: "nzm",
    code: "NZM",
    name: "Hazrat Nizamuddin Railway Station",
    shortName: "Hazrat Nizamuddin (NZM)",
    area: "South Delhi",
    status: "coming-soon",
    platformNote: "Major South & West India hub — join the waitlist so NZM opens early for multi-night train passengers.",
    corridors: "Mumbai, Bengaluru, Hyderabad, Chennai, Kerala, Goa & Central India Rajdhani / SF trains",
    hindiName: "हजरत निजामुद्दीन रेलवे स्टेशन (NZM)",
    trainCountNote: "Waitlist open • Live PNR & train tracking 24/7",
  },
  {
    slug: "dli",
    code: "DLI",
    name: "Old Delhi Junction",
    shortName: "Old Delhi (DLI)",
    area: "Old Delhi (Chandni Chowk / Kashmere Gate)",
    status: "coming-soon",
    platformNote: "Serving overnight hill, Punjab, Rajasthan & UP departures — live tracking runs 24/7 while seat delivery launches soon.",
    corridors: "Punjab, Himachal, Uttarakhand, Rajasthan, UP & Bihar routes",
    hindiName: "पुरानी दिल्ली जंक्शन (DLI)",
    trainCountNote: "Waitlist open • Live PNR & train tracking 24/7",
  },
  {
    slug: "dee",
    code: "DEE",
    name: "Delhi Sarai Rohilla",
    shortName: "Delhi Sarai Rohilla (DEE)",
    area: "North-West Delhi",
    status: "coming-soon",
    platformNote: "Dedicated gateway for Rajasthan & Gujarat trains — live PNR & status active 24/7.",
    corridors: "Jaipur, Jodhpur, Udaipur, Ajmer, Ahmedabad & Western India routes",
    hindiName: "दिल्ली सराय रोहिल्ला (DEE)",
    trainCountNote: "Waitlist open • Live PNR & train tracking 24/7",
  },
  {
    slug: "dec",
    code: "DEC",
    name: "Delhi Cantt",
    shortName: "Delhi Cantt (DEC)",
    area: "West Delhi (Cantt / Gurugram side)",
    status: "coming-soon",
    platformNote: "Short 2–5 minute halts make coach-ready delivery essential — join the DEC waitlist today.",
    corridors: "Gurugram, Rewari, Jaipur, Ajmer, Ahmedabad & Western Express trains",
    hindiName: "दिल्ली कैंट (DEC)",
    trainCountNote: "Waitlist open • Live PNR & train tracking 24/7",
  },
];

export const DELHI_CATEGORIES: DelhiCategoryDef[] = [
  {
    slug: "food",
    title: "Snacks, Quick Bites & Essentials (Not Full Meals)",
    shortTitle: "Snacks & Quick Bites",
    hindiTitle: "स्नैक्स, चाय और क्विक बाइट्स",
    hinglishPhrase: "snacks, kurkure, chips, chai aur essentials",
    summary: "We don't deliver full cooked meals or thalis — we deliver packaged snacks (Kurkure, Lay's, Doritos, bhujia, Maggi Cuppa, biscuits), sealed drinks, water, OTC care, chargers, and quick bites right to your train coach door.",
    deliveryTip: "Open the RailQuick app 15 minutes before arrival to check live stock and order.",
    keywords: ["order food in train", "snacks near railway station", "kurkure chips train", "quick bites on train", "essentials near station"],
  },
  {
    slug: "water-drinks",
    title: "Water Bottles & Cold Drinks",
    shortTitle: "Water & Drinks",
    hindiTitle: "पीने का पानी और कोल्ड ड्रिंक",
    hinglishPhrase: "sealed paani aur cold drink",
    summary: "Sealed Bisleri 1L water bottles, chilled soft drinks (Thums Up, Sprite, Diet Coke), Red Bull, Amul Lassi, Amul Kool, Paper Boat, and Jaljeera delivered at printed MRP.",
    deliveryTip: "Always check the intact factory seal on drinking water bottles before opening on overnight trains.",
    keywords: ["water bottle delivery", "bisleri water", "cold drink on train", "mineral water railway station", "amul lassi train"],
  },
  {
    slug: "snacks",
    title: "Kurkure, Chips, Namkeen & Sweets",
    shortTitle: "Snacks & Sweets",
    hindiTitle: "कुरकुरे, चिप्स, नमकीन और मिठाई",
    hinglishPhrase: "kurkure, chips, maggi aur namkeen",
    summary: "Packaged travel snacks at fair printed MRP — Kurkure, Lay's chips, Doritos, Aloo Bhujia, Namkeen, Maggi Cuppa, biscuits, Dairy Milk chocolate, and Soan Papdi.",
    deliveryTip: "Dry sealed snacks travel cleanly without spills — ideal for overnight AC, Sleeper, and Vande Bharat journeys.",
    keywords: ["kurkure on train", "chips namkeen delivery", "snacks at railway station", "maggi cuppa train", "chocolate biscuits train"],
  },
  {
    slug: "medicines",
    title: "OTC Medicines & First-Aid",
    shortTitle: "Medicines & Care",
    hindiTitle: "जरूरी दवाइयां और फर्स्ट-एड",
    hinglishPhrase: "dawai, dolo 650, ors aur digene",
    summary: "Non-restricted sealed OTC care for common travel discomfort — Dolo 650, Electral ORS, Digene, Eno, Saridon, Disprin, Vicks, Strepsils, Band-Aid, Nasoclear, and Odomos.",
    deliveryTip: "Always check dosage labels and expiry dates; for urgent medical emergencies on Indian Railways, dial Helpline 139 immediately.",
    keywords: ["medicine delivery", "dolo 650 train", "ors digene eno railway", "otc first aid train", "emergency medicine station"],
  },
  {
    slug: "chargers-electronics",
    title: "Chargers, Cables, Power Banks & Earphones",
    shortTitle: "Chargers & Audio",
    hindiTitle: "चार्जर, केबल, पावर बैंक और ईयरफोन",
    hinglishPhrase: "charger, type-c cable, power bank aur earphones",
    summary: "Fast USB Type-C cables, mobile chargers, Lightning & Micro-USB cables, power banks, wired earphones, wireless earbuds, travel adapters, and phone stands.",
    deliveryTip: "Berth power sockets on many trains shut off between 11 PM and 5 AM — keep a backup power bank handy on overnight runs.",
    keywords: ["charger delivery", "usb type c cable train", "power bank railway station", "earphones train", "mobile accessories station"],
  },
  {
    slug: "hygiene-baby-care",
    title: "Hygiene, Sanitary Pads & Baby Care",
    shortTitle: "Hygiene & Baby",
    hindiTitle: "हाइजीन, सैनिटरी पैड और बेबी केयर",
    hinglishPhrase: "sanitizer, wet wipes, sanitary pads aur baby diapers",
    summary: "Clean travel essentials delivered discreetly — Dettol sanitizer, antibacterial wet wipes, pocket tissues, toilet seat spray, Whisper sanitary pads, Pampers baby diapers, and baby wipes.",
    deliveryTip: "All personal care, period care, and baby care products arrive in sealed, discreet packaging straight to your coach.",
    keywords: ["hygiene kit train", "sanitary pads delivery", "baby diapers train", "wet wipes sanitizer railway", "toilet seat spray train"],
  },
  {
    slug: "comfort-essentials",
    title: "Blanket, Pillow, Soap & Travel Comfort",
    shortTitle: "Travel Comfort",
    hindiTitle: "कंबल, तकिया, साबुन और कम्फर्ट किट",
    hinglishPhrase: "kambal, pillow, sabun aur travel kit",
    summary: "Overnight train comfort essentials — travel blankets, bedsheets, neck pillows, eye masks, earplugs, soap bars, paper soap strips, toothbrush/toothpaste kits, towels, and luggage locks.",
    deliveryTip: "Check item availability in the RailQuick app before arrival — select items are live at ANVT while others are requestable for upcoming rollouts.",
    keywords: ["blanket on train", "pillow neck pillow train", "soap paper soap railway", "toothbrush kit train", "travel comfort essentials"],
  },
];

const DRINK_SLUGS = new Set([
  "bisleri-water-on-train",
  "mineral-water-on-train",
  "cold-drink-on-train",
  "diet-coke-on-train",
  "thums-up-on-train",
  "sprite-on-train",
  "red-bull-on-train",
  "amul-lassi-on-train",
  "amul-kool-on-train",
  "paper-boat-on-train",
  "jaljeera-on-train",
]);

export function getDelhiItems(category: DelhiCategorySlug): SeoItemPage[] {
  switch (category) {
    case "food":
      return SEO_ITEM_PAGES.filter((i) => i.category === "cafe-food");
    case "water-drinks":
      return SEO_ITEM_PAGES.filter((i) => i.category === "snacks-drinks" && DRINK_SLUGS.has(i.slug));
    case "snacks":
      return SEO_ITEM_PAGES.filter((i) => i.category === "snacks-drinks" && !DRINK_SLUGS.has(i.slug));
    case "medicines":
      return SEO_ITEM_PAGES.filter((i) => i.category === "medicines");
    case "chargers-electronics":
      return SEO_ITEM_PAGES.filter((i) => i.category === "electronics");
    case "hygiene-baby-care":
      return SEO_ITEM_PAGES.filter((i) => i.category === "hygiene-baby");
    case "comfort-essentials":
      return SEO_ITEM_PAGES.filter((i) => i.category === "comfort-bath");
  }
}

export const DELHI_STATION_MAP = Object.fromEntries(
  DELHI_STATIONS.map((s) => [s.slug, s])
) as Record<DelhiStationCode, DelhiStationDef>;

export const DELHI_CATEGORY_MAP = Object.fromEntries(
  DELHI_CATEGORIES.map((c) => [c.slug, c])
) as Record<DelhiCategorySlug, DelhiCategoryDef>;

export const ALL_DELHI_COMBOS: Array<{ station: DelhiStationCode; category: DelhiCategorySlug }> =
  DELHI_STATIONS.flatMap((st) =>
    DELHI_CATEGORIES.map((cat) => ({ station: st.slug, category: cat.slug }))
  );
