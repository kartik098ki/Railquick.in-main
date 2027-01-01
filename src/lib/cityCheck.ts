export interface CityCheckResult {
  exists: boolean;
  normalized: string;
  display: string;
  message: string;
  suggestions: string[];
  unverifiedOffline?: boolean;
}

interface CityEntry {
  name: string;
  region: string;
  aliases?: string[];
}

const INDIAN_CITY_DIRECTORY: CityEntry[] = [
  { name: "Delhi NCR", region: "Delhi / NCR, India", aliases: ["ncr", "delhi-ncr", "delhi ncr"] },
  { name: "New Delhi", region: "Delhi, India", aliases: ["newdelhi"] },
  { name: "Delhi", region: "Delhi, India", aliases: ["dilli", "old delhi", "anand vihar"] },
  { name: "Gurugram", region: "Haryana, India", aliases: ["gurgaon", "manesar"] },
  { name: "Noida", region: "Uttar Pradesh, India", aliases: ["noida sector"] },
  { name: "Greater Noida", region: "Uttar Pradesh, India", aliases: ["gr noida", "greaternoida"] },
  { name: "Faridabad", region: "Haryana, India" },
  { name: "Ghaziabad", region: "Uttar Pradesh, India", aliases: ["sahibabad", "indrapuram", "indirapuram"] },
  { name: "Mumbai", region: "Maharashtra, India", aliases: ["bombay", "andheri", "bandra", "borivali", "kurla"] },
  { name: "Navi Mumbai", region: "Maharashtra, India", aliases: ["vashi", "panvel", "kharghar"] },
  { name: "Thane", region: "Maharashtra, India", aliases: ["kalyan", "dombivli"] },
  { name: "Pune", region: "Maharashtra, India", aliases: ["poona", "pimpri", "chinchwad", "pimpri-chinchwad", "hinjewadi"] },
  { name: "Bengaluru", region: "Karnataka, India", aliases: ["bangalore", "blr", "whitefield", "electronic city"] },
  { name: "Hyderabad", region: "Telangana, India", aliases: ["hyd", "secunderabad", "cyberabad"] },
  { name: "Chennai", region: "Tamil Nadu, India", aliases: ["madras", "ambattur", "guindy"] },
  { name: "Kolkata", region: "West Bengal, India", aliases: ["calcutta", "salt lake", "rajarhat"] },
  { name: "Howrah", region: "West Bengal, India", aliases: ["haora"] },
  { name: "Ahmedabad", region: "Gujarat, India", aliases: ["amdavad", "sanand"] },
  { name: "Gandhinagar", region: "Gujarat, India" },
  { name: "Surat", region: "Gujarat, India" },
  { name: "Vadodara", region: "Gujarat, India", aliases: ["baroda"] },
  { name: "Rajkot", region: "Gujarat, India" },
  { name: "Bhavnagar", region: "Gujarat, India" },
  { name: "Jamnagar", region: "Gujarat, India" },
  { name: "Vapi", region: "Gujarat, India", aliases: ["valsad"] },
  { name: "Bharuch", region: "Gujarat, India", aliases: ["ankleshwar"] },
  { name: "Jaipur", region: "Rajasthan, India", aliases: ["pink city"] },
  { name: "Jodhpur", region: "Rajasthan, India" },
  { name: "Udaipur", region: "Rajasthan, India" },
  { name: "Kota", region: "Rajasthan, India" },
  { name: "Ajmer", region: "Rajasthan, India" },
  { name: "Bikaner", region: "Rajasthan, India" },
  { name: "Alwar", region: "Rajasthan, India", aliases: ["bhiwadi", "neemrana"] },
  { name: "Sikar", region: "Rajasthan, India" },
  { name: "Lucknow", region: "Uttar Pradesh, India", aliases: ["lko"] },
  { name: "Kanpur", region: "Uttar Pradesh, India", aliases: ["cawnpore"] },
  { name: "Agra", region: "Uttar Pradesh, India" },
  { name: "Varanasi", region: "Uttar Pradesh, India", aliases: ["banaras", "benares", "kashi"] },
  { name: "Prayagraj", region: "Uttar Pradesh, India", aliases: ["allahabad"] },
  { name: "Meerut", region: "Uttar Pradesh, India" },
  { name: "Moradabad", region: "Uttar Pradesh, India" },
  { name: "Bareilly", region: "Uttar Pradesh, India" },
  { name: "Aligarh", region: "Uttar Pradesh, India" },
  { name: "Mathura", region: "Uttar Pradesh, India", aliases: ["vrindavan"] },
  { name: "Jhansi", region: "Uttar Pradesh, India" },
  { name: "Gorakhpur", region: "Uttar Pradesh, India" },
  { name: "Ayodhya", region: "Uttar Pradesh, India", aliases: ["faizabad"] },
  { name: "Saharanpur", region: "Uttar Pradesh, India" },
  { name: "Muzaffarnagar", region: "Uttar Pradesh, India" },
  { name: "Patna", region: "Bihar, India" },
  { name: "Gaya", region: "Bihar, India" },
  { name: "Muzaffarpur", region: "Bihar, India" },
  { name: "Darbhanga", region: "Bihar, India" },
  { name: "Bhagalpur", region: "Bihar, India" },
  { name: "Purnia", region: "Bihar, India" },
  { name: "Indore", region: "Madhya Pradesh, India", aliases: ["pithampur"] },
  { name: "Bhopal", region: "Madhya Pradesh, India" },
  { name: "Gwalior", region: "Madhya Pradesh, India" },
  { name: "Jabalpur", region: "Madhya Pradesh, India" },
  { name: "Ujjain", region: "Madhya Pradesh, India" },
  { name: "Rewa", region: "Madhya Pradesh, India" },
  { name: "Satna", region: "Madhya Pradesh, India" },
  { name: "Nagpur", region: "Maharashtra, India" },
  { name: "Nashik", region: "Maharashtra, India", aliases: ["nasik"] },
  { name: "Chhatrapati Sambhajinagar", region: "Maharashtra, India", aliases: ["aurangabad", "sambhajinagar"] },
  { name: "Solapur", region: "Maharashtra, India" },
  { name: "Kolhapur", region: "Maharashtra, India" },
  { name: "Amravati", region: "Maharashtra, India" },
  { name: "Bhiwandi", region: "Maharashtra, India" },
  { name: "Chandigarh", region: "Chandigarh, India", aliases: ["tricity", "zirakpur", "dera bassi"] },
  { name: "Mohali", region: "Punjab, India", aliases: ["sas nagar", "sahibzada ajit singh nagar"] },
  { name: "Panchkula", region: "Haryana, India" },
  { name: "Ludhiana", region: "Punjab, India" },
  { name: "Jalandhar", region: "Punjab, India" },
  { name: "Amritsar", region: "Punjab, India" },
  { name: "Patiala", region: "Punjab, India" },
  { name: "Bathinda", region: "Punjab, India" },
  { name: "Ambala", region: "Haryana, India", aliases: ["ambala cantt"] },
  { name: "Panipat", region: "Haryana, India" },
  { name: "Karnal", region: "Haryana, India" },
  { name: "Rohtak", region: "Haryana, India" },
  { name: "Sonipat", region: "Haryana, India", aliases: ["kundli", "rai"] },
  { name: "Hisar", region: "Haryana, India" },
  { name: "Rewari", region: "Haryana, India", aliases: ["dharuhera"] },
  { name: "Bahadurgarh", region: "Haryana, India" },
  { name: "Palwal", region: "Haryana, India" },
  { name: "Kurukshetra", region: "Haryana, India" },
  { name: "Yamunanagar", region: "Haryana, India" },
  { name: "Dehradun", region: "Uttarakhand, India" },
  { name: "Haridwar", region: "Uttarakhand, India" },
  { name: "Rishikesh", region: "Uttarakhand, India" },
  { name: "Roorkee", region: "Uttarakhand, India" },
  { name: "Haldwani", region: "Uttarakhand, India" },
  { name: "Rudrapur", region: "Uttarakhand, India", aliases: ["pantnagar"] },
  { name: "Kashipur", region: "Uttarakhand, India" },
  { name: "Shimla", region: "Himachal Pradesh, India" },
  { name: "Solan", region: "Himachal Pradesh, India" },
  { name: "Baddi", region: "Himachal Pradesh, India", aliases: ["barotiwala", "nalagarh"] },
  { name: "Paonta Sahib", region: "Himachal Pradesh, India" },
  { name: "Dharamshala", region: "Himachal Pradesh, India", aliases: ["kangra"] },
  { name: "Kullu", region: "Himachal Pradesh, India", aliases: ["manali"] },
  { name: "Jammu", region: "Jammu & Kashmir, India" },
  { name: "Srinagar", region: "Jammu & Kashmir, India" },
  { name: "Ranchi", region: "Jharkhand, India" },
  { name: "Jamshedpur", region: "Jharkhand, India", aliases: ["tatanagar"] },
  { name: "Dhanbad", region: "Jharkhand, India" },
  { name: "Bokaro", region: "Jharkhand, India" },
  { name: "Bhubaneswar", region: "Odisha, India", aliases: ["bhubaneshwar"] },
  { name: "Cuttack", region: "Odisha, India" },
  { name: "Puri", region: "Odisha, India" },
  { name: "Rourkela", region: "Odisha, India" },
  { name: "Raipur", region: "Chhattisgarh, India" },
  { name: "Bilaspur", region: "Chhattisgarh, India" },
  { name: "Bhilai", region: "Chhattisgarh, India", aliases: ["durg"] },
  { name: "Guwahati", region: "Assam, India", aliases: ["dispur"] },
  { name: "Siliguri", region: "West Bengal, India" },
  { name: "Durgapur", region: "West Bengal, India" },
  { name: "Asansol", region: "West Bengal, India" },
  { name: "Kharagpur", region: "West Bengal, India" },
  { name: "Haldia", region: "West Bengal, India" },
  { name: "Kochi", region: "Kerala, India", aliases: ["cochin", "ernakulam"] },
  { name: "Thiruvananthapuram", region: "Kerala, India", aliases: ["trivandrum"] },
  { name: "Kozhikode", region: "Kerala, India", aliases: ["calicut"] },
  { name: "Thrissur", region: "Kerala, India" },
  { name: "Alappuzha", region: "Kerala, India", aliases: ["alleppey"] },
  { name: "Coimbatore", region: "Tamil Nadu, India", aliases: ["kovai"] },
  { name: "Madurai", region: "Tamil Nadu, India" },
  { name: "Tiruchirappalli", region: "Tamil Nadu, India", aliases: ["trichy"] },
  { name: "Salem", region: "Tamil Nadu, India" },
  { name: "Tiruppur", region: "Tamil Nadu, India", aliases: ["tirupur"] },
  { name: "Erode", region: "Tamil Nadu, India" },
  { name: "Vellore", region: "Tamil Nadu, India" },
  { name: "Hosur", region: "Tamil Nadu, India" },
  { name: "Sriperumbudur", region: "Tamil Nadu, India" },
  { name: "Visakhapatnam", region: "Andhra Pradesh, India", aliases: ["vizag", "vishakhapatnam"] },
  { name: "Vijayawada", region: "Andhra Pradesh, India" },
  { name: "Guntur", region: "Andhra Pradesh, India" },
  { name: "Tirupati", region: "Andhra Pradesh, India" },
  { name: "Warangal", region: "Telangana, India" },
  { name: "Karimnagar", region: "Telangana, India" },
  { name: "Hubballi", region: "Karnataka, India", aliases: ["hubli", "dharwad"] },
  { name: "Mysuru", region: "Karnataka, India", aliases: ["mysore"] },
  { name: "Mangaluru", region: "Karnataka, India", aliases: ["mangalore"] },
  { name: "Belagavi", region: "Karnataka, India", aliases: ["belgaum"] },
  { name: "Panaji", region: "Goa, India", aliases: ["goa", "margao", "vasco"] },
  { name: "Puducherry", region: "Puducherry, India", aliases: ["pondicherry"] },
  { name: "Silvassa", region: "Dadra & Nagar Haveli, India" },
  { name: "Daman", region: "Daman & Diu, India" },
  { name: "Shillong", region: "Meghalaya, India" },
  { name: "Agartala", region: "Tripura, India" },
  { name: "Imphal", region: "Manipur, India" },
  { name: "Gangtok", region: "Sikkim, India" },
  { name: "Dubai", region: "United Arab Emirates" },
  { name: "Singapore", region: "Singapore" },
  { name: "London", region: "United Kingdom" },
  { name: "New York", region: "United States" },
];

