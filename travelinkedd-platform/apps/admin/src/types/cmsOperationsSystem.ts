import type { CurrencyFinanceSummary } from './bookingFinance';
import type { PublicationStatus } from './catalog';

export interface CmsEntryDto {
  id: string;
  contentType: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  summary?: string | null;
  bodyHtml?: string | null;
  metadataJson?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  canonicalUrl?: string | null;
  status: PublicationStatus;
  scheduledPublishAtUtc?: string | null;
  publishedAtUtc?: string | null;
  displayOrder: number;
  versionNumber: number;
}

export interface UpsertCmsEntryRequest {
  contentType: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  summary?: string | null;
  bodyHtml?: string | null;
  metadataJson?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  canonicalUrl?: string | null;
  status: PublicationStatus;
  scheduledPublishAtUtc?: string | null;
  displayOrder: number;
}

export interface CmsVersionDto {
  id: string;
  versionNumber: number;
  title: string;
  bodyHtml?: string | null;
  createdAtUtc: string;
}

export interface MediaFileDto {
  id: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  sha256Hash: string;
  category?: string | null;
  altText?: string | null;
  isPrivate: boolean;
  createdAtUtc: string;
  publicUrl?: string | null;
}

export interface NotificationTemplateDto {
  id: string;
  templateKey: string;
  channel: string;
  subject: string;
  bodyTemplate: string;
  isActive: boolean;
}

export interface NotificationRecordDto {
  id: string;
  templateKey: string;
  channel: string;
  recipient: string;
  subject: string;
  status: string;
  retryCount: number;
  sentAtUtc?: string | null;
  createdAtUtc: string;
}

export interface EmployeeDto {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  department: string;
  roleTitle: string;
  isExpeditionLeader: boolean;
  isActive: boolean;
  notes?: string | null;
  imageUrl?: string | null;
}

export type UpsertEmployeeRequest = Omit<EmployeeDto, 'id'>;

export interface DepartureManifestDto {
  departureId: string;
  departureName: string;
  expeditionName: string;
  startDateUtc: string;
  bookings: Array<{
    bookingReference: string;
    bookingStatus: number;
    customerName: string;
    customerEmail: string;
    seats: number;
    specialRequirements?: string | null;
  }>;
  assignments: Array<{
    id: string;
    employeeId: string;
    employeeName: string;
    roleOnExpedition: string;
    vehicleInfo?: string | null;
    accommodationInfo?: string | null;
    supplierInfo?: string | null;
    emergencyNotes?: string | null;
  }>;
  checklists: Array<{
    id: string;
    title: string;
    category: string;
    isCompleted: boolean;
    completedAtUtc?: string | null;
  }>;
}

export interface BookingDocumentDto {
  id: string;
  bookingId: string;
  documentType: string;
  mediaFileId: string;
  fileName: string;
  expiryDateUtc?: string | null;
  verificationStatus: 0 | 1 | 2 | 3;
  adminRemarks?: string | null;
  createdAtUtc: string;
}

export interface DashboardSummaryDto {
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
  totalCustomers: number;
  newEnquiries: number;
  upcomingDepartures: number;
  availableSeats: number;
  pendingDocuments: number;
  currencyFinancials: CurrencyFinanceSummary[];
  monthlySeries: Array<{ month: string; bookingsCount: number; collectedRevenue: number }>;
  topExpeditions: Array<{ expeditionName: string; bookingsCount: number }>;
}

export interface GlobalSearchHitDto {
  module: string;
  id: string;
  title: string;
  subtitle: string;
  route: string;
}

export interface AuditLogDto {
  id: string;
  userId?: string | null;
  ipAddress?: string | null;
  action: string;
  module: string;
  entityName?: string | null;
  entityId?: string | null;
  beforeValuesJson?: string | null;
  afterValuesJson?: string | null;
  correlationId?: string | null;
  createdAtUtc: string;
}

export interface SystemSettingDto {
  id: string;
  section: string;
  key: string;
  value: string;
  isSecret: boolean;
  description?: string | null;
}

export interface ReportRowDto {
  label: string;
  metricA: string;
  metricB: string;
  metricC: string;
}

export interface CustomerImportPreviewRow {
  rowNumber: number;
  fullName: string;
  email: string;
  phone?: string | null;
  country?: string | null;
  isValid: boolean;
  error?: string | null;
}
