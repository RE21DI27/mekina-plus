import React, { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import type {
  AuditLogEntry,
  CatalogMake,
  ChatConversation,
  InspectionReport,
  InspectionRequest,
  InspectionStage,
  Listing,
  ListingStatus,
  LocationNode,
  NotificationItem,
  PlatformSettings,
  PromotionRecord,
  ReportCategory,
  ReportRecord,
  Role,
  SavedSearch,
  SearchFilters,
  SellerProfile,
  SellerType,
  SubscriptionRequest,
  SubscriptionTierId,
  User,
  VerificationBadge,
  VerificationDocType,
  VerificationSubmission,
} from '../types/domain';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_CATALOG_MAKES,
  INITIAL_CHATS,
  INITIAL_INSPECTION_REPORTS,
  INITIAL_INSPECTION_REQUESTS,
  INITIAL_LISTINGS,
  INITIAL_LOCATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROMOTIONS,
  INITIAL_REPORTS,
  INITIAL_SAVED_SEARCHES,
  INITIAL_SELLERS,
  INITIAL_SETTINGS,
  INITIAL_SUBSCRIPTION_REQUESTS,
  INITIAL_USERS,
  INITIAL_VERIFICATIONS,
} from '../data/seedData';
import {
  canAdvanceInspectionStage,
  canTransitionListing,
} from '../services/businessRules';

export interface ToastItem {
  id: string;
  tone: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}

export interface PendingAuthAction {
  returnTo: string;
  label?: string;
}

interface PersistedSlice {
  role: Role;
  userId: string | null;
  compareIds: string[];
  favoriteIds: string[];
  recentlyViewedIds: string[];
  savedSearches: SavedSearch[];
  phoneRevealTimestamps: number[];
  darkMode: boolean;
  showFigureLabels: boolean;
  onboardingSeen: boolean;
  listingDraft: Partial<Listing> | null;
}

export interface AppState {
  role: Role;
  currentUser: User | null;
  users: User[];
  sellers: SellerProfile[];
  listings: Listing[];
  compareIds: string[];
  favoriteIds: string[];
  recentlyViewedIds: string[];
  savedSearches: SavedSearch[];
  notifications: NotificationItem[];
  chats: ChatConversation[];
  inspections: InspectionRequest[];
  inspectionReports: InspectionReport[];
  reports: ReportRecord[];
  verifications: VerificationSubmission[];
  promotions: PromotionRecord[];
  subscriptionRequests: SubscriptionRequest[];
  auditLogs: AuditLogEntry[];
  catalogMakes: CatalogMake[];
  locations: LocationNode[];
  settings: PlatformSettings;
  phoneRevealTimestamps: number[];
  revealedListingIds: string[];
  darkMode: boolean;
  showFigureLabels: boolean;
  onboardingSeen: boolean;
  listingDraft: Partial<Listing> | null;
  pendingAuthAction: PendingAuthAction | null;
  toasts: ToastItem[];
}

const STORAGE_KEY = 'mekina_plus_state_v1';

function safeReadStorage(): Partial<PersistedSlice> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedSlice>;
  } catch {
    return {};
  }
}

function safeWriteStorage(slice: PersistedSlice): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slice));
  } catch {
    // Ignore quota or privacy mode errors
  }
}

function findUserForRole(role: Role, users: User[]): User | null {
  if (role === 'VISITOR') return null;
  return users.find((u) => u.role === role) ?? null;
}

