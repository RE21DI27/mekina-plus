export type Role =
  | 'VISITOR'
  | 'BUYER'
  | 'INDIVIDUAL_SELLER'
  | 'DEALER'
  | 'IMPORTER'
  | 'BROKER'
  | 'MODERATOR'
  | 'OPERATIONS_STAFF'
  | 'INSPECTOR'
  | 'ADMIN';

export type SellerType = 'INDIVIDUAL' | 'DEALER' | 'IMPORTER' | 'BROKER';

export type VehicleCategory =
  | 'CARS'
  | 'TRUCKS'
  | 'PICKUPS'
  | 'VANS_BUSES'
  | 'MOTO_BAJAJ';

export type BodyStyle =
  | 'SEDAN'
  | 'SUV'
  | 'HATCHBACK'
  | 'PICKUP'
  | 'EV_CROSSOVER'
  | 'VAN_MINIBUS'
  | 'TRUCK'
  | 'MOTORCYCLE'
  | 'BAJAJ';

export type Powertrain = 'PETROL' | 'DIESEL' | 'HEV' | 'PHEV' | 'BEV';

export type Transmission = 'AUTOMATIC' | 'MANUAL' | 'CVT' | 'AMT';

export type VehicleCondition = 'BRAND_NEW' | 'FOREIGN_USED' | 'LOCAL_USED';

export type PriceType = 'FIXED' | 'NEGOTIABLE' | 'ON_REQUEST';

export type ImporterStockStatus =
  | 'AVAILABLE_LOCALLY'
  | 'IN_TRANSIT'
  | 'CUSTOMS_CLEARING'
  | 'PRE_ORDER';

export type ListingStatus =
  | 'DRAFT'
  | 'PENDING_MODERATION'
  | 'PUBLISHED'
  | 'REJECTED'
  | 'PAUSED'
  | 'SOLD'
  | 'EXPIRED'
  | 'ARCHIVED';

export type VerificationBadge =
  | 'PHONE_VERIFIED'
  | 'IDENTITY_VERIFIED'
  | 'BUSINESS_VERIFIED'
  | 'IMPORTER_VERIFIED'
  | 'INSPECTED'
  | 'FEATURED';

export type VerificationDocType =
  | 'FAYDA_ID'
  | 'PASSPORT'
  | 'TRADE_LICENSE'
  | 'IMPORT_LICENSE';

export type VerificationStatus = 'NOT_SUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED';

export type InspectionStage =
  | 'SUBMITTED'
  | 'SELLER_CONFIRMED'
  | 'ASSIGNED'
  | 'SCHEDULED'
  | 'COMPLETED'
  | 'REPORT_UPLOADED';

export type ReportCategory =
  | 'MISLEADING_INFO'
  | 'SUSPECTED_FRAUD'
  | 'DUPLICATE_LISTING'
  | 'WRONG_PRICE'
  | 'ALREADY_SOLD'
  | 'OFFENSIVE_CONTENT';

export type SubscriptionTierId = 'TIER_1' | 'TIER_2' | 'TIER_3';

export interface VehicleLocation {
  region: string;
  city: string;
  subCity?: string;
  woreda?: string;
  neighborhood?: string;
}

export interface VehiclePhoto {
  id: string;
  label: string;
  angle: 'FRONT_3_4' | 'SIDE' | 'INTERIOR' | 'REAR' | 'ENGINE' | 'DASHBOARD';
  gradientFrom: string;
  gradientTo: string;
  bodyColor: string;
  dataUrl?: string;
}

export interface VehicleSpecs {
  category: VehicleCategory;
  bodyStyle: BodyStyle;
  make: string;
  model: string;
  variant: string;
  year: number;
  condition: VehicleCondition;
  mileageKm: number;
  powertrain: Powertrain;
  transmission: Transmission;
  drivetrain: 'FWD' | 'RWD' | 'AWD' | '4WD';
  exteriorColor: string;
  interiorColor: string;
  seats: number;
  doors?: number;
  engineCc?: number;
  batteryKwh?: number;
  chargingPort?: 'GB/T' | 'CCS2' | 'Type 2' | 'CHAdeMO';
  rangeKm?: number;
  payloadKg?: number;
  vinMasked: string;
}

