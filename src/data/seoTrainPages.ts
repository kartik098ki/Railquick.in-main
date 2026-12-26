export interface TrainSeoPage {
  slug: string;
  number: string;
  name: string;
  route: string;
  type: string;
  primaryHub: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  answerFirst: string;
  recommendedSlugs: string[];
  faqs: { q: string; a: string }[];
  keywords: string[];
}

const RAW_TRAINS: Array<[string, string, string, string, string]> = [
  ["12301", "Howrah Rajdhani Express", "Howrah (HWH) – New Delhi (NDLS)", "Rajdhani", "NDLS"],
  ["12302", "New Delhi – Howrah Rajdhani Express", "New Delhi (NDLS) – Howrah (HWH)", "Rajdhani", "NDLS"],
  ["12951", "Mumbai Tejas Rajdhani Express", "Mumbai Central (MMCT) – New Delhi (NDLS)", "Rajdhani", "NDLS"],
  ["12952", "New Delhi – Mumbai Tejas Rajdhani", "New Delhi (NDLS) – Mumbai Central (MMCT)", "Rajdhani", "NDLS"],
  ["12309", "Rajendra Nagar Tejas Rajdhani", "Patna (RJPB) – New Delhi (NDLS)", "Rajdhani", "NDLS"],
  ["12313", "Sealdah Rajdhani Express", "Sealdah (SDAH) – New Delhi (NDLS)", "Rajdhani", "NDLS"],
  ["12423", "Dibrugarh Rajdhani Express", "Dibrugarh (DBRG) – New Delhi (NDLS)", "Rajdhani", "NDLS"],
  ["12425", "Jammu Rajdhani Express", "New Delhi (NDLS) – Jammu Tawi (JAT)", "Rajdhani", "NDLS"],
  ["12431", "Thiruvananthapuram Rajdhani Express", "Trivandrum (TVC) – H. Nizamuddin (NZM)", "Rajdhani", "NZM"],
  ["12433", "Chennai Rajdhani Express", "Chennai (MAS) – H. Nizamuddin (NZM)", "Rajdhani", "NZM"],
  ["12437", "Secunderabad Rajdhani Express", "Secunderabad (SC) – H. Nizamuddin (NZM)", "Rajdhani", "NZM"],
  ["12453", "Ranchi Rajdhani Express", "Ranchi (RNC) – New Delhi (NDLS)", "Rajdhani", "NDLS"],
  ["12429", "Lucknow – New Delhi AC SF Express", "Lucknow (LKO) – New Delhi (NDLS)", "AC Superfast", "NDLS"],
  ["12957", "Swarna Jayanti Rajdhani Express", "Ahmedabad (ADI) – New Delhi (NDLS)", "Rajdhani", "NDLS"],
  ["22436", "Varanasi – New Delhi Vande Bharat", "Varanasi (BSB) – New Delhi (NDLS)", "Vande Bharat", "NDLS"],
  ["22416", "New Delhi – Varanasi Vande Bharat", "New Delhi (NDLS) – Varanasi (BSB)", "Vande Bharat", "NDLS"],
  ["22447", "Amb Andaura Vande Bharat Express", "New Delhi (NDLS) – Amb Andaura (AADR)", "Vande Bharat", "NDLS"],
  ["20171", "Rani Kamalapati Vande Bharat", "Rani Kamalapati (RKMP) – H. Nizamuddin (NZM)", "Vande Bharat", "NZM"],
  ["12002", "Bhopal Shatabdi Express", "New Delhi (NDLS) – Rani Kamalapati (RKMP)", "Shatabdi", "NDLS"],
  ["12004", "Lucknow Swarna Shatabdi", "New Delhi (NDLS) – Lucknow (LKO)", "Shatabdi", "NDLS"],
  ["12012", "Kalka Shatabdi Express", "Kalka (KLK) – New Delhi (NDLS)", "Shatabdi", "NDLS"],
  ["12015", "Ajmer Shatabdi Express", "New Delhi (NDLS) – Ajmer (AII)", "Shatabdi", "NDLS"],
  ["12801", "Purushottam Express", "Puri (PURI) – New Delhi (NDLS)", "Superfast", "NDLS / ANVT"],
  ["12802", "Purushottam Express (Down)", "New Delhi (NDLS) – Puri (PURI)", "Superfast", "NDLS / ANVT"],
  ["12505", "North East Express", "Kamakhya (KYQ) – Anand Vihar Terminal (ANVT)", "Superfast", "ANVT"],
  ["12487", "Seemanchal Express", "Jogbani (JBN) – Anand Vihar Terminal (ANVT)", "Superfast", "ANVT"],
  ["12367", "Vikramshila Express", "Bhagalpur (BGP) – Anand Vihar Terminal (ANVT)", "Superfast", "ANVT"],
  ["12561", "Swatantrata Senani Express", "Jaynagar (JYG) – New Delhi (NDLS)", "Superfast", "NDLS"],
  ["12393", "Sampoorna Kranti Express", "Rajendra Nagar (RJPB) – New Delhi (NDLS)", "Superfast", "NDLS"],
  ["12565", "Bihar Sampark Kranti Express", "Darbhanga (DBG) – New Delhi (NDLS)", "Superfast", "NDLS"],
  ["12553", "Vaishali Superfast Express", "Saharsa (SHC) – New Delhi (NDLS)", "Superfast", "NDLS"],
  ["12555", "Gorakhdham Superfast Express", "Gorakhpur (GKP) – Bathinda (BTI) via Delhi", "Superfast", "NDLS"],
  ["12559", "Shiv Ganga Express", "Banaras (BSBS) – New Delhi (NDLS)", "Superfast", "NDLS"],
  ["12417", "Prayagraj Express", "Prayagraj (PRYJ) – New Delhi (NDLS)", "Superfast", "NDLS"],
  ["12419", "Gomti Express", "Lucknow (LKO) – New Delhi (NDLS)", "Superfast", "NDLS"],
  ["12451", "Shram Shakti Express", "Kanpur Central (CNB) – New Delhi (NDLS)", "Superfast", "NDLS"],
  ["12275", "Prayagraj Humsafar Express", "Prayagraj (PRYJ) – New Delhi (NDLS)", "Humsafar", "NDLS"],
  ["12397", "Mahabodhi Express", "Gaya (GAYA) – New Delhi (NDLS)", "Superfast", "NDLS"],
  ["12581", "Banaras Superfast Express", "Banaras (BSBS) – New Delhi (NDLS)", "Superfast", "NDLS"],
  ["12225", "Kaifiyat Express", "Azamgarh (AMH) – Old Delhi (DLI)", "Superfast", "DLI"],
  ["12557", "Sapt Kranti Express", "Muzaffarpur (MFP) – Anand Vihar Terminal (ANVT)", "Superfast", "ANVT"],
  ["22433", "GCT – ANVT Superfast Express", "Ghazipur City (GCT) – Anand Vihar Terminal (ANVT)", "Superfast", "ANVT"],
  ["12877", "Ranchi Garib Rath Express", "Ranchi (RNC) – New Delhi (NDLS)", "Garib Rath", "NDLS"],
  ["15035", "Uttarakhand Sampark Kranti", "Old Delhi (DLI) – Kathgodam (KGM)", "Sampark Kranti", "DLI"],
  ["12413", "Pooja Superfast Express", "Ajmer (AII) – Jammu Tawi (JAT) via Delhi", "Superfast", "DLI"],
  ["12626", "Kerala Superfast Express", "New Delhi (NDLS) – Thiruvananthapuram (TVC)", "Superfast", "NDLS"],
  ["12622", "Tamil Nadu Express", "New Delhi (NDLS) – Chennai Central (MAS)", "Superfast", "NDLS"],
  ["12724", "Telangana Express", "New Delhi (NDLS) – Hyderabad (HYB)", "Superfast", "NDLS"],
  ["12627", "Karnataka Express", "Bengaluru (SBC) – New Delhi (NDLS)", "Superfast", "NDLS"],
  ["12903", "Golden Temple Mail", "Mumbai Central (MMCT) – Amritsar (ASR)", "Mail / SF", "NZM"],
];

