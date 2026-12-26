export type UserRole = "admin" | "staff";
export type LeadStatus = "new" | "contacted" | "qualified" | "interested" | "appointment_scheduled" | "appointment_confirmed" | "branch_visited" | "converted" | "not_qualified" | "duplicate" | "spam" | "closed";
export type AppointmentStatus = "pending" | "approved" | "completed" | "cancelled" | "no_show";

export type AttributionFields = {
  gclid: string;
  gbraid: string;
  wbraid: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  utmContent: string;
  landingPage: string;
  referrer: string;
};

export type EstimateStatus = "new" | "contacted" | "qualified" | "appointment_scheduled" | "converted" | "not_qualified" | "duplicate" | "spam" | "closed";

export type StaffUserDocument = {
  id: string;
  passwordHash: string;
  sessionVersion: number;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type GoldRateDocument = {
  id: string;
  karat: "18K" | "22K" | "24K";
  pricePerGram: number;
  marketPricePerGram: number | null;
  adjustmentPercent: number;
  source: string;
  isAutomatic: boolean;
  isPublished: boolean;
  updatedBy: string;
  updatedAt: string;
};

export type GoldRateHistoryDocument = GoldRateDocument & { historyId: string; rateId: string; trigger: "automatic" | "manual" };

export type GoldRateSyncStatusDocument = {
  id: string; status: "healthy" | "failed"; lastAttemptAt: string | null; lastSuccessAt: string | null;
  lastFailureAt: string | null; lastError: string; source: string; updatedAt: string;
  consecutiveFailures: number; lastAlertAt: string | null;
};


export type GoldAdminSettingsDocument = {
  id: string;
  emailAlertsEnabled: boolean;
  alertEmails: string[];
  whatsappAlertsEnabled: boolean;
  whatsappNumber: string;
  staleHours: number;
  alertCooldownHours: number;
  automaticSyncEnabled: boolean;
  indicativeAdjustmentPercent: number;
  updatedAt: string;
  updatedBy: string;
};

export type RateEnquiryDocument = {
  id: string;
  name: string;
  phone: string;
  branch: string;
  source: string;
  consent: boolean;
  status: LeadStatus;
  createdAt: string;
};

export type LeadDocument = AttributionFields & {
  id: string;
  name: string;
  phone: string;
  email: string;
  source: string;
  locality: string;
  itemType: string;
  approxWeight: string;
  sellingTimeline: string;
  branch: string;
  status: LeadStatus;
  priority: "low" | "normal" | "high" | "urgent";
  assignedTo: string;
  assignedName: string;
  assignedAt: string | null;
  notes: string;
  nextFollowUp: string | null;
  firstContactedAt: string | null;
  lastContactedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type FollowUpActivityDocument = {
  id: string;
  leadId: string;
  actorEmail: string;
  actorName: string;
  status: LeadStatus;
  note: string;
  nextFollowUp: string | null;
  createdAt: string;
};

export type AppointmentDocument = AttributionFields & {
  id: string;
  leadId: string;
  name: string;
  phone: string;
  email: string;
  branch: string;
  appointmentDate: string;
  timeSlot: string;
  status: AppointmentStatus;
  assignedTo: string;
  assignedName: string;
  customerNote: string;
  staffNote: string;
  createdAt: string;
  updatedAt: string;
};

export type EstimateEnquiryDocument = AttributionFields & {
  id: string;
  name: string;
  phone: string;
  branch: string;
  locality: string;
  goldStatus: "pledged" | "unpledged";
  grossWeight: number;
  stoneWeight: number;
  netWeight: number;
  purity: "18K" | "22K" | "24K";
  pricePerGram: number;
  estimatedValue: number;
  consent: boolean;
  status: EstimateStatus;
  priority: "low" | "normal" | "high" | "urgent";
  assignedTo: string;
  assignedName: string;
  assignedAt: string | null;
  notes: string;
  nextFollowUp: string | null;
  linkedLeadId: string;
  createdAt: string;
  updatedAt: string;
};

export type BranchDocument = {
  id: string;
  name: string;
  slug: string;
  address: string;
  phone: string;
  email: string;
  businessHours: string;
  mapsUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type BlogPostDocument = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  status: "draft" | "published";
  metaTitle: string;
  metaDescription: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type NotificationDocument = {
  id: string;
  type: string;
  title: string;
  message: string;
  entityId: string;
  audienceRole: "admin" | "all" | "assigned";
  recipientEmail: string;
  readBy: string[];
  createdAt: string;
};

export type AnalyticsEventDocument = {
  id: string;
  eventName: string;
  sessionId: string;
  pagePath: string;
  referrerHost: string;
  campaign: string;
  createdAt: string;
};

export type AuditLogDocument = {
  id: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt: string;
};

export type LoginAttemptDocument = {
  key: string;
  count: number;
  expiresAt: string;
};

export type SubmissionLimitDocument = LoginAttemptDocument;

export const COLLECTIONS = {
  users: "users",
  goldRates: "goldRates",
  goldRateHistory: "goldRateHistory",
  goldRateSyncStatus: "goldRateSyncStatus",
  goldAdminSettings: "goldAdminSettings",
  rateEnquiries: "rateEnquiries",
  estimateEnquiries: "estimateEnquiries",
  leads: "leads",
  followUpActivities: "followUpActivities",
  appointments: "appointments",
  branches: "branches",
  blogPosts: "blogPosts",
  notifications: "notifications",
  analyticsEvents: "analyticsEvents",
  auditLogs: "auditLogs",
  loginAttempts: "loginAttempts",
  submissionLimits: "submissionLimits",
} as const;
