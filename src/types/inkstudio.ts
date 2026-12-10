export type DemoPlatform = 'website' | 'mobile' | 'admin' | 'admin-mobile';

export type AppThemeId =
  | 'aurora'
  | 'sunset'
  | 'peacock'
  | 'ocean'
  | 'carnival'
  | 'obsidian';

export type CategoryName =
  | 'Minimal'
  | 'Floral'
  | 'Geometric'
  | 'Traditional'
  | 'Realistic';

export type BodyPlacement =
  | 'Behind Ear'
  | 'Neck'
  | 'Nape (Back Neck)'
  | 'Collarbone'
  | 'Chest'
  | 'Sternum'
  | 'Ribs / Side'
  | 'Stomach / Abdomen'
  | 'Shoulder'
  | 'Upper Arm'
  | 'Inner Bicep'
  | 'Elbow'
  | 'Forearm'
  | 'Wrist'
  | 'Hand / Fingers'
  | 'Upper Back'
  | 'Shoulder Blade'
  | 'Back'
  | 'Spine'
  | 'Lower Back'
  | 'Hip / Waist'
  | 'Thigh'
  | 'Knee'
  | 'Leg'
  | 'Calf / Shin'
  | 'Ankle'
  | 'Foot / Toe';

export type TattooSize = 'Small' | 'Medium' | 'Large';

export type AppointmentStatus =
  | 'Pending confirmation'
  | 'Confirmed'
  | 'Rescheduled'
  | 'Completed'
  | 'Cancelled';

export type EnquiryStatus =
  | 'New'
  | 'Contact Pending'
  | 'Contacted'
  | 'Discussion'
  | 'Interested'
  | 'Converted'
  | 'Closed / Not Interested';

export type PaymentMethod = 'Razorpay' | 'Cash' | 'Card/POS' | 'UPI';
export type PaymentType = 'Advance' | 'Balance' | 'Full';
export type PaymentStatus = 'Verified' | 'Pending' | 'Refunded';

export type ArtworkKey =
  | 'crescent_wave'
  | 'peony_botanical'
  | 'sacred_mandala'
  | 'dagger_rose'
  | 'koi_ink'
  | 'geometric_wolf'
  | 'fineline_lotus'
  | 'neotrad_swallow'
  | 'minimal_compass'
  | 'realistic_owl'
  | 'sun_moon_celestial'
  | 'sakura_constellation'
  | 'wildflower_bouquet'
  | 'hummingbird_hibiscus'
  | 'geometric_phoenix'
  | 'traditional_tiger'
  | 'watercolor_butterfly'
  | 'dragon_scroll'
  | 'prism_whale'
  | 'phoenix_feather'
  | 'emerald_fern'
  | 'celestial_saturn'
  | 'golden_lion_crest'
  | 'indigo_crane';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  role: 'customer' | 'admin' | 'artist';
  city?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: CategoryName;
  description: string;
  active: boolean;
}

export interface TattooDesign {
  id: string;
  title: string;
  category: CategoryName;
  styleNote: string;
  inkPalette?: 'Full Color' | 'Watercolor' | 'Black & Gold' | 'Black & Grey';
  artistId: string;
  description: string;
  artworkKey: ArtworkKey;
  customImageUrl?: string;
  basePrice: number;
  estimatedMinutes: number;
  popularity: number;
  active: boolean;
  recommendedPlacements: BodyPlacement[];
}

export interface Artist {
  id: string;
  name: string;
  roleTitle: string;
  specialties: CategoryName[];
  workingHours: string;
  experienceYears: number;
  bio: string;
  active: boolean;
  defaultSlots: string[];
  blockedSlotsByDate: Record<string, string[]>;
}

export interface DiscountRule {
  id: string;
  code: string;
  label: string;
  type: 'percent' | 'flat';
  value: number;
  active: boolean;
  validUntil: string;
}

export interface PricingSettings {
  sizeCharges: Record<TattooSize, number>;
  placementCharges: Record<BodyPlacement, number>;
  taxName: string;
  taxRatePercent: number;
  taxActive: boolean;
  advancePercent: number;
}

export type ModelGender = 'men' | 'women';
export type InkMode = 'color' | 'bw';
export type ComboLayout = 'layered' | 'vertical' | 'horizontal';

export interface QuoteBreakdown {
  basePrice: number;
  comboCharge: number;
  sizeCharge: number;
  placementCharge: number;
  subtotal: number;
  discountCode: string;
  discountAmount: number;
  taxableAmount: number;
  taxName: string;
  taxRatePercent: number;
  taxAmount: number;
  total: number;
  recommendedAdvance: number;
}

export interface Appointment {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  designId: string;
  designTitle: string;
  combinedDesignIds?: string[];
  inkMode?: InkMode;
  comboLayout?: ComboLayout;
  artistId: string;
  placement: BodyPlacement;
  size: TattooSize;
  date: string;
  slot: string;
  referenceNotes: string;
  consentSigned: boolean;
  quote: QuoteBreakdown;
  advancePaid: number;
  totalPaid: number;
  status: AppointmentStatus;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  customerId: string;
  name: string;
  phone: string;
  tattooIdea: string;
  budgetRange: string;
  message: string;
  preferredPlacement?: BodyPlacement;
  followUpNote: string;
  assignedArtistId?: string;
  status: EnquiryStatus;
  convertedAppointmentId?: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  appointmentId: string;
  customerId: string;
  customerName: string;
  designTitle: string;
  amount: number;
  method: PaymentMethod;
  gatewayRef: string;
  type: PaymentType;
  status: PaymentStatus;
  paidAt: string;
}

export interface StudioNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}
