import { SEO_ITEM_PAGES, type SeoItemPage } from "@/data/seoItemPages";

export type CitySlug =
  | "mumbai"
  | "kolkata"
  | "bengaluru"
  | "chennai"
  | "hyderabad"
  | "jaipur"
  | "lucknow"
  | "kanpur"
  | "patna"
  | "ahmedabad";

export type CityCategorySlug =
  | "food"
  | "water-drinks"
  | "snacks"
  | "medicines"
  | "chargers-electronics";

export interface CityDef {
  slug: CitySlug;
  name: string;
  state: string;
  stationCodes: string;
  primaryStationSlug: string;
  localNote: string;
  trainSlugs: string[];
}

export interface CityCategoryDef {
  slug: CityCategorySlug;
  title: string;
  shortTitle: string;
  hindiTitle: string;
  summary: string;
  tip: string;
}

export const MAJOR_CITIES: CityDef[] = [
  {
    slug: "mumbai",
    name: "Mumbai",
    state: "Maharashtra",
    stationCodes: "CSMT / MMCT",
    primaryStationSlug: "csmt",
    localNote: "India's busiest western terminus cluster linking Konkan, Gujarat, Delhi, Pune, and South India mail trains.",
    trainSlugs: ["12951-mumbai-tejas-rajdhani-express", "12903-golden-temple-mail"],
  },
  {
    slug: "kolkata",
    name: "Kolkata",
    state: "West Bengal",
    stationCodes: "HWH / SDAH",
    primaryStationSlug: "hwh",
    localNote: "Eastern India gateway serving Rajdhani, Duronto, and long-haul trains toward Delhi, Mumbai, Chennai, and the Northeast.",
    trainSlugs: ["12301-howrah-rajdhani-express", "12313-sealdah-rajdhani-express"],
  },
  {
    slug: "bengaluru",
    name: "Bengaluru",
    state: "Karnataka",
    stationCodes: "SBC / YPR",
    primaryStationSlug: "sbc",
    localNote: "Karnataka's rail capital connecting tech commuters and families across Chennai, Hyderabad, Kochi, Mumbai, and Delhi.",
    trainSlugs: ["12627-karnataka-express", "12431-thiruvananthapuram-rajdhani-express"],
  },
  {
    slug: "chennai",
    name: "Chennai",
    state: "Tamil Nadu",
    stationCodes: "MAS / MS",
    primaryStationSlug: "mas",
    localNote: "Southern trunk terminus handling high-volume Tamil Nadu Express, Rajdhani, Bengaluru, Hyderabad, and Howrah routes.",
    trainSlugs: ["12622-tamil-nadu-express", "12433-chennai-rajdhani-express"],
  },
  {
    slug: "hyderabad",
    name: "Hyderabad",
    state: "Telangana",
    stationCodes: "SC / HYB",
    primaryStationSlug: "sc",
    localNote: "Secunderabad and Hyderabad stations connect Telangana with Delhi, Mumbai, Bengaluru, Chennai, and coastal Andhra.",
    trainSlugs: ["12437-secunderabad-rajdhani-express", "12724-telangana-express"],
  },
  {
    slug: "jaipur",
    name: "Jaipur",
    state: "Rajasthan",
    stationCodes: "JP",
    primaryStationSlug: "jp",
    localNote: "Popular Golden Triangle hub linking Rajasthan with Delhi NCR, Ajmer, Udaipur, Ahmedabad, and Mumbai.",
    trainSlugs: ["12015-ajmer-shatabdi-express", "12413-pooja-superfast-express"],
  },
  {
    slug: "lucknow",
    name: "Lucknow",
    state: "Uttar Pradesh",
    stationCodes: "LKO",
    primaryStationSlug: "lko",
    localNote: "Lucknow Charbagh anchors UP's rail network toward Delhi, Mumbai, Kolkata, Varanasi, and Gorakhpur.",
    trainSlugs: ["12004-lucknow-swarna-shatabdi", "12429-lucknow-new-delhi-ac-sf-express"],
  },
  {
    slug: "kanpur",
    name: "Kanpur",
    state: "Uttar Pradesh",
    stationCodes: "CNB",
    primaryStationSlug: "cnb",
    localNote: "Critical mid-journey junction on the Delhi–Howrah trunk line where hundreds of overnight trains halt daily.",
    trainSlugs: ["12451-shram-shakti-express", "12301-howrah-rajdhani-express"],
  },
  {
    slug: "patna",
    name: "Patna",
    state: "Bihar",
    stationCodes: "PNBE / RJPB",
    primaryStationSlug: "pnbe",
    localNote: "High-demand Bihar rail hub for Sampoorna Kranti, Rajdhani, and pan-India student and family travel.",
    trainSlugs: ["12309-rajendra-nagar-tejas-rajdhani", "12393-sampoorna-kranti-express"],
  },
  {
    slug: "ahmedabad",
    name: "Ahmedabad",
    state: "Gujarat",
    stationCodes: "ADI",
    primaryStationSlug: "adi",
    localNote: "Major Western Railway junction connecting Gujarat to Mumbai, Jaipur, Delhi, Rajkot, and South India.",
    trainSlugs: ["12957-swarna-jayanti-rajdhani-express", "12951-mumbai-tejas-rajdhani-express"],
  },
];

