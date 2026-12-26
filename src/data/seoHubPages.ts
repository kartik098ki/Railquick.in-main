export interface StationSeoPage {
  slug: string;
  code: string;
  name: string;
  city: string;
  state: string;
  status: "live" | "coming-soon";
  routes: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  answerFirst: string;
  popularItems: string[];
  tips: string[];
  faqs: { q: string; a: string }[];
  keywords: string[];
}

export interface GuideSeoPage {
  slug: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  badge: string;
  answerFirst: string;
  sections: { heading: string; bullets: string[]; body: string }[];
  faqs: { q: string; a: string }[];
  keywords: string[];
  relatedOrderSlugs: string[];
}

const RAW_STATIONS: Array<{
  code: string;
  name: string;
  city: string;
  state: string;
  status: "live" | "coming-soon";
  routes: string;
}> = [
  { code: "ANVT", name: "Anand Vihar Terminal", city: "New Delhi", state: "Delhi NCR", status: "live", routes: "Eastern UP, Bihar, Jharkhand, West Bengal, Assam & Uttarakhand Express / Vande Bharat trains" },
  { code: "NDLS", name: "New Delhi Railway Station", city: "New Delhi", state: "Delhi NCR", status: "coming-soon", routes: "Pan-India Rajdhani, Shatabdi, Vande Bharat, Duronto & Superfast corridors" },
  { code: "NZM", name: "Hazrat Nizamuddin Railway Station", city: "New Delhi", state: "Delhi NCR", status: "coming-soon", routes: "Mumbai, Bengaluru, Hyderabad, Chennai, Kerala, Goa & Central India Rajdhani/SF" },
  { code: "DLI", name: "Old Delhi Junction", city: "Delhi", state: "Delhi NCR", status: "coming-soon", routes: "Punjab, Himachal, Uttarakhand, Rajasthan, UP & Bihar routes" },
  { code: "DEE", name: "Delhi Sarai Rohilla", city: "Delhi", state: "Delhi NCR", status: "coming-soon", routes: "Jaipur, Jodhpur, Udaipur, Ajmer, Ahmedabad & Western India routes" },
  { code: "DEC", name: "Delhi Cantt", city: "New Delhi", state: "Delhi NCR", status: "coming-soon", routes: "Gurgaon, Rewari, Jaipur, Ajmer & Western Express trains" },
  { code: "GZB", name: "Ghaziabad Junction", city: "Ghaziabad", state: "Uttar Pradesh", status: "coming-soon", routes: "Delhi–Kanpur–Lucknow–Patna–Howrah high-density rail corridor" },
  { code: "CNB", name: "Kanpur Central", city: "Kanpur", state: "Uttar Pradesh", status: "coming-soon", routes: "Major Howrah–Delhi trunk line halt for Rajdhani, Shatabdi & Superfast trains" },
  { code: "LKO", name: "Lucknow Charbagh", city: "Lucknow", state: "Uttar Pradesh", status: "coming-soon", routes: "UP capital hub linking Delhi, Mumbai, Kolkata, Varanasi & Gorakhpur" },
  { code: "PRYJ", name: "Prayagraj Junction", city: "Prayagraj", state: "Uttar Pradesh", status: "coming-soon", routes: "Delhi–Howrah trunk line, Varanasi, Patna, Mumbai & South corridors" },
  { code: "BSB", name: "Varanasi Junction", city: "Varanasi", state: "Uttar Pradesh", status: "coming-soon", routes: "Vande Bharat, Shiv Ganga, Kashi Vishwanath & Eastern India trains" },
  { code: "DDU", name: "Pt. Deen Dayal Upadhyaya Jn", city: "Mughalsarai", state: "Uttar Pradesh", status: "coming-soon", routes: "24x7 Delhi–Patna–Howrah & Northeast junction halt" },
  { code: "PNBE", name: "Patna Junction", city: "Patna", state: "Bihar", status: "coming-soon", routes: "Sampoorna Kranti, Rajdhani, Vikramshila & pan-India express hub" },
  { code: "HWH", name: "Howrah Junction", city: "Kolkata", state: "West Bengal", status: "coming-soon", routes: "Eastern India gateway connecting Delhi, Mumbai, Chennai & Northeast" },
  { code: "JP", name: "Jaipur Junction", city: "Jaipur", state: "Rajasthan", status: "coming-soon", routes: "Delhi–Jaipur Vande Bharat, Double Decker, Ajmer & Western routes" },
  { code: "AGC", name: "Agra Cantt", city: "Agra", state: "Uttar Pradesh", status: "coming-soon", routes: "Gatimaan, Vande Bharat, Shatabdi & Delhi–Mumbai/South trunk route" },
  { code: "GWL", name: "Gwalior Junction", city: "Gwalior", state: "Madhya Pradesh", status: "coming-soon", routes: "Delhi–Bhopal–Mumbai–Chennai North-South main corridor" },
  { code: "BPL", name: "Bhopal Junction", city: "Bhopal", state: "Madhya Pradesh", status: "coming-soon", routes: "Central India hub on Delhi–Mumbai & Delhi–Chennai trunk lines" },
  { code: "CSMT", name: "Chhatrapati Shivaji Maharaj Terminus", city: "Mumbai", state: "Maharashtra", status: "coming-soon", routes: "Konkan, Pune, Nagpur, Delhi, Hyderabad & South India trains" },
  { code: "MMCT", name: "Mumbai Central", city: "Mumbai", state: "Maharashtra", status: "coming-soon", routes: "Mumbai Tejas Rajdhani, Shatabdi, Gujarat & North India routes" },
  { code: "PUNE", name: "Pune Junction", city: "Pune", state: "Maharashtra", status: "coming-soon", routes: "Mumbai, Delhi, Bengaluru, Hyderabad & Goa express routes" },
  { code: "ADI", name: "Ahmedabad Junction", city: "Ahmedabad", state: "Gujarat", status: "coming-soon", routes: "Gujarat hub for Mumbai, Delhi, Jaipur, Rajkot & South trains" },
  { code: "SBC", name: "KSR Bengaluru City", city: "Bengaluru", state: "Karnataka", status: "coming-soon", routes: "South India gateway for Chennai, Hyderabad, Mumbai, Delhi & Kerala" },
  { code: "MAS", name: "MGR Chennai Central", city: "Chennai", state: "Tamil Nadu", status: "coming-soon", routes: "Tamil Nadu Express, GT, Kerala, Bengaluru, Hyderabad & Kolkata routes" },
];

