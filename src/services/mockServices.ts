import type {
  Listing,
  SearchFilters,
  User,
} from '../types/domain';
import { fuzzyMatchScore, normalizeEthiopianPhone } from './businessRules';

export function simulateDelay<T>(value: T, minMs = 300, maxMs = 520): Promise<T> {
  const delay = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(value), delay);
  });
}

export const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  category: '',
  make: '',
  model: '',
  priceMin: '',
  priceMax: '',
  yearMin: '',
  yearMax: '',
  powertrain: '',
  transmission: '',
  mileageMax: '',
  condition: '',
  sellerType: '',
  region: '',
  city: '',
  verifiedOnly: false,
  inspectedOnly: false,
  importerStatus: '',
  sortBy: 'RELEVANCE',
};

export function filterAndSortListings(
  listings: readonly Listing[],
  filters: SearchFilters
): Listing[] {
  const published = listings.filter((l) => l.status === 'PUBLISHED' && !l.autoHidden);

  const scored: { listing: Listing; score: number }[] = [];

  for (const l of published) {
    const score = fuzzyMatchScore(filters.query, l);
    if (filters.query.trim() && score === 0) continue;

    if (filters.category && l.specs.category !== filters.category) continue;
    if (filters.make && l.specs.make.toLowerCase() !== filters.make.toLowerCase()) continue;
    if (filters.model && !l.specs.model.toLowerCase().includes(filters.model.toLowerCase())) continue;

    if (filters.priceMin) {
      const min = Number(filters.priceMin);
      if (!Number.isNaN(min) && (l.priceType === 'ON_REQUEST' || l.priceEtb < min)) continue;
    }
    if (filters.priceMax) {
      const max = Number(filters.priceMax);
      if (!Number.isNaN(max) && (l.priceType === 'ON_REQUEST' || l.priceEtb > max)) continue;
    }
    if (filters.yearMin) {
      const yMin = Number(filters.yearMin);
      if (!Number.isNaN(yMin) && l.specs.year < yMin) continue;
    }
    if (filters.yearMax) {
      const yMax = Number(filters.yearMax);
      if (!Number.isNaN(yMax) && l.specs.year > yMax) continue;
    }
    if (filters.powertrain && l.specs.powertrain !== filters.powertrain) continue;
    if (filters.transmission && l.specs.transmission !== filters.transmission) continue;
    if (filters.mileageMax) {
      const mMax = Number(filters.mileageMax);
      if (!Number.isNaN(mMax) && l.specs.mileageKm > mMax) continue;
    }
    if (filters.condition && l.specs.condition !== filters.condition) continue;
    if (filters.sellerType && l.sellerType !== filters.sellerType) continue;
    if (filters.region && l.location.region !== filters.region) continue;
    if (filters.city && l.location.city !== filters.city) continue;
    if (filters.verifiedOnly) {
      const isVerified = l.badges.some(
        (b) =>
          b === 'IDENTITY_VERIFIED' ||
          b === 'BUSINESS_VERIFIED' ||
          b === 'IMPORTER_VERIFIED'
      );
      if (!isVerified) continue;
    }
    if (filters.inspectedOnly && !l.badges.includes('INSPECTED')) continue;
    if (filters.importerStatus && l.importerDetails?.stockStatus !== filters.importerStatus) {
      continue;
    }

    scored.push({ listing: l, score });
  }

  scored.sort((a, b) => {
    switch (filters.sortBy) {
      case 'PRICE_ASC':
        return (a.listing.priceEtb || Number.MAX_SAFE_INTEGER) - (b.listing.priceEtb || Number.MAX_SAFE_INTEGER);
      case 'PRICE_DESC':
        return (b.listing.priceEtb || 0) - (a.listing.priceEtb || 0);
      case 'YEAR_DESC':
        return b.listing.specs.year - a.listing.specs.year;
      case 'MILEAGE_ASC':
        return a.listing.specs.mileageKm - b.listing.specs.mileageKm;
      case 'NEWEST':
        return new Date(b.listing.createdAt).getTime() - new Date(a.listing.createdAt).getTime();
      case 'RELEVANCE':
      default: {
        const featDiff =
          Number(b.listing.badges.includes('FEATURED')) -
          Number(a.listing.badges.includes('FEATURED'));
        if (featDiff !== 0) return featDiff;
        if (b.score !== a.score) return b.score - a.score;
        return new Date(b.listing.createdAt).getTime() - new Date(a.listing.createdAt).getTime();
      }
    }
  });

  return scored.map((s) => s.listing);
}

export const listingService = {
  async search(listings: readonly Listing[], filters: SearchFilters): Promise<Listing[]> {
    return simulateDelay(filterAndSortListings(listings, filters), 280, 460);
  },
  async getById(listings: readonly Listing[], id: string): Promise<Listing | undefined> {
    return simulateDelay(listings.find((l) => l.id === id), 260, 420);
  },
};

export interface OtpRateState {
  requestTimestamps: number[];
  failedAttempts: number;
  lockedUntil: number | null;
}

export const authService = {
  async requestOtp(
    rawPhone: string,
    rateState: OtpRateState
  ): Promise<{ ok: true; normalizedPhone: string; expiresAt: number } | { ok: false; error: string }> {
    const normalized = normalizeEthiopianPhone(rawPhone);
    if (!normalized) {
      return simulateDelay({
        ok: false,
        error: 'Enter a valid Ethiopian mobile number (+251 9XX XXX XXX or +251 7XX XXX XXX).',
      });
    }
    const now = Date.now();
    if (rateState.lockedUntil && rateState.lockedUntil > now) {
      const mins = Math.ceil((rateState.lockedUntil - now) / 60000);
      return simulateDelay({
        ok: false,
        error: `Too many failed attempts. Please wait ${mins} minute(s) before trying again.`,
      });
    }
    const recentRequests = rateState.requestTimestamps.filter((ts) => now - ts < 15 * 60 * 1000);
    if (recentRequests.length >= 3) {
      return simulateDelay({
        ok: false,
        error: 'Maximum 3 OTP requests per 15 minutes reached. Please try again shortly.',
      });
    }
    return simulateDelay({
      ok: true,
      normalizedPhone: normalized,
      expiresAt: now + 5 * 60 * 1000,
    });
  },

  async verifyOtp(
    code: string,
    expiresAt: number
  ): Promise<{ ok: true } | { ok: false; error: string }> {
    if (Date.now() > expiresAt) {
      return simulateDelay({ ok: false, error: 'OTP has expired. Request a fresh 6-digit code.' });
    }
    if (code.trim() === '123456') {
      return simulateDelay({ ok: true });
    }
    return simulateDelay({ ok: false, error: 'Incorrect code. Use demo code 123456.' });
  },

  async authenticateAdmin(
    phoneOrEmail: string,
    passcode: string,
    users: readonly User[]
  ): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
    const normalized = phoneOrEmail.trim().toLowerCase();
    const staff = users.find(
      (u) =>
        (u.role === 'ADMIN' || u.role === 'MODERATOR' || u.role === 'OPERATIONS_STAFF' || u.role === 'INSPECTOR') &&
        (u.phone.replace(/\s+/g, '').includes(normalized.replace(/\s+/g, '')) ||
          u.name.toLowerCase().includes(normalized))
    );
    if (!staff || passcode.length < 4) {
      return simulateDelay({
        ok: false,
        error: 'Invalid staff credentials. Pick a quick staff account or enter passcode "admin123".',
      });
    }
    return simulateDelay({ ok: true, user: staff });
  },
};