export const TRAIN_SEO_PAGES: TrainSeoPage[] = RAW_TRAINS.map(
  ([number, name, route, type, primaryHub]) => {
    const slugName = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const slug = `${number}-${slugName}`;
    const isAnvt = primaryHub.includes("ANVT");
    const isChairCar = type === "Vande Bharat" || type === "Shatabdi";

    const recommendedSlugs = isChairCar
      ? [
          "usb-type-c-charger-on-train",
          "earphones-on-train",
          "neck-pillow-on-train",
          "cold-coffee-on-train",
          "bisleri-water-on-train",
          "wet-wipes-on-train",
        ]
      : [
          "bisleri-water-on-train",
          "usb-type-c-charger-on-train",
          "power-bank-on-train",
          "dolo-650-on-train",
          "kurkure-on-train",
          "dettol-sanitizer-on-train",
          "blanket-on-train",
          "food-on-train",
        ];

    return {
      slug,
      number,
      name,
      route,
      type,
      primaryHub,
      h1: `${number} ${name} — Live Status, Essentials & Seat Delivery`,
      metaTitle: `${number} ${name} — Live Status, Food & Essentials Delivery | RailQuick`,
      metaDescription: `Track ${number} ${name} (${route}) live status & PNR free on RailQuick. Order water, chargers, medicines, snacks & hygiene essentials — ${isAnvt ? "check ANVT live delivery" : "join waitlist for upcoming hubs"}.`,
      answerFirst: `${number} ${name} runs on the ${route} corridor (${type}). Check its live running status, delay, and exact coach position 24/7 at railquick.in/check-train. ${
        isAnvt
          ? "Whenever this train passes through Anand Vihar Terminal (ANVT), passengers can order 54+ essentials and RailQuick Cafe items straight to their seat on railquick.in/app."
          : `Always verify your live halts in railquick.in/app — on-seat delivery is live at Anand Vihar Terminal (ANVT) right now, with ${primaryHub} on the upcoming rollout waitlist.`
      }`,
      recommendedSlugs,
      faqs: [
        {
          q: `How do I track ${number} ${name} live running status?`,
          a: `Open railquick.in/check-train and enter train number ${number} to see live station progress, delays, and upcoming halts.`,
        },
        {
          q: `Can I order water, medicine, chargers, or snacks on train ${number}?`,
          a: isAnvt
            ? `Yes — confirm your train halts at Anand Vihar Terminal (ANVT) inside railquick.in/app to order sealed Bisleri water, USB Type-C chargers, Dolo 650, ORS, Kurkure, hygiene care, and cafe snacks right to your seat.`
            : `Live tracking & PNR lookup are active 24/7. Enter your PNR inside railquick.in/app to confirm whether your journey passes through ANVT (where delivery is live today) or request priority launch for ${primaryHub}.`,
        },
        {
          q: `Is this an official IRCTC or Indian Railways page for train ${number}?`,
          a: `No. RailQuick is an independent passenger-convenience platform. Always verify official ticketing and emergency help via IRCTC / Helpline 139.`,
        },
      ],
      keywords: [
        `${number} live running status`,
        `${number} ${name.toLowerCase()}`,
        `${number} food delivery`,
        `${number} essentials delivery`,
        `order medicine charger water on ${number}`,
        `${name.toLowerCase()} seat delivery`,
        `${number} pnr status`,
        "railquick",
      ],
    };
  }
);

export const TRAIN_SEO_MAP = Object.fromEntries(TRAIN_SEO_PAGES.map((t) => [t.slug, t]));
export const ALL_TRAIN_SEO_SLUGS = TRAIN_SEO_PAGES.map((t) => t.slug);