export interface VehicleDeclarations {
  accidentFree: boolean;
  serviceHistoryAvailable: boolean;
  odometerVerified: boolean;
  customsDutyPaid: boolean;
  notes?: string;
}

export interface ImporterDetails {
  stockStatus: ImporterStockStatus;
  portOfOrigin: string;
  transitPort: string;
  etaDate?: string;
  batchReference?: string;
}

export interface AutomatedFlags {
  duplicateDetected: boolean;
  priceAnomaly: 'NONE' | 'SUSPICIOUSLY_LOW' | 'SUSPICIOUSLY_HIGH';
  imageQualityWarning: boolean;
  notes: string[];
}

export interface Listing {
  id: string;
  slug: string;
  sellerId: string;
  sellerType: SellerType;
  sellerName: string;
  brokerOwnerName?: string;
  status: ListingStatus;
  title: string;
  description: string;
  priceEtb: number;
  priceType: PriceType;
  location: VehicleLocation;
  specs: VehicleSpecs;
  declarations: VehicleDeclarations;
  importerDetails?: ImporterDetails;
  photos: VehiclePhoto[];
  badges: VerificationBadge[];
  featuredUntil?: string;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  viewsCount: number;
  phoneRevealsCount: number;
  chatsCount: number;
  reportCount: number;
  autoHidden?: boolean;
  rejectionReason?: string;
  rejectionCode?: string;
  automatedFlags: AutomatedFlags;
  inspectionReportId?: string;
}

export interface SellerProfile {
  id: string;
  slug: string;
  userId: string;
  sellerType: SellerType;
  displayName: string;
  businessName?: string;
  phone: string;
  whatsappPhone: string;
  city: string;
  address: string;
  operatingHours?: string;
  about: string;
  badges: VerificationBadge[];
  verificationStatus: VerificationStatus;
  onboardingComplete: boolean;
  subscriptionTier?: SubscriptionTierId;
  activeBoostsRemaining: number;
  suspended: boolean;
  joinedAt: string;
  responseRatePercent: number;
  avgResponseTime: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  city: string;
  role: Role;
  sellerId?: string;
  phoneVerified: boolean;
  suspended: boolean;
  createdAt: string;
  notificationPrefs: {
    newMatchingListings: boolean;
    priceDrops: boolean;
    messages: boolean;
    inspectionUpdates: boolean;
    smsAlerts: boolean;
  };
}

export interface PriceInsightResult {
  tier: 'UNAVAILABLE' | 'RANGE_ONLY' | 'FULL_EVALUATION';
  sampleSize: number;
  cohortLabel: string;
  q1?: number;
  median?: number;
  q3?: number;
  min?: number;
  max?: number;
  askingPrice: number;
  position?: 'BELOW_MARKET' | 'WITHIN_MARKET' | 'ABOVE_MARKET';
  percentFromMedian?: number;
  disclaimer: string;
}

export interface SearchFilters {
  query: string;
  category: VehicleCategory | '';
  make: string;
  model: string;
  priceMin: string;
  priceMax: string;
  yearMin: string;
  yearMax: string;
  powertrain: Powertrain | '';
  transmission: Transmission | '';
  mileageMax: string;
  condition: VehicleCondition | '';
  sellerType: SellerType | '';
  region: string;
  city: string;
  verifiedOnly: boolean;
  inspectedOnly: boolean;
  importerStatus: ImporterStockStatus | '';
  sortBy: 'RELEVANCE' | 'PRICE_ASC' | 'PRICE_DESC' | 'YEAR_DESC' | 'MILEAGE_ASC' | 'NEWEST';
}

export interface SavedSearch {
  id: string;
  userId: string;
  name: string;
  filters: SearchFilters;
  paused: boolean;
  createdAt: string;
  matchCount: number;
}

export type NotificationCategory = 'NEW_LISTING' | 'ALERT' | 'MESSAGE' | 'INSPECTION' | 'SYSTEM';

