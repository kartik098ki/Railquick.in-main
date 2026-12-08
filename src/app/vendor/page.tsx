"use client";

import { useState } from "react";
import Link from "next/link";
import Footer from "@/components/Footer";
import Logo from "@/components/Logo";
import Navbar from "@/components/Navbar";
import TicketPnrButton from "@/components/TicketPnrButton";
import CheckPnrModal from "@/components/CheckPnrModal";
import { motion, AnimatePresence } from "framer-motion";
import {
  Train,
  Store,
  Globe,
  Sparkles,
  CheckCircle2,
  Phone,
  User,
  Building2,
  FileText,
  CreditCard,
  Utensils,
  Smartphone,
  ShieldCheck,
  ArrowRight,
  MapPin,
  Check,
  QrCode,
  Download,
  Award,
  Zap,
  Loader2,
  ChevronDown,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

type SupportedLanguage = "en" | "hi" | "hinglish" | "mr" | "bn" | "ta" | "gu";

interface LanguageContent {
  badge: string;
  title: string;
  subtitle: string;
  typeLabel: string;
  typeRunning: string;
  typeRunningDesc: string;
  typeStation: string;
  typeStationDesc: string;
  shopNameLabel: string;
  shopNamePlaceholder: string;
  ownerNameLabel: string;
  ownerNamePlaceholder: string;
  mobileLabel: string;
  mobilePlaceholder: string;
  whatsappLabel: string;
  whatsappPlaceholder: string;
  locationRunningLabel: string;
  locationRunningPlaceholder: string;
  locationStationLabel: string;
  locationStationPlaceholder: string;
  categoryLabel: string;
  categories: string[];
  fssaiLabel: string;
  fssaiPlaceholder: string;
  payoutLabel: string;
  payoutPlaceholder: string;
  submitBtn: string;
  trustPoints: string[];
  waitlistBadge: string;
}

const TRANSLATIONS: Record<SupportedLanguage, LanguageContent> = {
  en: {
    badge: "RailQuick Partner Network",
    title: "Become a RailQuick Vendor & Sell Directly at Train Coaches",
    subtitle: "Supply sealed drinking water, packaged snacks, fast chargers, OTC medicines & city specials directly to seated passengers — zero middlemen, fair printed MRP.",
    typeLabel: "Select Your Vendor Partner Type",
    typeRunning: "Running Train Vendor / Pantry Partner",
    typeRunningDesc: "Onboard train pantry staff, coach runners, or traveling delivery teams.",
    typeStation: "Station-Wise Vendor / Platform Outlet",
    typeStationDesc: "Local station stalls, city sweet shops, pharmacies, or general outlets near platform.",
    shopNameLabel: "Business / Shop Name",
    shopNamePlaceholder: "e.g. Agra Petha Bhandar / Station Essentials",
    ownerNameLabel: "Owner / Contact Person Name",
    ownerNamePlaceholder: "e.g. Ramesh Kumar / Kartik Sharma",
    mobileLabel: "Primary Mobile Number",
    mobilePlaceholder: "10-digit mobile number",
    whatsappLabel: "WhatsApp Order Alert Number",
    whatsappPlaceholder: "WhatsApp number for instant order alerts",
    locationRunningLabel: "Preferred Train Numbers or Routes",
    locationRunningPlaceholder: "e.g. 12004 Shatabdi, 12952 Rajdhani, Delhi-Lucknow Route",
    locationStationLabel: "Station Code / Station Name & Platform No.",
    locationStationPlaceholder: "e.g. NDLS / ANVT (Platform 1 & 4)",
    categoryLabel: "Select Products Offered",
    categories: [
      "Daily Travel Essentials",
      "City Famous Sweets & Regional Specialities",
      "Packaged Munchies, Chips & Drinks",
      "Emergency Medicines & First Aid",
      "Chargers, Cables & Electronics",
      "Travel Comfort & Hygiene Kits",
    ],
    fssaiLabel: "FSSAI License / GSTIN (Optional)",
    fssaiPlaceholder: "e.g. FSSAI: 10019011000123 / GSTIN",
    payoutLabel: "UPI ID or Bank Account for Instant Payouts",
    payoutPlaceholder: "e.g. vendor@upi / HDFC Account Number",
    submitBtn: "Submit Vendor Application & Get Partner ID",
    trustPoints: [
      "Zero Commission for First 30 Days",
      "Instant Payout Direct to Bank Account",
      "Dedicated RailQuick Station Runner Support",
    ],
    waitlistBadge: "25K+ Customers on Early Waitlist!",
  },
  hi: {
    badge: "रेलक्विक वेंडर पार्टनर नेटवर्क",
    title: "रेलक्विक से जुड़ें और सीधे ट्रेन यात्रियों तक अपना सामान पहुँचाएँ",
    subtitle: "सीलबंद पानी, स्नैक्स, चार्जर, इमरजेंसी दवाइयाँ और शहर के स्पेशल आइटम्स सीधे यात्रियों की सीट तक पहुँचाएँ।",
    typeLabel: "अपनी वेंडर श्रेणी चुनें",
    typeRunning: "चलती ट्रेन वेंडर / पैंट्री पार्टनर",
    typeRunningDesc: "ट्रेन के अंदर पेंट्री स्टाफ, कोच रनर या ट्रैवलिंग डिलीवरी पार्टनर।",
    typeStation: "स्टेशन वेंडर / प्लेटफॉर्म आउटलेट",
    typeStationDesc: "रेलवे स्टेशन प्लेटफॉर्म स्टॉल, प्रसिद्ध दुकान या स्टेशन के पास स्टोर।",
    shopNameLabel: "दुकान / ब्रांड का नाम",
    shopNamePlaceholder: "उदा. आगरा पेठा भंडार / स्टेशन एसेंशियल्स",
    ownerNameLabel: "मालिक / संपर्क व्यक्ति का नाम",
    ownerNamePlaceholder: "उदा. रमेश कुमार / कार्तिक शर्मा",
    mobileLabel: "मोबाइल नंबर",
    mobilePlaceholder: "10 अंकों का मोबाइल नंबर",
    whatsappLabel: "व्हाट्सएप ऑर्डर अलर्ट नंबर",
    whatsappPlaceholder: "ऑर्डर नोटिफिकेशन के लिए व्हाट्सएप नंबर",
    locationRunningLabel: "पसंदीदा ट्रेन नंबर या रूट",
    locationRunningPlaceholder: "उदा. 12004 शताब्दी, 12952 राजधानी एक्सप्रेस",
    locationStationLabel: "स्टेशन कोड / स्टेशन का नाम और प्लेटफॉर्म नं.",
    locationStationPlaceholder: "उदा. NDLS - नई दिल्ली / ANVT (प्लेटफॉर्म 1)",
    categoryLabel: "बेचे जाने वाले सामान चुनें",
    categories: [
      "दैनिक यात्रा आवश्यकताएँ व सामान",
      "शहर की प्रसिद्ध मिठाईयाँ व नमकीन",
      "पैक्ड स्नैक्स, चिप्स और कोल्ड ड्रिंक्स",
      "इमरजेंसी दवाइयाँ और फर्स्ट एड",
      "मोबाइल चार्जर, केबल और इलेक्ट्रॉनिक्स",
      "यात्रा सामान और ट्रैवल पिलो",
    ],
    fssaiLabel: "FSSAI लाइसेंस / GST नंबर (वैकल्पिक)",
    fssaiPlaceholder: "उदा. FSSAI: 10019011000123",
    payoutLabel: "UPI आईडी या बैंक खाता संख्या (तुरंत पेमेंट हेतु)",
    payoutPlaceholder: "उदा. vendor@upi / एचडीएफसी बैंक खाता",
    submitBtn: "वेंडर आवेदन जमा करें और पार्टनर आईडी प्राप्त करें",
    trustPoints: [
      "पहले 30 दिनों के लिए 0% कमीशन",
      "डिलीवरी पूरा होते ही तुरंत बैंक ट्रांसफर",
      "हर स्टेशन पर रेलक्विक सपोर्ट एग्जीक्यूटिव",
    ],
    waitlistBadge: "25K+ ग्राहक वेटलिस्ट में शामिल!",
  },
  hinglish: {
    badge: "RailQuick Vendor Partner Network",
    title: "RailQuick se Judein & Train Passengers tak Direct Deliver Karein",
    subtitle: "Sealed paani, snacks, mobile chargers, urgent OTC medicines aur city special products seedha passenger ki seat tak deliver karein.",
    typeLabel: "Apni Vendor Category Select Karein",
    typeRunning: "Running Train Vendor / Pantry Partner",
    typeRunningDesc: "Train ke andar pantry staff, coach runner ya traveling delivery partner.",
    typeStation: "Station-Wise Vendor / Platform Outlet",
    typeStationDesc: "Railway station platform stall, city famous shop ya station ke paas store.",
    shopNameLabel: "Shop / Business Ka Naam",
    shopNamePlaceholder: "e.g. Agra Petha Bhandar / Express Kitchen",
    ownerNameLabel: "Owner / Partner Name",
    ownerNamePlaceholder: "e.g. Ramesh Kumar / Kartik Sharma",
    mobileLabel: "Mobile Number",
    mobilePlaceholder: "10-digit mobile number",
    whatsappLabel: "WhatsApp Alert Number",
    whatsappPlaceholder: "Order alert receive karne ke liye WhatsApp number",
    locationRunningLabel: "Preferred Train Numbers ya Routes",
    locationRunningPlaceholder: "e.g. 12004 Shatabdi, 12952 Rajdhani Express",
    locationStationLabel: "Station Code / Station Name & Platform No.",
    locationStationPlaceholder: "e.g. CNB - Kanpur Central (Platform 1)",
    categoryLabel: "Konsa Items Sell Karoge?",
    categories: [
      "Daily Travel Essentials & Items",
      "City Famous Sweets & Local Items",
      "Packaged Snacks, Biscuits & Cold Drinks",
      "Emergency Medicines & First Aid Kit",
      "Phone Chargers, Cables & Power Banks",
      "Travel Accessories & Neck Pillows",
    ],
    fssaiLabel: "FSSAI License / GST Number (Optional)",
    fssaiPlaceholder: "e.g. FSSAI License Number",
    payoutLabel: "UPI ID ya Bank Account (Instant Payment ke liye)",
    payoutPlaceholder: "e.g. vendor@upi / Bank Account",
    submitBtn: "Vendor Form Submit Karein & Partner ID Payein",
    trustPoints: [
      "First 30 Days Zero Commission",
      "Instant Payment Direct Direct Bank Account Mein",
      "Har Station Par RailQuick Partner Support",
    ],
    waitlistBadge: "25K+ Customers Waitlist Joined!",
  },
  mr: {
    badge: "रेलक्विक व्हेंडर पार्टनर नेटवर्क",
    title: "धावत्या ट्रेन आणि स्टेशनचे नंबर १ व्हेंडर पार्टनर व्हा",
    subtitle: "ट्रेन प्रवाशांना गरम जेवण, स्थानिक प्रसिद्ध मिठाई आणि आपत्कालीन वस्तू थेट बर्थवर पोहोचवा.",
    typeLabel: "तुमचा व्हेंडर प्रकार निवडा",
    typeRunning: "रनिंग ट्रेन व्हेंडर / पँट्री पार्टनर",
    typeRunningDesc: "ट्रेनमधील पॅन्ट्री स्टाफ, कोच रनर किंवा ट्रॅव्हलिंग डिलिव्हरी पार्टनर.",
    typeStation: "स्टेशन व्हेंडर / प्लॅटफॉर्म स्टॉल",
    typeStationDesc: "स्टेशनवरील फूड स्टॉल, प्रसिद्ध मिठाई दुकान किंवा रेस्टॉरंट.",
    shopNameLabel: "दुकानाचे / ब्रँडचे नाव",
    shopNamePlaceholder: "उदा. पुणेकर स्वीट्स / रेलक्विक एक्सप्रेस",
    ownerNameLabel: "मालकाचे नाव",
    ownerNamePlaceholder: "उदा. रमेश पाटील",
    mobileLabel: "मोबाईल नंबर",
    mobilePlaceholder: "१० अंकी मोबाईल नंबर",
    whatsappLabel: "व्हॉट्सॲप ऑर्डर अलर्ट नंबर",
    whatsappPlaceholder: "ऑर्डर अलर्टसाठी व्हॉट्सॲप नंबर",
    locationRunningLabel: "पसंतीचे ट्रेन नंबर / मार्ग",
    locationRunningPlaceholder: "उदा. १२१२६ प्रगती एक्सप्रेस",
    locationStationLabel: "स्टेशन कोड आणि प्लॅटफॉर्म क्र.",
    locationStationPlaceholder: "उदा. PUNE - पुणे जंक्शन (प्लॅटफॉर्म १)",
    categoryLabel: "विक्रीची उत्पादने निवडा",
    categories: [
      "दैनिक प्रवास जीवनावश्यक वस्तू",
      "स्थानिक प्रसिद्ध मिठाई आणि फराळ",
      "पॅक केलेले स्नॅक्स आणि शीतपेये",
      "आपत्कालीन औषधे",
      "मोबाईल चार्जर आणि इलेक्ट्रॉनिक्स",
      "प्रवास सोयीच्या वस्तू",
    ],
    fssaiLabel: "FSSAI लायसन्स / GST नंबर",
    fssaiPlaceholder: "उदा. FSSAI नंबर",
    payoutLabel: "UPI आयडी किंवा बँक खाते (झटपट पेमेंटसाठी)",
    payoutPlaceholder: "उदा. vendor@upi / बँक खाते",
    submitBtn: "व्हेंडर अर्ज सबमिट करा आणि पार्टनर आयडी मिळवा",
    trustPoints: [
      "पहिल्या ३० दिवसांसाठी ०% कमिशन",
      "थेट बँक खात्यात त्वरित पेमेंट",
      "प्रत्येक स्टेशनवर २४/७ सपोर्ट",
    ],
    waitlistBadge: "२५,०००+ ग्राहक वेटलिस्टमध्ये सामील!",
  },
  bn: {
    badge: "রেলকুইক ভেন্ডর পার্টনার নেটওয়ার্ক",
    title: "চলন্ত ট্রেন ও রেলওয়ে স্টেশনের ১ নম্বর ভেন্ডর পার্টনার হন",
    subtitle: "ট্রেন যাত্রীদের কাছে গরম খাবার, শহরের বিখ্যাত মিষ্টি এবং প্রয়োজনীয় জিনিসপত্র সরাসরি কোচে পৌঁছে দিন।",
    typeLabel: "আপনার ভেন্ডরের ধরন নির্বাচন করুন",
    typeRunning: "চলন্ত ট্রেন ভেন্ডর / প্যান্ট্রি পার্টনার",
    typeRunningDesc: "ট্রেনের ভেতরের প্যান্ট্রি স্টাফ বা ট্র্যাভেলিং ডেলিভারি টিম।",
    typeStation: "স্টেশন ভেন্ডর / প্ল্যাটফর্ম আউটলেট",
    typeStationDesc: "স্টেশন প্ল্যাটফর্মের দোকান বা প্ল্যাটফর্মের কাছের রেস্তোরাঁ।",
    shopNameLabel: "দোকান / ব্যবসার নাম",
    shopNamePlaceholder: "যেমন- হাওড়া সুইটস / রেলকুইক কিচেন",
    ownerNameLabel: "মালিকের নাম",
    ownerNamePlaceholder: "যেমন- সুব্রত রায়",
    mobileLabel: "মোবাইল নম্বর",
    mobilePlaceholder: "১০ ডিজিট মোবাইল নম্বর",
    whatsappLabel: "হোয়াটসঅ্যাপ অ্যালার্ট নম্বর",
    whatsappPlaceholder: "অর্ডার বিজ্ঞপ্তির জন্য হোয়াটসঅ্যাপ নম্বর",
    locationRunningLabel: "পছন্দের ট্রেন নম্বর বা রুট",
    locationRunningPlaceholder: "যেমন- ১২৩০২ হাওড়া রাজধানী",
    locationStationLabel: "স্টেশন কোড এবং প্ল্যাটফর্ম নম্বর",
    locationStationPlaceholder: "যেমন- HWH - হাওড়া জংশন (প্ল্যাটফর্ম ৯)",
    categoryLabel: "বিক্রয়যোগ্য পণ্য নির্বাচন করুন",
    categories: [
      "ভ্রমণের প্রয়োজনীয় জিনিসপত্র",
      "শহরের বিখ্যাত মিষ্টি ও স্ন্যাক্স",
      "প্যাকেজড স্ন্যাক্স ও পানীয়",
      "জরুরি ওষুধ ও ফার্স্ট এইড",
      "মোবাইল চার্জার ও ইলেকট্রনিক্স",
      "ভ্রমণ কমফোর্ট কিট",
    ],
    fssaiLabel: "FSSAI লাইসেন্স / GSTIN",
    fssaiPlaceholder: "FSSAI নম্বর",
    payoutLabel: "UPI আইডি বা ব্যাংক অ্যাকাউন্ট (তাত্ক্ষণিক পেমেন্ট)",
    payoutPlaceholder: "যেমন- vendor@upi",
    submitBtn: "ভেন্ডর আবেদন জমা দিন এবং পার্টনার আইডি পান",
    trustPoints: [
      "প্রথম ৩০ দিন ০% কমিশন",
      "সরাসরি ব্যাংক অ্যাকাউন্টে দ্রুত পেমেন্ট",
      "প্রতিটি স্টেশনে ২৪/৭ সাপোর্ট",
    ],
    waitlistBadge: "২৫,০০০+ গ্রাহক ওয়েটলিস্টে যুক্ত!",
  },
  ta: {
    badge: "ரயில் குவிக் வெண்டர் நெட்வொர்க்",
    title: "ஓடும் ரயில் மற்றும் நிலையங்களின் முதன்மை வெண்டர் பார்ட்னராகுங்கள்",
    subtitle: "ரயில் பயணிகளுக்கு சூடான உணவு, சிறப்பு தின்பண்டங்கள் மற்றும் அவசியமான பொருட்களை நேரடியாக இருக்கைக்கே விநியோகிக்கவும்.",
    typeLabel: "உங்கள் வெண்டர் வகையை தேர்ந்தெடுக்கவும்",
    typeRunning: "ஓடும் ரயில் வெண்டர் / பேன்ட்ரி பார्युनिटी",
    typeRunningDesc: "ரயிலின் உள்ளே இருக்கும் பேன்ட்ரி ஊழியர்கள் அல்லது விநியோக குழு.",
    typeStation: "ரயில் நிலைய வெண்டர் / பிளாட்பாரம் கடை",
    typeStationDesc: "ரயில் நிலைய பிளாட்பார கடைகள் அல்லது அருகிலுள்ள உணவகங்கள்.",
    shopNameLabel: "கடை / வணிகத்தின் பெயர்",
    shopNamePlaceholder: "உ-ம்: மதுரை ஸ்வீட்ஸ் / ரயில் குவிக் எக்ஸ்பிரஸ்",
    ownerNameLabel: "உரிமையாளர் பெயர்",
    ownerNamePlaceholder: "உ-ம்: கார்த்திக்",
    mobileLabel: "மொபைல் எண்",
    mobilePlaceholder: "10 இலக்க மொபைல் எண்",
    whatsappLabel: "வாட்ஸ்அப் எண்",
    whatsappPlaceholder: "ஆர்டர் அறிவிப்புகளுக்கான வாட்ஸ்அப் எண்",
    locationRunningLabel: "விருப்பமான ரயில் எண்கள்",
    locationRunningPlaceholder: "உ-ம்: 12636 வைகை எக்ஸ்பிரஸ்",
    locationStationLabel: "ரயில் நிலைய குறியீடு & பிளாட்பாரம் எண்",
    locationStationPlaceholder: "உ-ம்: MAS - சென்னை சென்ட்ரல் (பிளாட்பாரம் 1)",
    categoryLabel: "வழங்கப்படும் பொருட்கள்",
    categories: [
      "தினசரி பயண அத்தியாவசிய பொருட்கள்",
      "பிரபலமான இனிப்புகள் & தின்பண்டங்கள்",
      "பாக்கெட் சிப்ஸ் & குளிர்பானங்கள்",
      "அவசர மருந்துகள்",
      "மொபைல் சார்ஜர் & எலக்ட்ரானிக்ஸ்",
      "பயண உதவிகள்",
    ],
    fssaiLabel: "FSSAI உரிமம் / GSTIN",
    fssaiPlaceholder: "FSSAI எண்",
    payoutLabel: "UPI ஐடி அல்லது வங்கி கணக்கு (உடனடி பணம் பெற)",
    payoutPlaceholder: "உ-ம்: vendor@upi / வங்கி கணக்கு",
    submitBtn: "விண்ணப்பத்தை சமர்ப்பித்து பார்ட்னர் ஐடி பெறுக",
    trustPoints: [
      "முதல் 30 நாட்களுக்கு 0% கமிஷன்",
      "நேரடி வங்கி கணக்கில் உடனடி பணம் செலுத்துதல்",
      "24/7 ஆதரவு சேவை",
    ],
    waitlistBadge: "25K+ வாடிக்கையாளர்கள் காத்திருப்பு பட்டியலில்!",
  },
  gu: {
    badge: "રેલક્વિક વેન્ડર પાર્ટનર નેટવર્ક",
    title: "ચાલતી ટ્રેન અને સ્ટેશનના નંબર ૧ વેન્ડર પાર્ટનર બનો",
    subtitle: "ટ્રેન મુસાફરો સુધી તાજું ભોજન, શહેરની પ્રખ્યાત મીઠાઈઓ અને ઈમરજન્સી સામાન સીધો બર્થ સુધી પહોંચાડો.",
    typeLabel: "તમારો વેન્ડર પ્રકાર પસંદ કરો",
    typeRunning: "ચાલતી ટ્રેન વેન્ડર / પેન્ટ્રી પાર્ટનર",
    typeRunningDesc: "ટ્રેનની અંદર પેન્ટ્રી સ્ટાફ, કોચ રનર અથવા ડિલિવરી પાર્ટનર.",
    typeStation: "સ્ટેશન વેન્ડર / પ્લેટફોર્મ આઉટલેટ",
    typeStationDesc: "રેલ્વે સ્ટેશન પ્લેટફોર્મ સ્ટોલ, પ્રખ્યાત દુકાન અથવા રેસ્ટોરન્ટ.",
    shopNameLabel: "દુકાન / બ્રાન્ડનું નામ",
    shopNamePlaceholder: "દા.ત. સુરતી ફરસાણ / રેલક્વિક એક્સપ્રેસ",
    ownerNameLabel: "માલિકનું નામ",
    ownerNamePlaceholder: "દા.ત. રમેશ પટેલ",
    mobileLabel: "મોબાઈલ નંબર",
    mobilePlaceholder: "૧૦ અંકનો મોબાઈલ નંબર",
    whatsappLabel: "વોટ્સએપ ઓર્ડર નંબર",
    whatsappPlaceholder: "ઓર્ડર એલર્ટ માટે વોટ્સએપ નંબર",
    locationRunningLabel: "પસંદગીનો ટ્રેન નંબર અથવા રૂટ",
    locationRunningPlaceholder: "દા.ત. ૧૨૯૫૨ રાજધાની એક્સપ્રેસ",
    locationStationLabel: "સ્ટેશન કોડ અને પ્લેટફોર્મ નં.",
    locationStationPlaceholder: "દા.ત. ADI - અમદાવાદ જંકશન (પ્લેટફોર્મ ૧)",
    categoryLabel: "વેચાણ માટેની વસ્તુઓ પસંદ કરો",
    categories: [
      "મુસાફરીનો જરૂરી સામાન",
      "શહેરની પ્રખ્યાત મીઠાઈઓ અને ફરસાણ",
      "પેક્ડ સ્નેક્સ અને ઠંડા પીણાં",
      "ઈમરજન્સી દવાઓ",
      "મોબાઈલ ચાર્જર અને ઈલેક્ટ્રોનિક્સ",
      "મુસાફરી સહાયક કીટ",
    ],
    fssaiLabel: "FSSAI લાયસન્સ / GST નંબર",
    fssaiPlaceholder: "FSSAI નંબર",
    payoutLabel: "UPI આઈડી અથવા બેંક એકાઉન્ટ (તુરંત પેમેન્ટ માટે)",
    payoutPlaceholder: "દા.ત. vendor@upi / બેંક એકાઉન્ટ",
    submitBtn: "અરજી સબમિટ કરો અને પાર્ટનર આઈડી મેળવો",
    trustPoints: [
      "પ્રથમ ૩૦ દિવસ માટે ૦% કમિશન",
      "સીધા બેંક એકાઉન્ટમાં તુરંત ટ્રાન્સફર",
      "દરેક સ્ટેશન પર રેલક્વિક સપોર્ટ",
    ],
    waitlistBadge: "૨૫,૦૦૦+ ગ્રાહકો પ્રતીક્ષા યાદીમાં!",
  },
};

export default function VendorPage() {
  const [lang, setLang] = useState<SupportedLanguage>("en");
  const [langOpen, setLangOpen] = useState(false);
  const [vendorType, setVendorType] = useState<"running" | "station">("running");
  const [shopName, setShopName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [locationDetails, setLocationDetails] = useState("");
  const [fssai, setFssai] = useState("");
  const [payout, setPayout] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isCheckPnrOpen, setIsCheckPnrOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Success Modal State
  const [submittedPartner, setSubmittedPartner] = useState<{
    partnerId: string;
    shopName: string;
    ownerName: string;
    vendorType: string;
    mobile: string;
    date: string;
  } | null>(null);

  const content = TRANSLATIONS[lang];

  const handleCategoryToggle = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!shopName.trim() || !ownerName.trim() || !mobile.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in Shop Name, Owner Name, and Mobile Number.",
        variant: "destructive",
      });
      return;
    }

    if (mobile.replace(/\D/g, "").length < 10) {
      toast({
        title: "Invalid Mobile Number",
        description: "Please enter a valid 10-digit mobile number.",
        variant: "destructive",
      });
      return;
    }

    const partnerId = `RQ-VND-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newPartner = {
      partnerId,
      shopName: shopName.trim(),
      ownerName: ownerName.trim(),
      vendorType: vendorType === "running" ? "Running Train Pantry Partner" : "Station Platform Vendor",
      mobile: mobile.trim(),
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    setIsSubmitting(true);

    // 1. FIRST PERSIST DATA IN SUPABASE VIA API
    try {
      const res = await fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partner_id: partnerId,
          shop_name: shopName.trim(),
          owner_name: ownerName.trim(),
          name: ownerName.trim(),
          email: email.trim(),
          vendor_type: vendorType === "running" ? "Running Train Pantry Partner" : "Station Platform Vendor",
          mobile_number: mobile.trim(),
          phone: mobile.trim(),
          whatsapp_number: whatsapp.trim() || mobile.trim(),
          location_details: locationDetails.trim(),
          city: locationDetails.trim(),
          categories: selectedCategories.join(", "),
          fssai_gstin: fssai.trim(),
          payout_details: payout.trim(),
          language: lang,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        setSubmittedPartner(newPartner);
        toast({
          title: "Registration Confirmed! 🎉",
          description: `Partner ID ${partnerId} generated and saved. Our onboarding manager will call you within 2 hours.`,
        });
      } else {
        toast({
          title: "Submission Error",
          description: data.message || "Could not complete registration. Please try again.",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Network Error",
        description: "Unable to submit right now. Please try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const languageOptions: { id: SupportedLanguage; label: string; native: string }[] = [
    { id: "en", label: "English", native: "EN" },
    { id: "hi", label: "हिन्दी", native: "Hindi" },
    { id: "hinglish", label: "Hinglish", native: "Mix" },
    { id: "mr", label: "मराठी", native: "Marathi" },
    { id: "bn", label: "বাংলা", native: "Bengali" },
    { id: "ta", label: "தமிழ்", native: "Tamil" },
    { id: "gu", label: "ગુજરાતી", native: "Gujarati" },
  ];
  const currentLang = languageOptions.find((l) => l.id === lang) || languageOptions[0];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col justify-between selection:bg-emerald-100 selection:text-slate-950">
      <CheckPnrModal isOpen={isCheckPnrOpen} onClose={() => setIsCheckPnrOpen(false)} />

      {/* ─── UNIFIED HEADER NAVIGATION ─── */}
      <Navbar onOpenPnrModal={() => setIsCheckPnrOpen(true)} />

      {/* ─── MAIN CONTENT (Original Light Single-Column Centerpiece + Updated Station Delivery Photo) ─── */}
      <main className="flex-1 pb-24 pt-28 sm:pt-32 md:pt-28 bg-gradient-to-b from-blue-50/60 via-white to-[#f8fafc]">
        {/* Bright, High-Trust Light Hero Section */}
        <section className="relative overflow-hidden pt-4 pb-12 sm:pt-8 sm:pb-16 border-b border-slate-200/70">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10">
            {/* Top Utility Strip: Callout Badges + Sleek Language Selector Always Accessible on Mobile & Desktop */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-4 border-b border-slate-200/70">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803d] text-[10.5px] sm:text-xs font-extrabold tracking-tight shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-pulse" />
                  {content.waitlistBadge}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/90 text-amber-800 text-xs font-extrabold uppercase tracking-wider shadow-2xs">
                  <Zap className="w-3.5 h-3.5 text-amber-600" />
                  <span>0% Commission • First 30 Days</span>
                </span>
              </div>

              {/* Clean Sleek Interactive Language Selector Pill + Dropdown */}
              <div className="relative shrink-0 z-30">
                <button
                  type="button"
                  onClick={() => setLangOpen((prev) => !prev)}
                  aria-label="Change language"
                  className="inline-flex items-center gap-1.5 sm:gap-2 h-9 sm:h-10 px-3 sm:px-4 rounded-xl sm:rounded-full bg-white hover:bg-emerald-50/60 border border-slate-200 shadow-2xs text-[11px] sm:text-xs font-black text-slate-900 transition-all cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-[#16a34a]" />
                  <span>{currentLang.label}</span>
                  <span className="hidden sm:inline text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">
                    {currentLang.native}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-500 transition-transform ${
                      langOpen ? "rotate-180 text-[#16a34a]" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {langOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-52 rounded-2xl bg-white border border-slate-200/90 shadow-[0_20px_45px_rgba(15,23,42,0.16)] p-1.5 z-40"
                    >
                      {languageOptions.map((item) => {
                        const active = item.id === lang;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setLang(item.id);
                              setLangOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                              active
                                ? "bg-[#f0fdf4] text-[#15803d]"
                                : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <span>{item.label}</span>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-semibold text-slate-400">
                                {item.native}
                              </span>
                              {active && <Check className="w-3.5 h-3.5 text-[#16a34a]" />}
                            </div>
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <h1 className="text-[28px] sm:text-5xl lg:text-[48px] font-black text-slate-900 tracking-[-0.03em] leading-[1.1] mb-3.5 max-w-3xl mx-auto">
              {content.title}
            </h1>
            <p className="text-xs sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium mb-6">
              {content.subtitle}
            </p>

            {/* Updated Light Editorial Platform Delivery Photo Card */}
            <div className="max-w-2xl mx-auto mb-6 rounded-[24px] overflow-hidden border border-slate-200/90 bg-white p-2 shadow-[0_14px_36px_rgba(15,23,42,0.08)]">
              <div className="relative rounded-[18px] overflow-hidden aspect-[16/8.2] sm:aspect-[16/7.2] bg-slate-100">
                <img
                  src="/images/hero-clean-desktop.jpg"
                  alt="RailQuick uniformed runner delivering sealed kraft bag at train coach door"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 text-white text-left">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-slate-900 text-[10px] sm:text-xs font-black shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
                    Official Coach-Door Network
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#16a34a] text-white text-[10px] sm:text-xs font-black">
                    0% Commission · 30 Days
                  </span>
                </div>
              </div>
            </div>

            {/* 3 Compact Light Executive Highlights in a Clean Row */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3.5 max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-3 p-2.5 sm:p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.04)] text-center sm:text-left">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="text-[11px] sm:text-xs font-black text-slate-900 leading-tight">0% Commission</span>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-3 p-2.5 sm:p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.04)] text-center sm:text-left">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
                  <CreditCard className="w-4 h-4" />
                </div>
                <span className="text-[11px] sm:text-xs font-black text-slate-900 leading-tight">Instant Payout</span>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-3 p-2.5 sm:p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.04)] text-center sm:text-left">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
                  <Train className="w-4 h-4" />
                </div>
                <span className="text-[11px] sm:text-xs font-black text-slate-900 leading-tight">Coach Door Sync</span>
              </div>
            </div>
          </div>
        </section>

        {/* Centered Original Single-Column Application Form */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 -mt-6 relative z-20">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-[28px] border border-slate-200/90 p-5 sm:p-10 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.08)] space-y-7"
          >
                {/* Segmented Mode Switch Tabs for Vendor Type */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-black uppercase tracking-[0.14em] text-slate-900">
                      01 · {content.typeLabel}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setVendorType("running")}
                      className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                        vendorType === "running"
                          ? "border-[#16a34a] bg-[#f4fbf6]"
                          : "border-slate-200 bg-[#fafafa] hover:border-emerald-300"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2.5">
                        <span
                          className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                            vendorType === "running"
                              ? "bg-[#16a34a] text-white"
                              : "bg-white border border-slate-200 text-slate-700"
                          }`}
                        >
                          <Train className="w-4.5 h-4.5" />
                        </span>
                        <span
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            vendorType === "running"
                              ? "border-[#16a34a] bg-[#16a34a] text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {vendorType === "running" && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </div>
                      <h3 className="text-sm font-black text-slate-900 mb-1">
                        {content.typeRunning}
                      </h3>
                      <p className="text-[11.5px] text-slate-500 font-medium leading-snug">
                        {content.typeRunningDesc}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setVendorType("station")}
                      className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                        vendorType === "station"
                          ? "border-[#16a34a] bg-[#f4fbf6]"
                          : "border-slate-200 bg-[#fafafa] hover:border-emerald-300"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2.5">
                        <span
                          className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                            vendorType === "station"
                              ? "bg-[#16a34a] text-white"
                              : "bg-white border border-slate-200 text-slate-700"
                          }`}
                        >
                          <Store className="w-4.5 h-4.5" />
                        </span>
                        <span
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            vendorType === "station"
                              ? "border-[#16a34a] bg-[#16a34a] text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {vendorType === "station" && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </div>
                      <h3 className="text-sm font-black text-slate-900 mb-1">
                        {content.typeStation}
                      </h3>
                      <p className="text-[11.5px] text-slate-500 font-medium leading-snug">
                        {content.typeStationDesc}
                      </p>
                    </button>
                  </div>
                </div>

                {/* 02 · Business & Contact Details */}
                <div className="space-y-4 pt-6 border-t border-slate-100">
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-900">
                    02 · Business &amp; Contact Details
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {content.shopNameLabel} <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          required
                          placeholder={content.shopNamePlaceholder}
                          value={shopName}
                          onChange={(e) => setShopName(e.target.value)}
                          className="w-full h-11 pl-10 pr-4 bg-[#f8f9fa] border border-slate-200 rounded-xl text-base sm:text-sm font-semibold text-slate-900 focus:bg-white focus:border-[#16a34a] focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {content.ownerNameLabel} <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          required
                          placeholder={content.ownerNamePlaceholder}
                          value={ownerName}
                          onChange={(e) => setOwnerName(e.target.value)}
                          className="w-full h-11 pl-10 pr-4 bg-[#f8f9fa] border border-slate-200 rounded-xl text-base sm:text-sm font-semibold text-slate-900 focus:bg-white focus:border-[#16a34a] focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {content.mobileLabel} <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="tel"
                          required
                          placeholder={content.mobilePlaceholder}
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          className="w-full h-11 pl-10 pr-4 bg-[#f8f9fa] border border-slate-200 rounded-xl text-base sm:text-sm font-semibold text-slate-900 focus:bg-white focus:border-[#16a34a] focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {content.whatsappLabel}
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-[#15803d] bg-emerald-100 px-1.5 py-0.5 rounded">
                          WA
                        </span>
                        <input
                          type="tel"
                          placeholder={content.whatsappPlaceholder}
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          className="w-full h-11 pl-11 pr-4 bg-[#f8f9fa] border border-slate-200 rounded-xl text-base sm:text-sm font-semibold text-slate-900 focus:bg-white focus:border-[#16a34a] focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Email Address (Optional — for Partner ID confirmation email)
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. partner@yourshop.in"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 px-4 bg-[#f8f9fa] border border-slate-200 rounded-xl text-base sm:text-sm font-semibold text-slate-900 focus:bg-white focus:border-[#16a34a] focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {vendorType === "running"
                        ? content.locationRunningLabel
                        : content.locationStationLabel}
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder={
                          vendorType === "running"
                            ? content.locationRunningPlaceholder
                            : content.locationStationPlaceholder
                        }
                        value={locationDetails}
                        onChange={(e) => setLocationDetails(e.target.value)}
                        className="w-full h-11 pl-10 pr-4 bg-[#f8f9fa] border border-slate-200 rounded-xl text-base sm:text-sm font-semibold text-slate-900 focus:bg-white focus:border-[#16a34a] focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* 03 · Product Categories */}
                <div className="pt-6 border-t border-slate-100">
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-900 mb-3">
                    03 · {content.categoryLabel}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {content.categories.map((cat) => {
                      const isChecked = selectedCategories.includes(cat);
                      return (
                        <div
                          key={cat}
                          onClick={() => handleCategoryToggle(cat)}
                          className={`cursor-pointer p-3 rounded-xl border transition-all flex items-center justify-between ${
                            isChecked
                              ? "border-[#16a34a] bg-[#f4fbf6] text-slate-900 font-bold"
                              : "border-slate-200 bg-[#f8f9fa] hover:bg-slate-100 text-slate-700 font-semibold"
                          }`}
                        >
                          <span className="text-xs">{cat}</span>
                          <div
                            className={`w-4.5 h-4.5 rounded-md flex items-center justify-center shrink-0 ${
                              isChecked
                                ? "bg-[#16a34a] text-white"
                                : "border border-slate-300 bg-white"
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 04 · Compliance & Payout */}
                <div className="space-y-4 pt-6 border-t border-slate-100">
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-900">
                    04 · License &amp; Instant Bank Payout
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {content.fssaiLabel}
                      </label>
                      <div className="relative">
                        <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          placeholder={content.fssaiPlaceholder}
                          value={fssai}
                          onChange={(e) => setFssai(e.target.value)}
                          className="w-full h-11 pl-10 pr-4 bg-[#f8f9fa] border border-slate-200 rounded-xl text-base sm:text-sm font-semibold text-slate-900 focus:bg-white focus:border-[#16a34a] focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {content.payoutLabel}
                      </label>
                      <div className="relative">
                        <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          placeholder={content.payoutPlaceholder}
                          value={payout}
                          onChange={(e) => setPayout(e.target.value)}
                          className="w-full h-11 pl-10 pr-4 bg-[#f8f9fa] border border-slate-200 rounded-xl text-base sm:text-sm font-semibold text-slate-900 focus:bg-white focus:border-[#16a34a] focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-13 bg-[#16a34a] hover:bg-[#15803d] disabled:opacity-60 text-white font-black text-sm sm:text-base rounded-full shadow-[0_14px_32px_rgba(22,163,74,0.28)] flex items-center justify-center gap-2.5 transition-all active:scale-[0.99] cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Submitting Application...</span>
                    </>
                  ) : (
                    <>
                      <span>{content.submitBtn}</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </form>
        </section>
      </main>

      {/* ── CLEAN OBSIDIAN & EMERALD PARTNER ID MODAL ── */}
      <AnimatePresence>
        {submittedPartner && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 max-w-md w-full shadow-2xl relative text-center max-h-[92vh] overflow-y-auto"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-50 text-[#16a34a] flex items-center justify-center mx-auto mb-3 border border-emerald-200">
                <Award className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>

              <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#15803d] text-[10px] font-black uppercase tracking-wider border border-emerald-200">
                Official RailQuick Partner Certificate
              </span>

              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-2">
                Partner Application Received!
              </h2>
              <p className="text-xs text-slate-600 mt-1 font-medium">
                Your vendor details have been registered with our onboarding desk.
              </p>

              {/* SLEEK OBSIDIAN & EMERALD ID CARD */}
              <div className="my-4 bg-[#0f172a] text-white p-4 rounded-2xl border border-slate-800 shadow-xl text-left relative overflow-hidden">
                <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2.5">
                  <div>
                    <span className="text-[10px] font-mono text-[#4ade80] uppercase tracking-widest block font-bold">
                      VERIFIED VENDOR PARTNER
                    </span>
                    <h3 className="text-base sm:text-lg font-black text-white">{submittedPartner.shopName}</h3>
                  </div>
                  <QrCode className="w-9 h-9 text-[#4ade80] bg-white/10 p-1.5 rounded-xl border border-white/15 shrink-0" />
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs mb-2.5">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Partner ID</span>
                    <span className="font-mono font-black text-[#4ade80] text-xs sm:text-sm">{submittedPartner.partnerId}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Owner Name</span>
                    <span className="font-bold text-white text-xs sm:text-sm truncate block">{submittedPartner.ownerName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Vendor Category</span>
                    <span className="font-medium text-emerald-200 text-xs truncate block">{submittedPartner.vendorType}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Date Issued</span>
                    <span className="font-mono text-white text-xs">{submittedPartner.date}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span className="flex items-center gap-1 text-[#4ade80]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-pulse" /> Active Onboarding
                  </span>
                  <span>RailQuick Private Limited</span>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 mb-4 text-left flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#16a34a] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-black text-emerald-950">
                    Our Team Will Contact You Soon to Verify
                  </h4>
                  <p className="text-xs text-emerald-800 mt-1 leading-relaxed font-medium">
                    Our onboarding team will contact you soon on <strong>{submittedPartner.mobile}</strong> to verify your shop details and activate your account.
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    toast({ title: "Partner ID Saved!", description: `${submittedPartner.partnerId} saved to your device.` });
                  }}
                  className="flex-1 h-11 bg-[#16a34a] hover:bg-[#15803d] text-white font-bold rounded-full text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Save Card
                </button>
                <button
                  onClick={() => setSubmittedPartner(null)}
                  className="h-11 px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-full text-xs transition-all cursor-pointer"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