export const STATION_SEO_PAGES: StationSeoPage[] = RAW_STATIONS.map((st) => {
  const isLive = st.status === "live";
  const slug = st.code.toLowerCase();
  return {
    slug,
    code: st.code,
    name: st.name,
    city: st.city,
    state: st.state,
    status: st.status,
    routes: st.routes,
    h1: `${st.name} (${st.code}) Train Seat Delivery & Essentials`,
    metaTitle: isLive
      ? `${st.name} (${st.code}) — Live 10-Min Train Seat Delivery | RailQuick`
      : `${st.name} (${st.code}) — Train Essentials Delivery (Coming Soon) | RailQuick`,
    metaDescription: isLive
      ? `LIVE NOW at ${st.name} (${st.code}): Order sealed water, chargers, OTC medicines, Kurkure, hygiene & RailQuick Cafe straight to your train seat at 100% MRP.`
      : `Track live trains and PNR at ${st.name} (${st.code}) 24/7 on RailQuick. Join 1.30L+ passengers on the waitlist for on-seat essentials delivery in ${st.city}.`,
    answerFirst: isLive
      ? `RailQuick is LIVE RIGHT NOW at ${st.name} (${st.code}), ${st.city}. Enter your 10-digit PNR or 5-digit train number on railquick.in/app to order sealed Bisleri water, USB Type-C chargers, power banks, OTC medicines (Dolo 650, ORS, Digene), snacks (Kurkure, Lay's), hygiene care, and hot RailQuick Cafe items directly to your coach seat.`
      : `Live PNR checks and live train running status are active 24/7 for ${st.name} (${st.code}), ${st.city}. On-seat delivery of travel essentials, medicines, chargers, hygiene items, and snacks at ${st.code} is marked Coming Soon — join the 1.30L+ passenger waitlist on RailQuick so we prioritize ${st.city} next.`,
    popularItems: [
      "bisleri-water-on-train",
      "usb-type-c-charger-on-train",
      "dolo-650-on-train",
      "kurkure-on-train",
      "dettol-sanitizer-on-train",
      "sanitary-pads-on-train",
      "baby-diapers-on-train",
      "food-on-train",
    ],
    tips: [
      `Always verify your platform and coach position on railquick.in/check-train before ${st.code} arrival.`,
      `Keep Coach (e.g., B2, S5) and Berth number ready when ordering or requesting items.`,
      `RailQuick syncs with live train delays automatically — no missed handoffs on late arrivals.`,
      `For medical or security emergencies at ${st.code}, immediately dial Indian Railways Helpline 139.`,
    ],
    faqs: [
      {
        q: `Is RailQuick delivery live at ${st.name} (${st.code})?`,
        a: isLive
          ? `Yes! ${st.name} (${st.code}) is currently LIVE on RailQuick (railquick.in/app) with 54+ essentials and RailQuick Cafe.`
          : `Live PNR and live train status work 24/7 for ${st.code}. On-seat essentials delivery is Coming Soon — join our waitlist at railquick.in/#download.`,
      },
      {
        q: `Which trains pass through ${st.name} (${st.code})?`,
        a: `${st.code} serves ${st.routes}.`,
      },
      {
        q: `What items can passengers request or order at ${st.code}?`,
        a: `Water bottles, USB Type-C chargers, power banks, earphones, OTC medicines (Dolo 650, ORS, Digene, Eno, Vicks, Band-Aid), Kurkure, Lay's, baby diapers, sanitary pads, wet wipes, sanitizer, and cafe snacks.`,
      },
    ],
    keywords: [
      `${st.code.toLowerCase()} railway station delivery`,
      `${st.name.toLowerCase()} train essentials`,
      `order water medicine charger at ${st.code.toLowerCase()}`,
      `${st.city.toLowerCase()} railway station quick delivery`,
      `train food delivery ${st.code.toLowerCase()}`,
      `10 minute delivery ${st.code.toLowerCase()}`,
      "railquick",
    ],
  };
});