const BLOCKED_PLACEHOLDER_WORDS = new Set([
  "test",
  "testing",
  "demo",
  "sample",
  "example",
  "asdf",
  "asdfg",
  "qwer",
  "qwert",
  "qwerty",
  "zxcvb",
  "abc",
  "abcd",
  "xyz",
  "none",
  "null",
  "nil",
  "na",
  "n/a",
  "city",
  "town",
  "state",
  "india",
  "bharat",
  "other",
  "others",
  "unknown",
  "hello",
  "hi",
  "fake",
  "dummy",
]);

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function cleanCityQuery(raw: string): string {
  return String(raw || "")
    .replace(/\s+/g, " ")
    .replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, "")
    .trim();
}

function isKeyboardGibberish(lower: string): boolean {
  const compact = lower.replace(/[^a-z]/g, "");
  if (compact.length < 2) return true;
  if (/^(.)\1+$/.test(compact)) return true;
  if (/^[bcdfghjklmnpqrstvwxyz]{5,}$/i.test(compact)) return true;
  if (/(.)\1{2,}/.test(compact) && compact.length <= 6) return true;
  return false;
}

function getCloseCitySuggestions(query: string, limit = 4): string[] {
  const norm = query.toLowerCase().replace(/[^a-z\s]/g, "").trim();
  if (norm.length < 2) return [];

  const scored: Array<{ name: string; score: number }> = [];
  for (const entry of INDIAN_CITY_DIRECTORY) {
    const candidates = [entry.name, ...(entry.aliases || [])];
    let bestScore = 99;
    for (const c of candidates) {
      const cl = c.toLowerCase();
      if (cl.startsWith(norm) || norm.startsWith(cl)) {
        bestScore = Math.min(bestScore, 0.5);
      }
      const dist = levenshtein(norm, cl);
      const maxDist = cl.length <= 5 ? 1 : 2;
      if (dist <= maxDist) {
        bestScore = Math.min(bestScore, dist);
      }
    }
    if (bestScore <= 2) {
      scored.push({ name: entry.name, score: bestScore });
    }
  }

  scored.sort((a, b) => a.score - b.score);
  const out: string[] = [];
  for (const item of scored) {
    if (!out.includes(item.name)) out.push(item.name);
    if (out.length >= limit) break;
  }
  return out;
}