export const CITY_CATEGORIES: CityCategoryDef[] = [
  {
    slug: "food",
    title: "Snacks, Quick Bites & Essentials (Not Full Meals)",
    shortTitle: "Snacks & Quick Bites",
    hindiTitle: "स्नैक्स, चाय व क्विक बाइट्स",
    summary: "We don't deliver full cooked meals or thalis — we focus on packaged snacks (Kurkure, chips, bhujia, Maggi Cuppa, biscuits), sealed drinks, water, OTC care, chargers, and quick bites delivered to your train coach door.",
    tip: "Pre-plan food orders at least 15 minutes before scheduled arrival to avoid rushed platform stops.",
  },
  {
    slug: "water-drinks",
    title: "Water Bottles & Cold Drinks",
    shortTitle: "Water & Drinks",
    hindiTitle: "पानी व कोल्ड ड्रिंक",
    summary: "Sealed Bisleri 1L water bottles, chilled soft drinks, Red Bull, Amul Lassi, Amul Kool, Paper Boat, and Jaljeera.",
    tip: "Always check the factory cap seal on drinking water bottles before opening inside the coach.",
  },
  {
    slug: "snacks",
    title: "Kurkure, Chips, Namkeen & Sweets",
    shortTitle: "Snacks & Namkeen",
    hindiTitle: "कुरकुरे, चिप्स व नमकीन",
    summary: "Dry travel snacks at printed MRP including Kurkure, Lay's, Doritos, Aloo Bhujia, Maggi Cuppa, biscuits, and chocolates.",
    tip: "Sealed dry packs stay fresh through multi-state rides with zero spill risk.",
  },
  {
    slug: "medicines",
    title: "OTC Medicines & First-Aid",
    shortTitle: "Medicines & Care",
    hindiTitle: "दवाइयां व फर्स्ट-एड",
    summary: "Common non-restricted OTC care such as Dolo 650, Electral ORS, Digene, Eno, Saridon, Vicks, Strepsils, Band-Aid, and Odomos.",
    tip: "Always read dosage labels carefully; for urgent medical emergencies on trains, dial Helpline 139.",
  },
  {
    slug: "chargers-electronics",
    title: "Chargers, Power Banks & Earphones",
    shortTitle: "Chargers & Audio",
    hindiTitle: "चार्जर, पावर बैंक व ईयरफोन",
    summary: "USB Type-C cables, fast chargers, power banks, wired earphones, wireless earbuds, and travel adapters.",
    tip: "Berth charging sockets often turn off between 11 PM and 5 AM, so a power bank is essential on overnight trips.",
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

export function getCityCategoryItems(category: CityCategorySlug): SeoItemPage[] {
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
  }
}

export const CITY_MAP = Object.fromEntries(MAJOR_CITIES.map((c) => [c.slug, c])) as Record<CitySlug, CityDef>;
export const CITY_CATEGORY_MAP = Object.fromEntries(CITY_CATEGORIES.map((c) => [c.slug, c])) as Record<CityCategorySlug, CityCategoryDef>;

export const ALL_CITY_COMBOS: Array<{ city: CitySlug; category: CityCategorySlug }> =
  MAJOR_CITIES.flatMap((c) => CITY_CATEGORIES.map((cat) => ({ city: c.slug, category: cat.slug })));