function createInitialState(): AppState {
  const saved = safeReadStorage();
  const initialRole: Role = saved.role ?? 'VISITOR';
  const currentUser = saved.userId
    ? INITIAL_USERS.find((u) => u.id === saved.userId) ?? findUserForRole(initialRole, INITIAL_USERS)
    : findUserForRole(initialRole, INITIAL_USERS);

  return {
    role: initialRole,
    currentUser,
    users: INITIAL_USERS,
    sellers: INITIAL_SELLERS,
    listings: INITIAL_LISTINGS,
    compareIds: saved.compareIds ?? ['lst-corolla-1', 'lst-byd-1', 'lst-hilux-1'],
    favoriteIds: saved.favoriteIds ?? ['lst-corolla-1', 'lst-lc300', 'lst-sold-corolla'],
    recentlyViewedIds: saved.recentlyViewedIds ?? ['lst-corolla-1', 'lst-byd-1', 'lst-hilux-1', 'lst-lc300'],
    savedSearches: saved.savedSearches ?? INITIAL_SAVED_SEARCHES,
    notifications: INITIAL_NOTIFICATIONS,
    chats: INITIAL_CHATS,
    inspections: INITIAL_INSPECTION_REQUESTS,
    inspectionReports: INITIAL_INSPECTION_REPORTS,
    reports: INITIAL_REPORTS,
    verifications: INITIAL_VERIFICATIONS,
    promotions: INITIAL_PROMOTIONS,
    subscriptionRequests: INITIAL_SUBSCRIPTION_REQUESTS,
    auditLogs: INITIAL_AUDIT_LOGS,
    catalogMakes: INITIAL_CATALOG_MAKES,
    locations: INITIAL_LOCATIONS,
    settings: INITIAL_SETTINGS,
    phoneRevealTimestamps: saved.phoneRevealTimestamps ?? [],
    revealedListingIds: [],
    darkMode: saved.darkMode ?? false,
    showFigureLabels: saved.showFigureLabels ?? false,
    onboardingSeen: saved.onboardingSeen ?? false,
    listingDraft: saved.listingDraft ?? null,
    pendingAuthAction: null,
    toasts: [],
  };
}

type Action =
  | { type: 'SWITCH_DEMO_ROLE'; role: Role }
  | { type: 'SIGN_IN_USER'; user: User }
  | { type: 'SIGN_OUT' }
  | { type: 'SET_PENDING_AUTH'; pending: PendingAuthAction | null }
  | { type: 'TOGGLE_DARK_MODE' }
  | { type: 'TOGGLE_FIGURE_LABELS' }
  | { type: 'MARK_ONBOARDING_SEEN' }
  | { type: 'ADD_TOAST'; toast: ToastItem }
  | { type: 'DISMISS_TOAST'; id: string }
  | { type: 'TOGGLE_FAVORITE'; listingId: string }
  | { type: 'TOGGLE_COMPARE'; listingId: string }
  | { type: 'CLEAR_COMPARE' }
  | { type: 'RECORD_VIEW'; listingId: string }
  | { type: 'REVEAL_PHONE'; listingId: string; timestamp: number }
  | { type: 'SAVE_SEARCH'; name: string; filters: SearchFilters }
  | { type: 'UPDATE_SAVED_SEARCH'; id: string; name?: string; paused?: boolean }
  | { type: 'DELETE_SAVED_SEARCH'; id: string }
  | { type: 'MARK_NOTIFICATION_READ'; id: string }
  | { type: 'MARK_ALL_NOTIFICATIONS_READ' }
  | { type: 'SEND_CHAT_MESSAGE'; listingId: string; body: string; conversationId?: string }
  | { type: 'MARK_CHAT_READ'; conversationId: string }
  | { type: 'CREATE_INSPECTION'; request: InspectionRequest }
  | {
      type: 'ADVANCE_INSPECTION';
      id: string;
      nextStage: InspectionStage;
      note: string;
      inspectorName?: string;
      scheduledDate?: string;
      scheduledTime?: string;
      report?: InspectionReport;
    }
  | { type: 'SUBMIT_REPORT'; listingId: string; category: ReportCategory; details: string }
  | { type: 'RESOLVE_REPORT'; reportId: string; status: 'RESOLVED' | 'DISMISSED'; note: string }
  | { type: 'UPDATE_USER_PROFILE'; name: string; city: string; phone?: string; notificationPrefs?: User['notificationPrefs'] }
  | { type: 'SAVE_LISTING_DRAFT'; draft: Partial<Listing> | null }
  | { type: 'CREATE_LISTING'; listing: Listing }
  | { type: 'UPDATE_LISTING'; listing: Listing }
  | { type: 'TRANSITION_LISTING_STATUS'; listingId: string; to: ListingStatus; rejectionReason?: string; rejectionCode?: string }
  | { type: 'UPDATE_IMPORTER_STOCK'; listingId: string; stockStatus: NonNullable<Listing['importerDetails']>['stockStatus']; portOfOrigin: string; etaDate?: string }
  | { type: 'UPDATE_SELLER_PROFILE'; sellerId: string; patch: Partial<SellerProfile> }
  | { type: 'SUBMIT_VERIFICATION'; sellerId: string; docType: VerificationDocType; docNumber: string; fileName: string }
  | { type: 'REVIEW_VERIFICATION'; id: string; approve: boolean; reason?: string }
  | { type: 'REQUEST_PROMOTION'; promo: PromotionRecord }
  | { type: 'ACTIVATE_PROMOTION'; id: string }
  | { type: 'REQUEST_SUBSCRIPTION'; sellerId: string; tierId: SubscriptionTierId }
  | { type: 'ACTIVATE_SUBSCRIPTION'; id: string }
  | { type: 'TOGGLE_USER_SUSPEND'; userId: string }
  | { type: 'CHANGE_USER_ROLE'; userId: string; role: Role }
  | { type: 'UPDATE_SETTINGS'; settings: PlatformSettings }
  | { type: 'ADD_CATALOG_MAKE'; make: CatalogMake }
  | { type: 'ADD_CATALOG_MODEL'; makeId: string; model: string }
  | { type: 'ADD_LOCATION_CITY'; region: string; city: string };

