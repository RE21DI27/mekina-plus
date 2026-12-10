import type {
  InspectionStage,
  Listing,
  ListingStatus,
  PriceType,
  Role,
  SellerType,
  SubscriptionTierId,
  VehicleCategory,
} from '../types/domain';

export const ALLOWED_LISTING_TRANSITIONS: Record<ListingStatus, readonly ListingStatus[]> = {
  DRAFT: ['PENDING_MODERATION', 'ARCHIVED'],
  PENDING_MODERATION: ['PUBLISHED', 'REJECTED', 'DRAFT'],
  PUBLISHED: ['PAUSED', 'SOLD', 'EXPIRED', 'ARCHIVED'],
  REJECTED: ['DRAFT', 'PENDING_MODERATION', 'ARCHIVED'],
  PAUSED: ['PUBLISHED', 'SOLD', 'ARCHIVED'],
  SOLD: ['ARCHIVED'],
  EXPIRED: ['PENDING_MODERATION', 'ARCHIVED'],
  ARCHIVED: [],
};

export function canTransitionListing(from: ListingStatus, to: ListingStatus): boolean {
  return ALLOWED_LISTING_TRANSITIONS[from].includes(to);
}

export const INSPECTION_STAGE_ORDER: readonly InspectionStage[] = [
  'SUBMITTED',
  'SELLER_CONFIRMED',
  'ASSIGNED',
  'SCHEDULED',
  'COMPLETED',
  'REPORT_UPLOADED',
];

export function getNextInspectionStage(current: InspectionStage): InspectionStage | null {
  const idx = INSPECTION_STAGE_ORDER.indexOf(current);
  if (idx === -1 || idx >= INSPECTION_STAGE_ORDER.length - 1) return null;
  return INSPECTION_STAGE_ORDER[idx + 1];
}

export function canAdvanceInspectionStage(from: InspectionStage, to: InspectionStage): boolean {
  const fromIdx = INSPECTION_STAGE_ORDER.indexOf(from);
  const toIdx = INSPECTION_STAGE_ORDER.indexOf(to);
  return fromIdx !== -1 && toIdx === fromIdx + 1;
}

export function formatEtb(amount: number, priceType: PriceType = 'FIXED'): string {
  if (priceType === 'ON_REQUEST') {
    return 'Price on request';
  }
  return `ETB ${Math.round(amount).toLocaleString('en-US')}`;
}

export function formatMileage(km: number): string {
  if (km === 0) return '0 km (New)';
  return `${km.toLocaleString('en-US')} km`;
}

export function formatBrokerDisclosure(brokerName: string): string {
  return `Listed by Broker: ${brokerName} on behalf of Vehicle Owner`;
}

export function maskPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\s+/g, '');
  if (cleaned.length < 7) return '+251 9** *** ***';
  return `${cleaned.slice(0, 6)} *** ${cleaned.slice(-2)}`;
}

export function normalizeEthiopianPhone(raw: string): string | null {
  const digits = raw.replace(/[\s\-()]/g, '');
  if (/^\+251[79]\d{8}$/.test(digits)) {
    return `+251 ${digits.slice(4, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
  }
  if (/^251[79]\d{8}$/.test(digits)) {
    return `+251 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }
  if (/^0[79]\d{8}$/.test(digits)) {
    return `+251 ${digits.slice(1, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  if (/^[79]\d{8}$/.test(digits)) {
    return `+251 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
  }
  return null;
}

export function buildWhatsAppLink(phone: string, listing: Listing): string {
  const numericPhone = phone.replace(/[^\d]/g, '');
  const priceLabel = formatEtb(listing.priceEtb, listing.priceType);
  const url = `${window.location.origin}${window.location.pathname}#/vehicle/${listing.id}`;
  const text = `Hello, I saw your ${listing.specs.year} ${listing.specs.make} ${listing.specs.model} (${priceLabel}) on Mekina Plus. Is it still available? ${url}`;
  return `https://wa.me/${numericPhone}?text=${encodeURIComponent(text)}`;
}

export function getSellerListingQuota(
  sellerType: SellerType,
  tier: SubscriptionTierId | undefined,
  individualMax: number
): number | 'UNLIMITED' {
  if (sellerType === 'INDIVIDUAL' || sellerType === 'BROKER') {
    return individualMax;
  }
  if (tier === 'TIER_3') return 'UNLIMITED';
  if (tier === 'TIER_2') return 50;
  return 15;
}