export interface NotificationItem {
  id: string;
  userId: string;
  category: NotificationCategory;
  title: string;
  body: string;
  targetPath: string;
  listingId?: string;
  read: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  body: string;
  createdAt: string;
  pending?: boolean;
}

export interface ChatConversation {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPriceEtb: number;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  unreadCount: number;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface InspectionCheckpoint {
  section: 'STRUCTURE' | 'MECHANICS' | 'ELECTRICAL' | 'SAFETY' | 'EV_BATTERY';
  item: string;
  status: 'PASS' | 'ATTENTION' | 'FAIL';
  notes: string;
}

export interface InspectionReport {
  id: string;
  inspectionRequestId: string;
  listingId: string;
  fileName: string;
  uploadedBy: string;
  uploadedAt: string;
  overallGrade: 'A' | 'B+' | 'B' | 'C';
  summary: string;
  evBatterySohPercent?: number;
  sha256Checksum: string;
  checkpoints: InspectionCheckpoint[];
}

export interface InspectionTimelineEvent {
  stage: InspectionStage;
  timestamp: string;
  actor: string;
  note: string;
}

export interface InspectionRequest {
  id: string;
  listingId: string;
  listingTitle: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  center: string;
  preferredDate: string;
  preferredTime: string;
  scheduledDate?: string;
  scheduledTime?: string;
  inspectorName?: string;
  notes: string;
  stage: InspectionStage;
  timeline: InspectionTimelineEvent[];
  reportId?: string;
  createdAt: string;
}

export interface ReportRecord {
  id: string;
  listingId: string;
  listingTitle: string;
  reporterId: string;
  reporterName: string;
  category: ReportCategory;
  details: string;
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
  createdAt: string;
  resolvedBy?: string;
  resolutionNote?: string;
}

export interface VerificationSubmission {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerType: SellerType;
  docType: VerificationDocType;
  docNumber: string;
  fileName: string;
  status: VerificationStatus;
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface PromotionRecord {
  id: string;
  listingId: string;
  listingTitle: string;
  sellerId: string;
  sellerName: string;
  type: 'FEATURED' | 'BOOST';
  durationDays: 7 | 14 | 30;
  priceEtb: number;
  status: 'AWAITING_PAYMENT' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  paymentReference?: string;
  requestedAt: string;
  startDate?: string;
  endDate?: string;
}

export interface SubscriptionPlan {
  id: SubscriptionTierId;
  name: string;
  audience: string;
  monthlyPriceEtb: number;
  maxActiveListings: number | 'UNLIMITED';
  verifiedBadgeIncluded: boolean;
  monthlyBoosts: number;
  leadAnalytics: boolean;
  storefrontBanner: boolean;
}

export interface SubscriptionRequest {
  id: string;
  sellerId: string;
  sellerName: string;
  tierId: SubscriptionTierId;
  status: 'AWAITING_PAYMENT' | 'ACTIVE' | 'EXPIRED';
  requestedAt: string;
  activatedAt?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: Role;
  action: string;
  targetType: 'LISTING' | 'USER' | 'VERIFICATION' | 'INSPECTION' | 'PROMOTION' | 'SUBSCRIPTION' | 'SETTINGS' | 'CATALOG' | 'REPORT';
  targetId: string;
  before: string;
  after: string;
}

export interface PlatformSettings {
  individualMaxActiveListings: number;
  phoneRevealsPerHour: number;
  listingExpiryDays: number;
  autoHideReportThreshold: number;
  maxCompareVehicles: number;
  maxChatMessagesPerMinute: number;
}

export interface CatalogMake {
  id: string;
  name: string;
  categories: VehicleCategory[];
  models: string[];
  popular: boolean;
}

export interface LocationNode {
  region: string;
  cities: {
    name: string;
    subCities?: string[];
  }[];
}

export interface PrototypeFigure {
  fig: string;
  name: string;
  group: 'CLIENT_MOBILE' | 'BUYER' | 'SELLER' | 'ADMIN_OPS';
  actor: string;
  route: string;
  status: 'BUILT' | 'COMING_NEXT';
  recommendedRole?: Role;
}
