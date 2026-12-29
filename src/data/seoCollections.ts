export interface TrainCollectionPage {
  slug: string;
  badge: string;
  title: string;
  h1: string;
  description: string;
  intro: string;
  practicalNote: string;
  itemSlugs: string[];
  faqs: { q: string; a: string }[];
}

export const COLLECTION_SEO_PAGES: TrainCollectionPage[] = [
  {
    slug: "under-99-train-essentials",
    badge: "Budget Picks",
    title: "Under ₹99 Train Essentials — Water, Snacks & Daily Basics",
    h1: "Under ₹99 Train Essentials",
    description: "Affordable sealed travel basics under ₹99 for Indian Railways passengers: Bisleri 1L water, Kurkure, Lay's, Maggi Cuppa, biscuits, ORS, Eno, Digene & Band-Aid.",
    intro: "You don't need to overpay at platform stalls. Everyday essentials like sealed water, chips, ORS, and basic OTC care stay priced fairly at printed retail MRP.",
    practicalNote: "Live availability and exact MRP pricing apply at Anand Vihar Terminal (ANVT) daily on railquick.in/app; free delivery unlocks on ₹199+ baskets.",
    itemSlugs: ["bisleri-water-on-train", "kurkure-on-train", "lays-chips-on-train", "maggi-cuppa-on-train", "biscuits-on-train", "ors-electral-on-train", "digene-on-train", "eno-on-train", "band-aid-on-train", "pocket-tissues-on-train", "paper-soap-on-train", "masala-chai-on-train"],
    faqs: [
      { q: "Are these essentials sold at printed MRP?", a: "Yes. Packaged snacks, drinks, and OTC basics are sold at printed retail MRP, with select essentials even discounted slightly below MRP." },
      { q: "Where can I order these right now?", a: "Live coach delivery is open daily at Anand Vihar Terminal (ANVT) via railquick.in/app." },
    ],
  },
  {
    slug: "pure-veg-snacks-food-on-train",
    badge: "100% Vegetarian",
    title: "Pure Veg Snacks & Quick Bites on Train (Not Full Meals)",
    h1: "Pure Veg Snacks & Quick Bites on Train",
    description: "100% vegetarian packaged snacks, cold drinks, essentials & quick bites (not full meals): Kurkure, bhujia, Maggi Cuppa, biscuits, Bisleri water & light cafe bites.",
    intro: "We don't deliver full cooked meals or thalis — we focus on sealed vegetarian snacks, drinks, travel essentials, and quick bites delivered to your coach door.",
    practicalNote: "Hot RailQuick Cafe veg items (samosa, chai, paratha, sandwiches, fries) are live at ANVT; order 15 minutes before arrival.",
    itemSlugs: ["food-on-train", "samosa-on-train", "masala-chai-on-train", "aloo-paratha-on-train", "grilled-sandwich-on-train", "french-fries-on-train", "cold-coffee-on-train", "kurkure-on-train", "aloo-bhujia-on-train", "biscuits-on-train", "soan-papdi-on-train", "bisleri-water-on-train"],
    faqs: [
      { q: "Is RailQuick Cafe vegetarian?", a: "Yes, RailQuick Cafe items listed for ANVT (samosa, chai, aloo paratha, grilled veg sandwich, fries, cold coffee) are vegetarian." },
      { q: "Can I add sealed water with my snack order?", a: "Yes, add Bisleri 1L water, Amul Lassi, or Paper Boat alongside your food order in one handoff." },
    ],
  },
  {
    slug: "jain-satvik-train-travel-essentials",
    badge: "Light & Simple",
    title: "Jain & Satvik Friendly Packaged Basics for Train Journeys",
    h1: "Jain & Satvik Friendly Train Travel Essentials",
    description: "Plain sealed snacks, dairy drinks, water, and hygiene essentials suitable for travelers avoiding onion, garlic, or heavy pantry meals on Indian Railways.",
    intro: "When traveling without onion or garlic, always read ingredient labels before eating. Simple sealed staples like plain biscuits, milk drinks, chocolate, water, and fresh hygiene wipes keep journeys predictable.",
    practicalNote: "RailQuick Cafe does not guarantee dedicated Jain kitchen segregation yet — double-check labels on packaged items and verify ingredients before ordering.",
    itemSlugs: ["bisleri-water-on-train", "amul-lassi-on-train", "amul-kool-on-train", "paper-boat-on-train", "biscuits-on-train", "dairy-milk-on-train", "soan-papdi-on-train", "wet-wipes-on-train", "dettol-sanitizer-on-train", "pocket-tissues-on-train"],
    faqs: [
      { q: "Does RailQuick operate a separate Jain kitchen?", a: "Not currently. We recommend choosing clearly labeled sealed vegetarian staples and checking the pack ingredient list before consuming." },
      { q: "What sealed drinks travel cleanly?", a: "Bisleri 1L water, Amul Lassi, Amul Kool, and Paper Boat packs stay sealed and easy to carry on your berth." },
    ],
  },
  {
    slug: "group-family-train-order",
    badge: "Families & Groups",
    title: "Family & Group Train Essentials — Water, Snacks & Kids Care",
    h1: "Family & Group Train Orders",
    description: "Traveling with parents, kids, or friends? Stock sealed water packs, family snacks, OTC basics, baby diapers, wipes, and hot cafe bites in one coach handoff.",
    intro: "Coordinating food and water for 5 to 20 travelers across multiple berths wastes platform stops. Grouping everything under one coach and berth makes handoffs faster and calmer.",
    practicalNote: "For orders ₹199+, delivery at ANVT is free. Enter your primary seat/coach number and keep phone notifications on before arrival.",
    itemSlugs: ["bisleri-water-on-train", "kurkure-on-train", "lays-chips-on-train", "doritos-on-train", "aloo-bhujia-on-train", "biscuits-on-train", "baby-diapers-on-train", "baby-wipes-on-train", "dolo-650-on-train", "ors-electral-on-train", "samosa-on-train", "cold-drink-on-train"],
    faqs: [
      { q: "Can one order serve multiple adjacent berths?", a: "Yes. Place the order under your main coach and seat number so the runner hands everything cleanly in one sealed bag." },
      { q: "What do parents order most?", a: "Sealed Bisleri 1L bottles, Pampers diapers, gentle wet wipes, snacks, and basic OTC items like ORS and Band-Aid." },
    ],
  },
  {
    slug: "overnight-train-kit",
    badge: "Sleep Comfort",
    title: "Overnight Train Comfort & Essentials Kit",
    h1: "Overnight Train Essentials Kit",
    description: "Everything forgotten before an overnight Sleeper or AC run: water, power bank, USB Type-C cable, neck pillow, eye mask, toothbrush kit & OTC care.",
    intro: "Most overnight stress comes from small missing items — a dead phone after 11 PM, dry throat at 2 AM, or no tissues after dinner.",
    practicalNote: "Many Indian Railways trains switch off berth sockets between 11 PM and 5 AM. A charged power bank solves late-night anxiety.",
    itemSlugs: ["bisleri-water-on-train", "power-bank-on-train", "usb-type-c-charger-on-train", "neck-pillow-on-train", "eye-mask-on-train", "blanket-on-train", "toothbrush-on-train", "toothpaste-on-train", "wet-wipes-on-train", "dolo-650-on-train", "digene-on-train", "earplugs-on-train"],
    faqs: [
      { q: "Are blankets live at ANVT?", a: "Travel blankets can be requested in the app for upcoming rollouts, while water, cables, power banks, wet wipes, toothbrush kits, and OTC care are live today." },
      { q: "Why pack earplugs and eye masks?", a: "Hallway lights and late-night station announcements wake light sleepers in both Sleeper and 3AC coaches." },
    ],
  },
  {
    slug: "summer-heat-hydration-kit",
    badge: "Summer Travel",
    title: "Summer Train Hydration & Cooling Essentials",
    h1: "Summer Heat & Hydration Kit for Trains",
    description: "Beat Indian summer train heat with chilled sealed Bisleri water, Electral ORS, Amul Lassi, Jaljeera, cold drinks, wet wipes & deodorant.",
    intro: "May–June afternoon halts across Rajasthan, UP, MP, and Central India drain energy fast, especially in Sleeper and non-AC coaches.",
    practicalNote: "Keep sealed water and oral hydration salts close at hand before the train passes midday stretches like Kota, Jhansi, Nagpur, or Jaipur.",
    itemSlugs: ["bisleri-water-on-train", "mineral-water-on-train", "ors-electral-on-train", "amul-lassi-on-train", "amul-kool-on-train", "jaljeera-on-train", "paper-boat-on-train", "diet-coke-on-train", "thums-up-on-train", "sprite-on-train", "wet-wipes-on-train", "deodorant-on-train"],
    faqs: [
      { q: "Should I buy loose water on platforms in summer?", a: "Always pick factory-sealed water bottles and verify the cap ring is unbroken before drinking." },
      { q: "Does Electral ORS help on long hot rides?", a: "Yes, ORS mixed into sealed drinking water helps replace electrolytes during hot daytime journeys." },
    ],
  },
  {
    slug: "monsoon-train-essentials",
    badge: "Monsoon Ready",
    title: "Monsoon Train Travel Kit — Hygiene, Dry Snacks & Care",
    h1: "Monsoon Train Essentials Kit",
    description: "Rain-season train essentials: Dettol hand sanitizer, antibacterial wet wipes, paper soap, Odomos mosquito repellent, dry snacks & hot masala chai.",
    intro: "Wet station platforms and humid coaches increase germ exposure and mosquito trouble during July–September rail travel.",
    practicalNote: "Stick to sealed dry snacks and keep a backup packet of wipes and sanitizer inside your side pouch rather than checked bags.",
    itemSlugs: ["dettol-sanitizer-on-train", "wet-wipes-on-train", "paper-soap-on-train", "toilet-seat-spray-on-train", "odomos-on-train", "pocket-tissues-on-train", "biscuits-on-train", "masala-chai-on-train", "samosa-on-train", "dolo-650-on-train"],
    faqs: [
      { q: "Why pack Odomos on monsoon trains?", a: "Open-window Sleeper coaches and slower outer-signal halts draw mosquitoes quickly during rainy nights." },
      { q: "Are wet wipes and sanitizer live at ANVT?", a: "Yes, both are live daily at ANVT at printed retail MRP." },
    ],
  },
  {
    slug: "winter-fog-delay-kit",
    badge: "Winter Delays",
    title: "Winter & Fog-Delay Train Kit — Warm Care & Essentials",
    h1: "Winter & Fog-Delay Train Kit",
    description: "Prepare for chilly North India train delays: Vicks VapoRub, Strepsils, Nasoclear, hot masala chai, Maggi Cuppa, neck pillow & power bank.",
    intro: "Between December and February, dense fog routinely adds 2 to 8 hours to trains entering Delhi, Kanpur, Lucknow, Amritsar, and Patna.",
    practicalNote: "Track live delay minutes at railquick.in/check-train so you can plan snacks, hot tea, and battery backup calmly.",
    itemSlugs: ["vicks-vaporub-on-train", "strepsils-on-train", "nasoclear-on-train", "masala-chai-on-train", "maggi-cuppa-on-train", "blanket-on-train", "neck-pillow-on-train", "power-bank-on-train", "pocket-tissues-on-train", "dolo-650-on-train"],
    faqs: [
      { q: "Does RailQuick adjust delivery when fog delays my train?", a: "Yes, runner timing follows live arrival status instead of just the printed timetable." },
      { q: "What OTC care helps most in winter AC coaches?", a: "Vicks VapoRub, Strepsils lozenges, Nasoclear saline drops, and pocket tissues cover dry air and mild cold symptoms." },
    ],
  },
  {
    slug: "solo-women-hygiene-kit",
    badge: "Discreet Care",
    title: "Solo Women Train Hygiene & Travel Safety Kit",
    h1: "Women's Hygiene & Travel Essentials on Train",
    description: "Discreetly packed train hygiene essentials for women: Whisper sanitary pads, toilet seat spray, wet wipes, paper soap, sanitizer & luggage lock.",
    intro: "Unexpected period starts or messy washrooms shouldn't ruin a long train trip. Every personal care item is handed over discreetly in a sealed kraft bag.",
    practicalNote: "For any safety, harassment, or medical emergency on Indian Railways, dial official Helpline 139 immediately (available 24/7).",
    itemSlugs: ["sanitary-pads-on-train", "toilet-seat-spray-on-train", "wet-wipes-on-train", "paper-soap-on-train", "dettol-sanitizer-on-train", "pocket-tissues-on-train", "luggage-lock-on-train", "dolo-650-on-train", "power-bank-on-train", "bisleri-water-on-train"],
    faqs: [
      { q: "Are sanitary pads delivered discreetly?", a: "Yes. All hygiene and period-care orders arrive in sealed, opaque brown kraft packaging." },
      { q: "Which helpline works for safety emergencies on trains?", a: "Always dial 139 — Indian Railways' official 24/7 security and medical helpline." },
    ],
  },
  {
    slug: "student-exam-travel-kit",
    badge: "Student Travel",
    title: "Student & Exam Travel Train Kit — Power, Snacks & Focus",
    h1: "Student & Exam Travel Essentials",
    description: "Heading out for exams, college, or placements? Pack fast Type-C chargers, power banks, earphones, Red Bull, coffee, snacks & quick headache relief.",
    intro: "Students traveling overnight for exams or interviews need charged phones for admit cards and maps, calm rest, and affordable snacks without platform guesswork.",
    practicalNote: "All packaged essentials stay priced at printed retail MRP — no surge markups during exam weekends.",
    itemSlugs: ["usb-type-c-charger-on-train", "power-bank-on-train", "earphones-on-train", "earbuds-on-train", "red-bull-on-train", "cold-coffee-on-train", "maggi-cuppa-on-train", "kurkure-on-train", "dolo-650-on-train", "saridon-on-train", "bisleri-water-on-train", "wet-wipes-on-train"],
    faqs: [
      { q: "Can I order a USB Type-C cable or earphones at ANVT?", a: "Yes, cables, power banks, and wired earphones are live daily at Anand Vihar Terminal (ANVT)." },
      { q: "What if I get a headache right before an exam journey?", a: "Dolo 650, Saridon, and Electral ORS are sealed OTC options live at ANVT; read dosage labels before use." },
    ],
  },
];

export const COLLECTION_SEO_MAP = Object.fromEntries(COLLECTION_SEO_PAGES.map((c) => [c.slug, c]));
export const ALL_COLLECTION_SEO_SLUGS = COLLECTION_SEO_PAGES.map((c) => c.slug);