export const STATION_SEO_MAP = Object.fromEntries(STATION_SEO_PAGES.map((s) => [s.slug, s]));
export const ALL_STATION_SEO_SLUGS = STATION_SEO_PAGES.map((s) => s.slug);

export const GUIDE_SEO_PAGES: GuideSeoPage[] = [
  {
    slug: "10-minute-quick-delivery-on-train-india",
    h1: "10-Minute Quick Delivery on Trains in India — How RailQuick Works",
    metaTitle: "10-Minute Quick Delivery on Train India | RailQuick",
    metaDescription: "How 10-minute quick commerce works inside running Indian Railways trains. Live at ANVT with sealed water, chargers, medicines, snacks & hygiene at 100% MRP.",
    badge: "Quick Commerce Guide",
    answerFirst: "RailQuick brings 10-minute quick-commerce convenience exclusively to Indian Railways passengers. Verified runners stage sealed essentials near your exact coach position based on live train tracking and deliver straight to your seat during the scheduled station halt (live now at Anand Vihar Terminal, ANVT).",
    sections: [
      { heading: "Why Normal Quick-Commerce Apps Don't Work on Trains", body: "Street delivery riders cannot enter railway platforms, match shifting coach positions, or time moving trains. RailQuick solves this with live PNR sync, station-side inventory, and runner handoffs timed 15 minutes before arrival.", bullets: ["Live train delay adjustment", "Exact coach & berth handoff", "Zero platform rush or missed trains", "100% printed retail MRP on packaged items"] },
      { heading: "Categories Available Today at ANVT", body: "Order sealed water, cold drinks, snacks, OTC first-aid, fast charging cables, power banks, earphones, baby care, sanitary pads, wet wipes, and hot RailQuick Cafe items.", bullets: ["54+ live catalog items", "600+ real coach deliveries validated in 5 days", "1.30L+ passengers on waitlist"] },
    ],
    faqs: [
      { q: "Where is 10-minute train delivery live today?", a: "Service is live right now at Anand Vihar Terminal (ANVT) in New Delhi, with NDLS, NZM, DLI, and DEE launching next." },
      { q: "Is there any markup above MRP?", a: "Packaged essentials are sold at fair printed MRP (with select essentials even slightly below MRP)." },
    ],
    keywords: ["10 minute train delivery", "quick commerce on trains india", "blinkit for trains", "zepto for trains", "instant delivery indian railways"],
    relatedOrderSlugs: ["bisleri-water-on-train", "usb-type-c-charger-on-train", "dolo-650-on-train", "kurkure-on-train"],
  },
  {
    slug: "quick-commerce-indian-railways-guide",
    h1: "Quick Commerce for Indian Railways — Essentials vs Food Apps",
    metaTitle: "Quick Commerce on Indian Railways: Blinkit/Zepto Alternative for Trains | RailQuick",
    metaDescription: "Looking for Blinkit or Zepto inside a running train? Compare how RailQuick delivers everyday essentials, medicines, chargers & cafe snacks to your berth.",
    badge: "Trending • Comparison",
    answerFirst: "Standard city apps like Blinkit, Zepto, or Instamart deliver to home addresses, not moving train berths. RailQuick is built specifically for Indian Railways — combining live PNR tracking, station-halt timing, OTC first-aid, chargers, hygiene, snacks, and cafe items delivered straight to your seat.",
    sections: [
      { heading: "Built Around Train Halts, Not Street Pins", body: "Every order maps to your train number, coach code (like B2 or S5), seat number, and real-time ETA.", bullets: ["15-minute pre-arrival prep window", "Automatic adjustment for late trains", "Discreet hygiene & period-care packaging"] },
    ],
    faqs: [
      { q: "Does Blinkit or Zepto deliver inside a running train?", a: "No, city quick-commerce riders don't have berth-side train timing or platform workflows. RailQuick is purpose-built for Indian Railways halts." },
    ],
    keywords: ["blinkit in train", "zepto in train", "instamart railway station", "quick commerce trains india", "railquick vs food apps"],
    relatedOrderSlugs: ["charger-on-train", "medicine-on-train", "wet-wipes-on-train", "kurkure-on-train"],
  },
  {
    slug: "how-to-order-food-on-train",
    h1: "How to Order Food & Hot Snacks on a Train Seat",
    metaTitle: "How to Order Food & Hot Snacks on Train (ANVT Cafe) | RailQuick",
    metaDescription: "Complete guide to ordering fresh veg samosa, masala chai, aloo paratha, sandwiches, cold coffee & packaged snacks on your train berth at ANVT.",
    badge: "Train Food Guide",
    answerFirst: "To order fresh snacks and drinks on a train passing through Anand Vihar Terminal (ANVT), open railquick.in/app, enter your PNR or train number, switch to RailQuick Cafe, pick hot samosa, chai, paratha, or sandwiches, and receive straight at your coach seat during the scheduled halt.",
    sections: [
      { heading: "Ordering Checklist for Hot Food", body: "Place your order at least 15 minutes before scheduled arrival at ANVT so preparation and coach staging finish smoothly.", bullets: ["Verify coach and seat number twice", "Add sealed Bisleri 1L water or wet wipes", "Check live arrival time in-app if delayed"] },
    ],
    faqs: [
      { q: "Is RailQuick officially IRCTC e-Catering?", a: "No. RailQuick is an independent platform and is not affiliated with IRCTC or Indian Railways." },
    ],
    keywords: ["how to order food on train", "irctc food alternative", "train food delivery anvt", "order snacks on train seat"],
    relatedOrderSlugs: ["food-on-train", "samosa-on-train", "masala-chai-on-train", "aloo-paratha-on-train"],
  },
  {
    slug: "irctc-pnr-status-check-guide",
    h1: "IRCTC PNR Status Check Guide — Coach, Berth & Delivery Lookup",
    metaTitle: "IRCTC PNR Status Check Guide (Free Fast Tool) | RailQuick",
    metaDescription: "Understand CNF, RAC, WL codes and check your 10-digit PNR status free on railquick.in/pnr with instant live halt and ANVT delivery lookup.",
    badge: "24/7 Rail Utility",
    answerFirst: "Your 10-digit PNR sits on the top-left of your IRCTC ticket or booking SMS. Enter it free at railquick.in/pnr to view live confirmation status, coach/seat details, scheduled halts, and whether RailQuick seat delivery is available on your route.",
    sections: [
      { heading: "Common PNR Codes Explained", body: "Knowing status codes saves last-minute boarding stress.", bullets: ["CNF: Confirmed berth assigned", "RAC: Reservation Against Cancellation (shared seat, guaranteed travel)", "WL / GNWL / RLWL / PQWL: Waitlisted — wait for final chart 4 hours before departure", "CAN: Cancelled ticket"] },
    ],
    faqs: [{ q: "Is my PNR stored publicly?", a: "No. PNR lookup pages are marked noindex and private; never share your full ticket publicly." }],
    keywords: ["irctc pnr status check", "pnr status meaning cnf rac wl", "check pnr free online", "railquick pnr"],
    relatedOrderSlugs: ["bisleri-water-on-train", "charger-on-train", "medicine-on-train", "food-on-train"],
  },
  {
    slug: "live-train-running-status-guide",
    h1: "Live Train Running Status — Track Delay, Halt & Platform Live",
    metaTitle: "Live Train Running Status India — Track Delays & Platform | RailQuick",
    metaDescription: "Check real-time Indian Railways train running status, delay minutes, upcoming station halts, and platform estimates on railquick.in/check-train.",
    badge: "Live Rail Tracking",
    answerFirst: "To spot your train's exact live location, delay minutes, and upcoming station halts, enter your 5-digit train number at railquick.in/check-train. Live status also powers RailQuick's automatic dispatch timing when you order essentials to your seat.",
    sections: [
      { heading: "Smart Tips for Delayed Trains", body: "If fog or congestion delays your train, avoid guessing platform halts.", bullets: ["Refresh status 30 minutes before arrival", "Check whether ANVT halt is upcoming or departed", "Order water, ORS, or snacks while delayed to stay comfortable"] },
    ],
    faqs: [{ q: "Do I need a PNR to track a train?", a: "No, just enter any 5-digit Indian Railways train number." }],
    keywords: ["live train running status", "where is my train alternative", "spot your train live", "railquick live train"],
    relatedOrderSlugs: ["bisleri-water-on-train", "kurkure-on-train", "dolo-650-on-train", "power-bank-on-train"],
  },
  {
    slug: "overnight-train-emergency-kit",
    h1: "Overnight Train Emergency Kit — Complete 2026 Packing Checklist",
    metaTitle: "Overnight Train Travel Checklist & Emergency Kit India | RailQuick",
    metaDescription: "Forget nothing on your overnight Sleeper or AC train. Complete checklist of water, chargers, medicines, hygiene, baby care & comfort items.",
    badge: "Essential Checklist",
    answerFirst: "A smart overnight Indian Railways kit covers five basics: sealed drinking water (1–2L), backup charging (Type-C cable + power bank), hygiene (sanitizer, wet wipes, tissues, paper soap), OTC care (Dolo 650, ORS, Digene, Band-Aid), and comfort (neck pillow, eye mask, extra shawl/blanket).",
    sections: [
      { heading: "Forgot Something? Don't Panic", body: "If your train halts at Anand Vihar Terminal (ANVT), order missing essentials straight to your seat on railquick.in/app.", bullets: ["Chargers, cables & power bank", "Dolo 650, ORS, Eno, Digene, Vicks, Band-Aid", "Sanitary pads, diapers, wipes & sanitizer", "Kurkure, Lay's, biscuits & Bisleri 1L"] },
    ],
    faqs: [{ q: "When do train charging sockets turn off?", a: "Many Indian Railways trains switch off berth charging sockets between 11 PM and 5 AM for safety — carry a power bank." }],
    keywords: ["overnight train checklist india", "train emergency kit", "what to pack for sleeper ac train"],
    relatedOrderSlugs: ["blanket-on-train", "power-bank-on-train", "first-aid-kit-on-train", "wet-wipes-on-train"],
  },
  {
    slug: "delhi-railway-stations-complete-guide",
    h1: "Delhi Railway Stations Complete Guide (ANVT, NDLS, NZM, DLI, DEE)",
    metaTitle: "Delhi Railway Stations Guide: ANVT, NDLS, NZM, DLI, DEE | RailQuick",
    metaDescription: "Compare Delhi's 5 major railway terminals — routes, essentials availability, and live RailQuick seat delivery at Anand Vihar Terminal (ANVT).",
    badge: "Delhi NCR Hub",
    answerFirst: "Delhi NCR has 5 major Indian Railways hubs: Anand Vihar Terminal (ANVT — RailQuick LIVE NOW), New Delhi (NDLS), Hazrat Nizamuddin (NZM), Old Delhi Junction (DLI), and Delhi Sarai Rohilla (DEE). Check live train status across all five 24/7 on RailQuick.",
    sections: [
      { heading: "Which Station Serves Your Route?", body: "Verify your exact terminal code before leaving for the station — Delhi stations are 8–18 km apart.", bullets: ["ANVT (Live Now): UP, Bihar, Jharkhand, Bengal, Assam & Uttarakhand", "NDLS (Coming Soon): Rajdhani, Shatabdi & Vande Bharat pan-India", "NZM (Coming Soon): Mumbai, South & Central India", "DLI (Coming Soon): Punjab, Himachal, Uttarakhand & Old Delhi routes", "DEE (Coming Soon): Rajasthan & Gujarat"] },
    ],
    faqs: [{ q: "Which Delhi station has live RailQuick delivery right now?", a: "Anand Vihar Terminal (ANVT) is currently live." }],
    keywords: ["delhi railway stations list", "anvt vs ndls vs nzm", "delhi train delivery guide"],
    relatedOrderSlugs: ["bisleri-water-on-train", "charger-on-train", "medicine-on-train", "food-on-train"],
  },
  {
    slug: "train-travel-with-baby-checklist",
    h1: "Train Travel with Baby in India — Diapers, Wipes & Care Guide",
    metaTitle: "Train Travel with Baby Checklist (Diapers, Wipes, Water) | RailQuick",
    metaDescription: "Essential checklist for parents traveling on Indian Railways with infants & toddlers — Pampers diapers, baby wipes, sealed water & hygiene care.",
    badge: "Family & Parents",
    answerFirst: "When traveling on Indian Railways with a baby, pack extra pant-style diapers, unscented wet wipes, sealed drinking water, hand sanitizer, and spare clothes. If you run short on a train halting at ANVT, RailQuick delivers sealed Pampers diapers, baby wipes, and Bisleri 1L straight to your berth.",
    sections: [
      { heading: "Stress-Free Parent Tips", body: "Never step off the train alone leaving a sleeping child on the berth.", bullets: ["Prefer lower or side-lower berths for safer diaper changes", "Keep ORS sachets & Nasoclear drops handy", "Order missing Pampers & wipes straight to your seat at ANVT"] },
    ],
    faqs: [{ q: "Are baby diapers live at ANVT?", a: "Yes, sealed Pampers diapers and gentle wet wipes are live at ANVT." }],
    keywords: ["train travel with baby india", "baby diapers on train", "infant checklist indian railways"],
    relatedOrderSlugs: ["baby-diapers-on-train", "baby-wipes-on-train", "bisleri-water-on-train", "nasoclear-on-train"],
  },
  {
    slug: "train-medicines-first-aid-guide",
    h1: "Essential Medicines & OTC First-Aid for Indian Railways Travel",
    metaTitle: "Train Travel Medicines & First-Aid List India (OTC) | RailQuick",
    metaDescription: "Non-restricted OTC essentials for train journeys: Dolo 650, Electral ORS, Digene, Eno, Saridon, Vicks, Strepsils, Band-Aid, Nasoclear & Odomos.",
    badge: "OTC Care Guide",
    answerFirst: "Common non-restricted OTC items travelers carry or order on Indian Railways include Dolo 650 (mild fever/pain), Electral ORS (dehydration), Digene/Eno (acidity), Saridon/Disprin (headache), Vicks/Strepsils (cold/throat), Nasoclear (blocked nose), Band-Aid (minor cuts), and Odomos (mosquitoes). Always call Helpline 139 for emergencies.",
    sections: [
      { heading: "Important Medical Disclaimer", body: "RailQuick supports only sealed OTC wellness and first-aid items — never prescription-restricted drugs. Always check expiry dates and dosage labels before use.", bullets: ["Read printed dosage carefully", "Keep personal prescription meds in hand luggage", "Dial Indian Railways Helpline 139 for urgent medical assistance"] },
    ],
    faqs: [{ q: "What medicine helpline works on Indian Railways?", a: "Dial 139 for official Indian Railways medical and emergency assistance." }],
    keywords: ["train travel medicines list india", "otc first aid train", "dolo ors digene train"],
    relatedOrderSlugs: ["medicine-on-train", "dolo-650-on-train", "ors-electral-on-train", "digene-on-train"],
  },
  {
    slug: "indian-railways-seat-delivery-explained",
    h1: "How Train Seat Delivery Works on Indian Railways (Step by Step)",
    metaTitle: "How Train Seat Delivery Works — Step-by-Step | RailQuick",
    metaDescription: "Learn how RailQuick delivers sealed essentials and cafe snacks straight to your exact coach and berth during 2–10 minute scheduled station halts.",
    badge: "How It Works",
    answerFirst: "RailQuick matches your live PNR/train number with upcoming station halts, confirms your coach and berth, prepares sealed essentials 15 minutes before arrival, and dispatches a verified runner to your exact coach door for fast seat-side handoff.",
    sections: [
      { heading: "3 Steps From App to Berth", body: "Simple, fast, and synced to real-time train movement.", bullets: ["Enter 10-digit PNR or 5-digit train number", "Add water, chargers, medicines, snacks, hygiene, or cafe items", "Receive at your seat during the scheduled station halt"] },
    ],
    faqs: [{ q: "What if the train arrives at a different platform?", a: "Our runners monitor live platform updates and track the exact coach alignment before arrival." }],
    keywords: ["how train seat delivery works", "coach door delivery india", "railway halt delivery"],
    relatedOrderSlugs: ["bisleri-water-on-train", "kurkure-on-train", "charger-on-train", "medicine-on-train"],
  },
  {
    slug: "vande-bharat-rajdhani-shatabdi-essentials",
    h1: "Vande Bharat, Rajdhani & Shatabdi Travel Essentials Guide",
    metaTitle: "Vande Bharat, Rajdhani & Shatabdi Essentials Checklist | RailQuick",
    metaDescription: "Smart comfort, charging, hygiene, and snacking checklist for India's premium trains — Vande Bharat, Rajdhani, Shatabdi & Tejas Express.",
    badge: "Premium Trains",
    answerFirst: "Premium trains like Vande Bharat, Rajdhani, and Shatabdi offer fast schedules with brief 2–5 minute halts. Keep a USB Type-C charger, power bank, wired earphones/earbuds, neck pillow, wet wipes, sanitizer, and emergency OTC basics handy — or order ahead on RailQuick.",
    sections: [
      { heading: "Why Short Halts Require Smart Prep", body: "With doors locking automatically on Vande Bharat and brief stops on Rajdhani, stepping onto the platform is never safe.", bullets: ["Pre-order before scheduled halt", "Use fast Type-C charging during seat-power windows", "Carry wet wipes and pocket tissues for tray tables"] },
    ],
    faqs: [{ q: "Is it safe to step out on Vande Bharat halts?", a: "No — automatic doors close quickly. Always order essentials or keep backups ready inside your coach." }],
    keywords: ["vande bharat essentials", "rajdhani travel checklist", "shatabdi express essentials"],
    relatedOrderSlugs: ["neck-pillow-on-train", "usb-type-c-charger-on-train", "earphones-on-train", "cold-coffee-on-train"],
  },
  {
    slug: "train-hygiene-and-sanitation-guide",
    h1: "Train Hygiene & Sanitation Guide for Safer Journeys in India",
    metaTitle: "Train Hygiene & Washroom Sanitation Guide India | RailQuick",
    metaDescription: "Stay clean and healthy on Indian Railways with alcohol hand sanitizer, wet wipes, pocket tissues, paper soap, sanitary pads & toilet seat spray.",
    badge: "Clean Travel",
    answerFirst: "The four hygiene essentials every train passenger should carry are alcohol hand sanitizer (Dettol), antibacterial wet wipes, pocket dry tissues, and discreet personal/washroom care (paper soap, toilet seat spray, Whisper sanitary pads). Order live at ANVT on RailQuick.",
    sections: [
      { heading: "Quick Hygiene Routine on Overnight Trains", body: "Simple habits prevent stomach bugs and cold irritation during 12–36 hour journeys.", bullets: ["Sanitize hands before every meal", "Wipe tray tables and berth handles with wet wipes", "Use sealed drinking water for brushing & ORS", "Keep Whisper pads & pocket tissues within reach"] },
    ],
    faqs: [{ q: "Are Dettol sanitizer and wet wipes live right now?", a: "Yes, both are live at Anand Vihar Terminal (ANVT) at printed MRP." }],
    keywords: ["train hygiene guide india", "washroom sanitation train", "clean travel essentials railway"],
    relatedOrderSlugs: ["dettol-sanitizer-on-train", "wet-wipes-on-train", "sanitary-pads-on-train", "toilet-seat-spray-on-train"],
  },
];

export const GUIDE_SEO_MAP = Object.fromEntries(GUIDE_SEO_PAGES.map((g) => [g.slug, g]));
export const ALL_GUIDE_SEO_SLUGS = GUIDE_SEO_PAGES.map((g) => g.slug);