function makeAudit(
  state: AppState,
  action: string,
  targetType: AuditLogEntry['targetType'],
  targetId: string,
  before: string,
  after: string
): AuditLogEntry {
  return {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
    actorId: state.currentUser?.id ?? 'system',
    actorName: state.currentUser?.name ?? 'System',
    actorRole: state.role,
    action,
    targetType,
    targetId,
    before,
    after,
  };
}

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SWITCH_DEMO_ROLE': {
      const targetUser = findUserForRole(action.role, state.users);
      return { ...state, role: action.role, currentUser: targetUser };
    }
    case 'SIGN_IN_USER': {
      const exists = state.users.some((u) => u.id === action.user.id);
      const users = exists
        ? state.users.map((u) => (u.id === action.user.id ? action.user : u))
        : [action.user, ...state.users];
      return {
        ...state,
        users,
        role: action.user.role,
        currentUser: action.user,
      };
    }
    case 'SIGN_OUT':
      return { ...state, role: 'VISITOR', currentUser: null };
    case 'SET_PENDING_AUTH':
      return { ...state, pendingAuthAction: action.pending };
    case 'TOGGLE_DARK_MODE':
      return { ...state, darkMode: !state.darkMode };
    case 'TOGGLE_FIGURE_LABELS':
      return { ...state, showFigureLabels: !state.showFigureLabels };
    case 'MARK_ONBOARDING_SEEN':
      return { ...state, onboardingSeen: true };
    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts.slice(-3), action.toast] };
    case 'DISMISS_TOAST':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.id) };

    case 'TOGGLE_FAVORITE': {
      const exists = state.favoriteIds.includes(action.listingId);
      return {
        ...state,
        favoriteIds: exists
          ? state.favoriteIds.filter((id) => id !== action.listingId)
          : [action.listingId, ...state.favoriteIds],
      };
    }
    case 'TOGGLE_COMPARE': {
      const exists = state.compareIds.includes(action.listingId);
      if (exists) {
        return { ...state, compareIds: state.compareIds.filter((id) => id !== action.listingId) };
      }
      if (state.compareIds.length >= state.settings.maxCompareVehicles) {
        return state;
      }
      return { ...state, compareIds: [...state.compareIds, action.listingId] };
    }
    case 'CLEAR_COMPARE':
      return { ...state, compareIds: [] };

    case 'RECORD_VIEW': {
      const nextViewed = [action.listingId, ...state.recentlyViewedIds.filter((id) => id !== action.listingId)].slice(0, 12);
      const listings = state.listings.map((l) =>
        l.id === action.listingId ? { ...l, viewsCount: l.viewsCount + 1 } : l
      );
      return { ...state, recentlyViewedIds: nextViewed, listings };
    }

    case 'REVEAL_PHONE': {
      const hourAgo = action.timestamp - 3600 * 1000;
      const recent = [...state.phoneRevealTimestamps.filter((ts) => ts > hourAgo), action.timestamp];
      const revealedListingIds = state.revealedListingIds.includes(action.listingId)
        ? state.revealedListingIds
        : [...state.revealedListingIds, action.listingId];
      const listings = state.listings.map((l) =>
        l.id === action.listingId ? { ...l, phoneRevealsCount: l.phoneRevealsCount + 1 } : l
      );
      return { ...state, phoneRevealTimestamps: recent, revealedListingIds, listings };
    }

    case 'SAVE_SEARCH': {
      const newSearch: SavedSearch = {
        id: `ss-${Date.now()}`,
        userId: state.currentUser?.id ?? 'usr-buyer-1',
        name: action.name.trim() || 'Saved Vehicle Search',
        filters: action.filters,
        paused: false,
        createdAt: new Date().toISOString(),
        matchCount: state.listings.filter((l) => l.status === 'PUBLISHED').length,
      };
      return { ...state, savedSearches: [newSearch, ...state.savedSearches] };
    }
    case 'UPDATE_SAVED_SEARCH':
      return {
        ...state,
        savedSearches: state.savedSearches.map((s) =>
          s.id === action.id
            ? { ...s, name: action.name ?? s.name, paused: action.paused ?? s.paused }
            : s
        ),
      };
    case 'DELETE_SAVED_SEARCH':
      return { ...state, savedSearches: state.savedSearches.filter((s) => s.id !== action.id) };

    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) => (n.id === action.id ? { ...n, read: true } : n)),
      };
    case 'MARK_ALL_NOTIFICATIONS_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      };

    case 'SEND_CHAT_MESSAGE': {
      const senderId = state.currentUser?.id ?? 'usr-buyer-1';
      const senderName = state.currentUser?.name ?? 'Buyer';
      const existing = action.conversationId
        ? state.chats.find((c) => c.id === action.conversationId)
        : state.chats.find((c) => c.listingId === action.listingId && c.buyerId === senderId);

      const nowIso = new Date().toISOString();
      if (existing) {
        const msg = {
          id: `msg-${Date.now()}`,
          conversationId: existing.id,
          senderId,
          senderName,
          body: action.body,
          createdAt: nowIso,
        };
        return {
          ...state,
          chats: state.chats.map((c) =>
            c.id === existing.id ? { ...c, updatedAt: nowIso, messages: [...c.messages, msg] } : c
          ),
        };
      }

      const listing = state.listings.find((l) => l.id === action.listingId);
      if (!listing) return state;
      const newConvId = `chat-${Date.now()}`;
      const newConv: ChatConversation = {
        id: newConvId,
        listingId: listing.id,
        listingTitle: listing.title,
        listingPriceEtb: listing.priceEtb,
        buyerId: senderId,
        buyerName: senderName,
        sellerId: listing.sellerId,
        sellerName: listing.sellerName,
        unreadCount: 0,
        updatedAt: nowIso,
        messages: [
          {
            id: `msg-${Date.now()}`,
            conversationId: newConvId,
            senderId,
            senderName,
            body: action.body,
            createdAt: nowIso,
          },
        ],
      };
      return {
        ...state,
        chats: [newConv, ...state.chats],
        listings: state.listings.map((l) =>
          l.id === listing.id ? { ...l, chatsCount: l.chatsCount + 1 } : l
        ),
      };
    }

    case 'MARK_CHAT_READ':
      return {
        ...state,
        chats: state.chats.map((c) => (c.id === action.conversationId ? { ...c, unreadCount: 0 } : c)),
      };

    case 'CREATE_INSPECTION': {
      const notif: NotificationItem = {
        id: `ntf-${Date.now()}`,
        userId: action.request.buyerId,
        category: 'INSPECTION',
        title: 'Inspection Request Submitted',
        body: `Requested inspection for ${action.request.listingTitle} at ${action.request.center}.`,
        targetPath: '/buyer/inspections',
        listingId: action.request.listingId,
        read: false,
        createdAt: new Date().toISOString(),
      };
      return {
        ...state,
        inspections: [action.request, ...state.inspections],
        notifications: [notif, ...state.notifications],
      };
    }

    case 'ADVANCE_INSPECTION': {
      const target = state.inspections.find((i) => i.id === action.id);
      if (!target || !canAdvanceInspectionStage(target.stage, action.nextStage)) {
        return state;
      }
      const actor = state.currentUser?.name ?? 'Operations Staff';
      const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
      const updatedInsp: InspectionRequest = {
        ...target,
        stage: action.nextStage,
        inspectorName: action.inspectorName ?? target.inspectorName,
        scheduledDate: action.scheduledDate ?? target.scheduledDate,
        scheduledTime: action.scheduledTime ?? target.scheduledTime,
        reportId: action.report?.id ?? target.reportId,
        timeline: [
          ...target.timeline,
          { stage: action.nextStage, timestamp: nowStr, actor, note: action.note },
        ],
      };
      const inspectionReports = action.report
        ? [action.report, ...state.inspectionReports]
        : state.inspectionReports;

      const listings: Listing[] =
        action.nextStage === 'REPORT_UPLOADED' && action.report
          ? state.listings.map((l) =>
              l.id === target.listingId
                ? {
                    ...l,
                    inspectionReportId: action.report!.id,
                    badges: l.badges.includes('INSPECTED')
                      ? l.badges
                      : [...l.badges, 'INSPECTED' as VerificationBadge],
                  }
                : l
            )
          : state.listings;

      const notif: NotificationItem = {
        id: `ntf-${Date.now()}`,
        userId: target.buyerId,
        category: 'INSPECTION',
        title: `Inspection: ${action.nextStage.replace('_', ' ')}`,
        body: `${target.listingTitle} — ${action.note}`,
        targetPath:
          action.nextStage === 'REPORT_UPLOADED'
            ? `/buyer/inspections/${target.id}/report`
            : '/buyer/inspections',
        listingId: target.listingId,
        read: false,
        createdAt: new Date().toISOString(),
      };

      const audit = makeAudit(
        state,
        `INSPECTION_${action.nextStage}`,
        'INSPECTION',
        target.id,
        `Stage: ${target.stage}`,
        `Stage: ${action.nextStage}`
      );

      return {
        ...state,
        inspections: state.inspections.map((i) => (i.id === target.id ? updatedInsp : i)),
        inspectionReports,
        listings,
        notifications: [notif, ...state.notifications],
        auditLogs: [audit, ...state.auditLogs],
      };
    }

    case 'SUBMIT_REPORT': {
      const listing = state.listings.find((l) => l.id === action.listingId);
      if (!listing) return state;
      const reporterId = state.currentUser?.id ?? 'usr-buyer-1';
      if (state.reports.some((r) => r.listingId === action.listingId && r.reporterId === reporterId)) {
        return state;
      }
      const newReport: ReportRecord = {
        id: `rpt-${Date.now()}`,
        listingId: listing.id,
        listingTitle: listing.title,
        reporterId,
        reporterName: state.currentUser?.name ?? 'User',
        category: action.category,
        details: action.details,
        status: 'OPEN',
        createdAt: new Date().toISOString(),
      };
      const nextCount = listing.reportCount + 1;
      const autoHide = nextCount >= state.settings.autoHideReportThreshold;
      return {
        ...state,
        reports: [newReport, ...state.reports],
        listings: state.listings.map((l) =>
          l.id === listing.id ? { ...l, reportCount: nextCount, autoHidden: autoHide || l.autoHidden } : l
        ),
      };
    }

    case 'RESOLVE_REPORT': {
      const target = state.reports.find((r) => r.id === action.reportId);
      if (!target) return state;
      const audit = makeAudit(
        state,
        `REPORT_${action.status}`,
        'REPORT',
        target.id,
        `Status: ${target.status}`,
        `Status: ${action.status} (${action.note})`
      );
      return {
        ...state,
        reports: state.reports.map((r) =>
          r.id === target.id
            ? { ...r, status: action.status, resolvedBy: state.currentUser?.name, resolutionNote: action.note }
            : r
        ),
        auditLogs: [audit, ...state.auditLogs],
      };
    }

    case 'UPDATE_USER_PROFILE': {
      if (!state.currentUser) return state;
      const updated: User = {
        ...state.currentUser,
        name: action.name,
        city: action.city,
        phone: action.phone ?? state.currentUser.phone,
        notificationPrefs: action.notificationPrefs ?? state.currentUser.notificationPrefs,
      };
      return {
        ...state,
        currentUser: updated,
        users: state.users.map((u) => (u.id === updated.id ? updated : u)),
      };
    }

    case 'SAVE_LISTING_DRAFT':
      return { ...state, listingDraft: action.draft };

    case 'CREATE_LISTING':
      return {
        ...state,
        listings: [action.listing, ...state.listings],
        listingDraft: null,
      };

    case 'UPDATE_LISTING':
      return {
        ...state,
        listings: state.listings.map((l) => (l.id === action.listing.id ? action.listing : l)),
      };

    case 'TRANSITION_LISTING_STATUS': {
      const target = state.listings.find((l) => l.id === action.listingId);
      if (!target || !canTransitionListing(target.status, action.to)) return state;
      const updated: Listing = {
        ...target,
        status: action.to,
        updatedAt: new Date().toISOString(),
        rejectionReason: action.to === 'REJECTED' ? action.rejectionReason : undefined,
        rejectionCode: action.to === 'REJECTED' ? action.rejectionCode : undefined,
        autoHidden: action.to === 'PUBLISHED' ? false : target.autoHidden,
      };
      const audit = makeAudit(
        state,
        `LISTING_${action.to}`,
        'LISTING',
        target.id,
        `Status: ${target.status}`,
        `Status: ${action.to}${action.rejectionCode ? ` (${action.rejectionCode})` : ''}`
      );
      return {
        ...state,
        listings: state.listings.map((l) => (l.id === target.id ? updated : l)),
        auditLogs: [audit, ...state.auditLogs],
      };
    }

    case 'UPDATE_IMPORTER_STOCK':
      return {
        ...state,
        listings: state.listings.map((l) =>
          l.id === action.listingId
            ? {
                ...l,
                importerDetails: {
                  stockStatus: action.stockStatus,
                  portOfOrigin: action.portOfOrigin,
                  transitPort: l.importerDetails?.transitPort ?? 'Djibouti / Modjo Dry Port',
                  etaDate: action.etaDate,
                  batchReference: l.importerDetails?.batchReference ?? 'IMP-2026-01',
                },
                updatedAt: new Date().toISOString(),
              }
            : l
        ),
      };

    case 'UPDATE_SELLER_PROFILE':
      return {
        ...state,
        sellers: state.sellers.map((s) => (s.id === action.sellerId ? { ...s, ...action.patch } : s)),
      };

    case 'SUBMIT_VERIFICATION': {
      const seller = state.sellers.find((s) => s.id === action.sellerId);
      if (!seller) return state;
      const sub: VerificationSubmission = {
        id: `ver-${Date.now()}`,
        sellerId: seller.id,
        sellerName: seller.displayName,
        sellerType: seller.sellerType,
        docType: action.docType,
        docNumber: action.docNumber,
        fileName: action.fileName,
        status: 'PENDING',
        submittedAt: new Date().toISOString(),
      };
      return {
        ...state,
        verifications: [sub, ...state.verifications],
        sellers: state.sellers.map((s) =>
          s.id === seller.id ? { ...s, verificationStatus: 'PENDING' } : s
        ),
      };
    }

    case 'REVIEW_VERIFICATION': {
      const sub = state.verifications.find((v) => v.id === action.id);
      if (!sub) return state;
      const nextStatus = action.approve ? 'APPROVED' : 'REJECTED';
      const badgeToGrant: VerificationBadge =
        sub.sellerType === 'DEALER'
          ? 'BUSINESS_VERIFIED'
          : sub.sellerType === 'IMPORTER'
            ? 'IMPORTER_VERIFIED'
            : 'IDENTITY_VERIFIED';

      const sellers: SellerProfile[] = state.sellers.map((s) => {
        if (s.id !== sub.sellerId) return s;
        const badges: VerificationBadge[] = action.approve
          ? s.badges.includes(badgeToGrant)
            ? s.badges
            : [...s.badges, badgeToGrant]
          : s.badges.filter((b) => b !== badgeToGrant);
        return { ...s, verificationStatus: nextStatus, badges };
      });

      const listings: Listing[] = action.approve
        ? state.listings.map((l) =>
            l.sellerId === sub.sellerId && !l.badges.includes(badgeToGrant)
              ? { ...l, badges: [...l.badges, badgeToGrant] }
              : l
          )
        : state.listings;

      const audit = makeAudit(
        state,
        action.approve ? 'APPROVE_VERIFICATION' : 'REJECT_VERIFICATION',
        'VERIFICATION',
        sub.id,
        `Status: ${sub.status}`,
        `Status: ${nextStatus}${action.reason ? ` — ${action.reason}` : ''}`
      );

      return {
        ...state,
        verifications: state.verifications.map((v) =>
          v.id === sub.id
            ? {
                ...v,
                status: nextStatus,
                reviewedBy: state.currentUser?.name,
                reviewedAt: new Date().toISOString(),
                rejectionReason: action.reason,
              }
            : v
        ),
        sellers,
        listings,
        auditLogs: [audit, ...state.auditLogs],
      };
    }

    case 'REQUEST_PROMOTION':
      return { ...state, promotions: [action.promo, ...state.promotions] };

    case 'ACTIVATE_PROMOTION': {
      const promo = state.promotions.find((p) => p.id === action.id);
      if (!promo) return state;
      const startDate = new Date().toISOString().slice(0, 10);
      const endDate = new Date(Date.now() + promo.durationDays * 86400000).toISOString().slice(0, 10);
      const audit = makeAudit(
        state,
        'ACTIVATE_PROMOTION',
        'PROMOTION',
        promo.id,
        `Status: ${promo.status}`,
        `Status: ACTIVE (${startDate} to ${endDate})`
      );
      return {
        ...state,
        promotions: state.promotions.map((p) =>
          p.id === promo.id ? { ...p, status: 'ACTIVE', startDate, endDate } : p
        ),
        listings: state.listings.map((l) =>
          l.id === promo.listingId
            ? {
                ...l,
                featuredUntil: endDate,
                badges: l.badges.includes('FEATURED') ? l.badges : [...l.badges, 'FEATURED'],
              }
            : l
        ),
        auditLogs: [audit, ...state.auditLogs],
      };
    }

    case 'REQUEST_SUBSCRIPTION': {
      const seller = state.sellers.find((s) => s.id === action.sellerId);
      if (!seller) return state;
      const req: SubscriptionRequest = {
        id: `subreq-${Date.now()}`,
        sellerId: seller.id,
        sellerName: seller.displayName,
        tierId: action.tierId,
        status: 'AWAITING_PAYMENT',
        requestedAt: new Date().toISOString(),
      };
      return { ...state, subscriptionRequests: [req, ...state.subscriptionRequests] };
    }

    case 'ACTIVATE_SUBSCRIPTION': {
      const req = state.subscriptionRequests.find((r) => r.id === action.id);
      if (!req) return state;
      const audit = makeAudit(
        state,
        'ACTIVATE_SUBSCRIPTION',
        'SUBSCRIPTION',
        req.id,
        `Status: ${req.status}`,
        `Activated ${req.tierId} for ${req.sellerName}`
      );
      return {
        ...state,
        subscriptionRequests: state.subscriptionRequests.map((r) =>
          r.id === req.id ? { ...r, status: 'ACTIVE', activatedAt: new Date().toISOString() } : r
        ),
        sellers: state.sellers.map((s) =>
          s.id === req.sellerId
            ? {
                ...s,
                subscriptionTier: req.tierId,
                activeBoostsRemaining: req.tierId === 'TIER_3' ? 10 : req.tierId === 'TIER_2' ? 3 : 0,
              }
            : s
        ),
        auditLogs: [audit, ...state.auditLogs],
      };
    }

    case 'TOGGLE_USER_SUSPEND': {
      const target = state.users.find((u) => u.id === action.userId);
      if (!target) return state;
      const nextSusp = !target.suspended;
      const audit = makeAudit(
        state,
        nextSusp ? 'SUSPEND_USER' : 'REINSTATE_USER',
        'USER',
        target.id,
        `Suspended: ${String(target.suspended)}`,
        `Suspended: ${String(nextSusp)}`
      );
      return {
        ...state,
        users: state.users.map((u) => (u.id === target.id ? { ...u, suspended: nextSusp } : u)),
        sellers: state.sellers.map((s) => (s.userId === target.id ? { ...s, suspended: nextSusp } : s)),
        auditLogs: [audit, ...state.auditLogs],
      };
    }

    case 'CHANGE_USER_ROLE': {
      const target = state.users.find((u) => u.id === action.userId);
      if (!target) return state;
      const audit = makeAudit(
        state,
        'UPDATE_USER_ROLE',
        'USER',
        target.id,
        `Role: ${target.role}`,
        `Role: ${action.role}`
      );
      return {
        ...state,
        users: state.users.map((u) => (u.id === target.id ? { ...u, role: action.role } : u)),
        auditLogs: [audit, ...state.auditLogs],
      };
    }

    case 'UPDATE_SETTINGS': {
      const audit = makeAudit(
        state,
        'UPDATE_PLATFORM_SETTINGS',
        'SETTINGS',
        'global',
        `IndLimit:${state.settings.individualMaxActiveListings}, Reveal:${state.settings.phoneRevealsPerHour}, Expiry:${state.settings.listingExpiryDays}`,
        `IndLimit:${action.settings.individualMaxActiveListings}, Reveal:${action.settings.phoneRevealsPerHour}, Expiry:${action.settings.listingExpiryDays}`
      );
      return { ...state, settings: action.settings, auditLogs: [audit, ...state.auditLogs] };
    }

    case 'ADD_CATALOG_MAKE': {
      const audit = makeAudit(state, 'ADD_CATALOG_MAKE', 'CATALOG', action.make.id, 'None', action.make.name);
      return { ...state, catalogMakes: [...state.catalogMakes, action.make], auditLogs: [audit, ...state.auditLogs] };
    }

    case 'ADD_CATALOG_MODEL': {
      const audit = makeAudit(state, 'ADD_CATALOG_MODEL', 'CATALOG', action.makeId, 'Models', `Added ${action.model}`);
      return {
        ...state,
        catalogMakes: state.catalogMakes.map((m) =>
          m.id === action.makeId && !m.models.includes(action.model)
            ? { ...m, models: [...m.models, action.model] }
            : m
        ),
        auditLogs: [audit, ...state.auditLogs],
      };
    }

    case 'ADD_LOCATION_CITY': {
      const audit = makeAudit(state, 'ADD_LOCATION_CITY', 'CATALOG', action.region, 'Cities', `Added ${action.city}`);
      return {
        ...state,
        locations: state.locations.map((loc) =>
          loc.region === action.region
            ? { ...loc, cities: [...loc.cities, { name: action.city, subCities: ['Central'] }] }
            : loc
        ),
        auditLogs: [audit, ...state.auditLogs],
      };
    }

    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  notify: (tone: ToastItem['tone'], title: string, description?: string) => void;
  getRemainingPhoneReveals: () => number;
  getCurrentSeller: () => SellerProfile | undefined;
  ensureRoleForSellerType: (sellerType: SellerType) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, createInitialState);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  useEffect(() => {
    safeWriteStorage({
      role: state.role,
      userId: state.currentUser?.id ?? null,
      compareIds: state.compareIds,
      favoriteIds: state.favoriteIds,
      recentlyViewedIds: state.recentlyViewedIds,
      savedSearches: state.savedSearches,
      phoneRevealTimestamps: state.phoneRevealTimestamps,
      darkMode: state.darkMode,
      showFigureLabels: state.showFigureLabels,
      onboardingSeen: state.onboardingSeen,
      listingDraft: state.listingDraft,
    });
  }, [
    state.role,
    state.currentUser?.id,
    state.compareIds,
    state.favoriteIds,
    state.recentlyViewedIds,
    state.savedSearches,
    state.phoneRevealTimestamps,
    state.darkMode,
    state.showFigureLabels,
    state.onboardingSeen,
    state.listingDraft,
  ]);

  const notify = useCallback((tone: ToastItem['tone'], title: string, description?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    dispatch({ type: 'ADD_TOAST', toast: { id, tone, title, description } });
    window.setTimeout(() => {
      dispatch({ type: 'DISMISS_TOAST', id });
    }, 4200);
  }, []);

  const getRemainingPhoneReveals = useCallback(() => {
    const hourAgo = Date.now() - 3600 * 1000;
    const used = state.phoneRevealTimestamps.filter((ts) => ts > hourAgo).length;
    return Math.max(0, state.settings.phoneRevealsPerHour - used);
  }, [state.phoneRevealTimestamps, state.settings.phoneRevealsPerHour]);

  const getCurrentSeller = useCallback(() => {
    if (!state.currentUser) return undefined;
    if (state.currentUser.sellerId) {
      return state.sellers.find((s) => s.id === state.currentUser?.sellerId);
    }
    return state.sellers.find((s) => s.userId === state.currentUser?.id);
  }, [state.currentUser, state.sellers]);

  const ensureRoleForSellerType = useCallback((sellerType: SellerType) => {
    const map: Record<SellerType, Role> = {
      INDIVIDUAL: 'INDIVIDUAL_SELLER',
      DEALER: 'DEALER',
      IMPORTER: 'IMPORTER',
      BROKER: 'BROKER',
    };
    dispatch({ type: 'SWITCH_DEMO_ROLE', role: map[sellerType] });
  }, []);

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        notify,
        getRemainingPhoneReveals,
        getCurrentSeller,
        ensureRoleForSellerType,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
