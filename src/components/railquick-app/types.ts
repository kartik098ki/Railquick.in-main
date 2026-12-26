export type AppScreen =
  | 'splash'
  | 'login'
  | 'onboarding'
  | 'pnr_entry'
  | 'live_status'
  | 'store_home'
  | 'store_closed'
  | 'coming_soon'
  | 'contact'
  | 'vendor_portal';

export type StoreTab = 'home' | 'orders' | 'categories';
export type AppTheme = 'light' | 'dark';

export interface UserLocationInfo {
  lat?: number;
  lng?: number;
  label: string;
  city?: string;
  fetchedAt: string;
  permission: 'granted' | 'denied' | 'fallback';
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  preferredName?: string | null;
  avatarUrl: string | null;
  phone?: string | null;
  onboardingCompleted?: boolean;
  lastLocation?: UserLocationInfo | null;
  allowOrdering?: boolean;
  vipPriority?: boolean;
  customDeliveryFee?: number | null;
  customMinOrder?: number | null;
  callStatus?: string | null;
  adminNotes?: string | null;
  isPreview?: boolean;
}

export interface StoreSettings {
  station_code: string;
  station_name: string;
  is_open: boolean;
  closed_message: string;
  open_hours: string;
  min_free_delivery: number; // MOV threshold: ₹149
  delivery_fee: number; // Below MOV: ₹20
  discounted_delivery_fee?: number; // Above/at MOV: ₹5
  handling_fee?: number; // Flat ₹5
}

export interface PublicConfig {
  instagram_url: string;
  support_email: string;
  support_phone: string;
}

export interface AppPopupNotice {
  id: string;
  title: string;
  message: string;
  cta_label?: string | null;
  cta_target?: string | null;
  target_user_id?: string | null;
  target_phone?: string | null;
  send_inside?: boolean;
  send_outside?: boolean;
  is_active?: boolean;
  expires_at?: string | null;
  created_at?: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  icon_name: string;
  sort_order: number;
}

export interface FeaturedSpotlightItem {
  id: string;
  product_id: string;
  brand_name: string;
  badge: string;
  headline: string;
  theme_color?: 'amber' | 'emerald' | 'sky' | 'rose' | 'violet';
  sort_order?: number;
}

export interface ProductItem {
  id: string;
  category_id: string;
  is_veg?: boolean;
  name: string;
  brand: string;
  unit: string;
  price: number;
  mrp: number;
  discount_label: string | null;
  rating: number;
  rating_count: number;
  delivery_eta: string;
  image_url: string;
  description: string;
  in_stock: boolean;
  is_featured: boolean;
  sort_order: number;
}

export interface CartItem {
  product: ProductItem;
  quantity: number;
  note?: string;
}

export interface ServiceabilityInfo {
  isAnvtOnRoute: boolean;
  isArrivingAtAnvt: boolean;
  reason: string;
  anvtStopDetails: {
    stnCode: string;
    stnName: string;
    arrival: string;
    departure: string;
    halt: string;
  } | null;
  anvtStatus: 'upcoming' | 'current' | 'passed' | 'scheduled';
}

export interface RouteStation {
  stnCode: string;
  stnName: string;
  arrival: string;
  departure: string;
  halt: string;
  day?: string;
  platform?: string | number;
}

export interface LiveTimelinePoint {
  type?: 'stoppage' | 'intermediate';
  status?: 'passed' | 'current' | 'upcoming';
  stationCode: string;
  stationName: string;
  stationNameHindi?: string;
  platform?: string;
  distanceKm?: string;
  arrival?: { scheduled?: string; actual?: string; delay?: string };
  departure?: { scheduled?: string; actual?: string; delay?: string };
}

export interface CoachPositionItem {
  type: string;
  number: string;
  position: string | number;
  coachClass?: string;
  coachType?: string;
  variant?: string;
  coachNo?: string;
  operatedBy?: string;
}

export interface JourneyContext {
  sourceType: 'browse' | 'pnr' | 'live_status';
  isPnrVerified?: boolean;
  pnr?: string;
  trainNumber: string;
  trainName: string;
  coach: string;
  seatNumber: string;
  travelClass?: string;
  dateOfJourney?: string;
  formattedDate: string;
  boardingCode?: string;
  boardingName?: string;
  originCode?: string;
  originName?: string;
  destinationCode?: string;
  destinationName?: string;
  chartStatus?: string;
  statusNote?: string;
  lastUpdate?: string;
  currentStationCode?: string;
  progressPercent?: number;
  timeline?: LiveTimelinePoint[];
  routeStations?: RouteStation[];
  coachPosition?: CoachPositionItem[] | null;
  serviceability: ServiceabilityInfo;
}

export interface OrderItemLine {
  id: string;
  name: string;
  unit: string;
  price: number;
  quantity: number;
  image_url: string;
  category_id?: string;
  inferred_category?: string;
  vendor_id?: string;
  vendor_name?: string;
  note?: string;
}

export interface CategorizedItemGroup {
  category: string;
  items: OrderItemLine[];
  subtotal: number;
  item_count: number;
}

export interface VendorOrderSplit {
  vendor_id: string;
  vendor_name: string;
  vendor_zone: string;
  inferred_categories: string[];
  items: OrderItemLine[];
  subtotal: number;
  status: 'pending_vendor' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
  confirmed_at?: string | null;
}

export interface OrderRecord {
  id: string;
  order_code: string;
  user_id?: string | null;
  user_email?: string | null;
  user_name?: string | null;
  user_phone?: string | null;
  pnr_number: string | null;
  journey_date?: string | null;
  train_number: string;
  train_name: string;
  coach: string;
  seat_number: string;
  station_code: string;
  station_name: string;
  items: OrderItemLine[];
  categorized_items?: CategorizedItemGroup[];
  vendor_assignments?: VendorOrderSplit[];
  item_total: number;
  gst_amount?: number;
  handling_fee?: number;
  delivery_fee: number;
  grand_total: number;
  runner_tip?: number;
  payment_method: string;
  status: string;
  vendor_confirmed_at?: string | null;
  created_at: string;
}