export function isStaffRole(role: Role): boolean {
  return role === 'MODERATOR' || role === 'OPERATIONS_STAFF' || role === 'INSPECTOR' || role === 'ADMIN';
}

export function isSellerRole(role: Role): boolean {
  return role === 'INDIVIDUAL_SELLER' || role === 'DEALER' || role === 'IMPORTER' || role === 'BROKER';
}

export const CATEGORY_LABELS: Record<VehicleCategory, string> = {
  CARS: 'Passenger Cars',
  TRUCKS: 'Commercial Trucks',
  PICKUPS: 'Pickups',
  VANS_BUSES: 'Vans & Buses',
  MOTO_BAJAJ: 'Bajaj & Motorcycles',
};

export const CONDITION_LABELS: Record<Listing['specs']['condition'], string> = {
  BRAND_NEW: 'Brand New',
  FOREIGN_USED: 'Foreign Used',
  LOCAL_USED: 'Local Used',
};

export const POWERTRAIN_LABELS: Record<Listing['specs']['powertrain'], string> = {
  PETROL: 'Petrol',
  DIESEL: 'Diesel',
  HEV: 'Hybrid (HEV)',
  PHEV: 'Plug-in Hybrid (PHEV)',
  BEV: 'Electric (BEV)',
};

export const IMPORTER_STATUS_LABELS = {
  AVAILABLE_LOCALLY: 'Available Locally (Tax Paid)',
  IN_TRANSIT: 'In Transit',
  CUSTOMS_CLEARING: 'Customs Clearing',
  PRE_ORDER: 'Pre-Order',
} as const;

export const STATUS_LABELS: Record<ListingStatus, string> = {
  DRAFT: 'Draft',
  PENDING_MODERATION: 'Pending Review',
  PUBLISHED: 'Published',
  REJECTED: 'Rejected',
  PAUSED: 'Paused',
  SOLD: 'Sold',
  EXPIRED: 'Expired',
  ARCHIVED: 'Archived',
};

export const BADGE_LABELS: Record<string, string> = {
  PHONE_VERIFIED: 'Phone Verified',
  IDENTITY_VERIFIED: 'Identity Verified',
  BUSINESS_VERIFIED: 'Business Verified',
  IMPORTER_VERIFIED: 'Importer Verified',
  INSPECTED: 'Inspected',
  FEATURED: 'Featured',
};

export function levenshteinDistance(a: string, b: string): number {
  const s = a.toLowerCase();
  const t = b.toLowerCase();
  if (s === t) return 0;
  if (s.length === 0) return t.length;
  if (t.length === 0) return s.length;

  const prev = new Array<number>(t.length + 1);
  const curr = new Array<number>(t.length + 1);
  for (let j = 0; j <= t.length; j += 1) prev[j] = j;

  for (let i = 1; i <= s.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= t.length; j += 1) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= t.length; j += 1) prev[j] = curr[j];
  }
  return prev[t.length];
}

export function fuzzyMatchScore(query: string, listing: Listing): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;

  const haystack = [
    listing.title,
    listing.specs.make,
    listing.specs.model,
    listing.specs.variant,
    String(listing.specs.year),
    listing.location.city,
    listing.location.subCity ?? '',
    listing.specs.powertrain,
    listing.sellerName,
    CATEGORY_LABELS[listing.specs.category],
  ]
    .join(' ')
    .toLowerCase();

  if (haystack.includes(q)) return 100;

  const queryTokens = q.split(/\s+/).filter(Boolean);
  const hayTokens = haystack.split(/[\s\-/,]+/).filter(Boolean);

  let matchedTokens = 0;
  let score = 0;

  for (const qt of queryTokens) {
    if (haystack.includes(qt)) {
      matchedTokens += 1;
      score += 30;
      continue;
    }
    let bestDist = Infinity;
    for (const ht of hayTokens) {
      if (Math.abs(ht.length - qt.length) > 2) continue;
      const dist = levenshteinDistance(qt, ht);
      if (dist < bestDist) bestDist = dist;
    }
    const maxAllowed = qt.length >= 6 ? 2 : qt.length >= 4 ? 1 : 0;
    if (bestDist <= maxAllowed) {
      matchedTokens += 1;
      score += 22 - bestDist * 5;
    }
  }

  return matchedTokens === queryTokens.length ? score : 0;
}