function matchDirectoryCity(rawClean: string): CityEntry | null {
  const fullLower = rawClean.toLowerCase();
  const primaryPart = rawClean.split(",")[0].split("(")[0].trim().toLowerCase();
  const noNcrSuffix = primaryPart.replace(/\bcity\b/g, "").replace(/\s+/g, " ").trim();

  for (const entry of INDIAN_CITY_DIRECTORY) {
    const targets = [entry.name, ...(entry.aliases || [])].map((t) => t.toLowerCase());
    if (targets.includes(fullLower) || targets.includes(primaryPart) || targets.includes(noNcrSuffix)) {
      return entry;
    }
  }
  return null;
}

export async function verifyCityExists(rawInput: string): Promise<CityCheckResult> {
  const cleaned = cleanCityQuery(rawInput);
  if (!cleaned || cleaned.length < 2) {
    return {
      exists: false,
      normalized: cleaned,
      display: "",
      message: "Please enter a valid city name (minimum 2 characters).",
      suggestions: [],
    };
  }

  if (/^[\d\s\-_/]+$/.test(cleaned)) {
    return {
      exists: false,
      normalized: cleaned,
      display: "",
      message: `"${cleaned}" is only numbers, not a city name. Please enter a real city like Delhi NCR or Mumbai.`,
      suggestions: [],
    };
  }

  const lower = cleaned.toLowerCase();
  const firstToken = lower.split(",")[0].trim();

  if (BLOCKED_PLACEHOLDER_WORDS.has(lower) || BLOCKED_PLACEHOLDER_WORDS.has(firstToken)) {
    return {
      exists: false,
      normalized: cleaned,
      display: "",
      message: `"${cleaned}" is not a specific city name. Please enter your actual city (e.g. New Delhi, Mumbai, Jaipur).`,
      suggestions: ["Delhi NCR", "Mumbai", "Bengaluru", "Jaipur"],
    };
  }

  if (isKeyboardGibberish(firstToken)) {
    return {
      exists: false,
      normalized: cleaned,
      display: "",
      message: `"${cleaned}" does not look like a real city name. Please check spelling or pick a city.`,
      suggestions: getCloseCitySuggestions(firstToken),
    };
  }

  const dirMatch = matchDirectoryCity(cleaned);
  if (dirMatch) {
    return {
      exists: true,
      normalized: dirMatch.name,
      display: `${dirMatch.name}, ${dirMatch.region}`,
      message: `Verified city: ${dirMatch.name}, ${dirMatch.region}`,
      suggestions: [],
    };
  }

  const fuzzySuggestions = getCloseCitySuggestions(firstToken);
  const queryTerm = cleaned.split(",")[0].trim();

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2600);
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(queryTerm)}&count=10&language=en&format=json`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      const results = Array.isArray(data?.results) ? data.results : [];
      if (results.length > 0) {
        // Prioritize India matches first, then highest population
        const sorted = [...results].sort((a: any, b: any) => {
          const aIn = a?.country_code === "IN" || a?.country === "India" ? 1 : 0;
          const bIn = b?.country_code === "IN" || b?.country === "India" ? 1 : 0;
          if (aIn !== bIn) return bIn - aIn;
          return (Number(b?.population) || 0) - (Number(a?.population) || 0);
        });

        // Also respect optional state hint if user typed "City, State"
        const stateHint = cleaned.includes(",") ? cleaned.split(",").slice(1).join(" ").trim().toLowerCase() : "";
        const best =
          (stateHint &&
            sorted.find((r: any) =>
              `${r?.admin1 || ""} ${r?.country || ""}`.toLowerCase().includes(stateHint)
            )) ||
          sorted[0];

        const bestName = String(best?.name || queryTerm).trim();
        const dist = levenshtein(queryTerm.toLowerCase(), bestName.toLowerCase());
        const startsOrContained =
          bestName.toLowerCase().startsWith(queryTerm.toLowerCase()) ||
          queryTerm.toLowerCase().startsWith(bestName.toLowerCase());

        if (startsOrContained || dist <= 2) {
          const labelParts = [bestName, best?.admin1, best?.country].filter(Boolean);
          const display = labelParts.join(", ");
          return {
            exists: true,
            normalized: bestName,
            display,
            message: `Verified city: ${display}`,
            suggestions: [],
          };
        }

        const geoSuggestions: string[] = [];
        for (const r of sorted.slice(0, 3)) {
          const n = String(r?.name || "").trim();
          if (n && !geoSuggestions.includes(n)) geoSuggestions.push(n);
        }
        return {
          exists: false,
          normalized: cleaned,
          display: "",
          message: `"${cleaned}" was not found cleanly. Did you mean ${geoSuggestions.join(" or ")}?`,
          suggestions: geoSuggestions,
        };
      }

      return {
        exists: false,
        normalized: cleaned,
        display: "",
        message:
          fuzzySuggestions.length > 0
            ? `"${cleaned}" could not be found as a real city. Did you mean ${fuzzySuggestions.join(" or ")}?`
            : `"${cleaned}" was not found in real city records. Please check the spelling or pick a city.`,
        suggestions: fuzzySuggestions,
      };
    }
  } catch {
    // Live lookup unavailable; fall back conservatively to structural + fuzzy check
  }

  // Fallback only if geocoding timed out/failed externally and string is reasonably alphabetic
  if (fuzzySuggestions.length > 0) {
    return {
      exists: false,
      normalized: cleaned,
      display: "",
      message: `Could not verify "${cleaned}". Did you mean ${fuzzySuggestions.join(" or ")}?`,
      suggestions: fuzzySuggestions,
    };
  }

  if (/^[a-zA-Z][a-zA-Z\s.,-]{2,}$/.test(cleaned) && cleaned.length >= 3) {
    return {
      exists: true,
      unverifiedOffline: true,
      normalized: cleaned,
      display: cleaned,
      message: `City noted: ${cleaned}`,
      suggestions: [],
    };
  }

  return {
    exists: false,
    normalized: cleaned,
    display: "",
    message: `"${cleaned}" could not be verified as a valid city.`,
    suggestions: [],
  };
}
