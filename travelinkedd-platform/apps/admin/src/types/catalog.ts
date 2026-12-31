export type PublicationStatus = 0 | 1 | 2;
export type DifficultyLevel = 0 | 1 | 2 | 3;
export type DepartureStatus = 0 | 1 | 2 | 3 | 4 | 5;

export const PUBLICATION_STATUS_LABELS: Record<PublicationStatus, string> = {
  0: 'Draft',
  1: 'Published',
  2: 'Archived',
};

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  0: 'Easy',
  1: 'Moderate',
  2: 'Challenging',
  3: 'Extreme',
};

export const DEPARTURE_STATUS_LABELS: Record<DepartureStatus, string> = {
  0: 'Scheduled',
  1: 'Filling Fast',
  2: 'Sold Out',
  3: 'In Progress',
  4: 'Completed',
  5: 'Cancelled',
};

export interface StaffUserDto {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAtUtc?: string | null;
  roles: string[];
}

export interface CreateUserRequest {
  fullName: string;
  email: string;
  phone?: string;
  temporaryPassword: string;
  roleIds: string[];
}

export interface UpdateUserRequest {
  fullName: string;
  phone?: string;
  isActive: boolean;
  roleIds: string[];
}

export interface RoleDto {
  id: string;
  name: string;
  description?: string | null;
  isSystemRole: boolean;
  permissionCodes: string[];
}

export interface PermissionDto {
  id: string;
  code: string;
  module: string;
  description?: string | null;
}

export interface UpsertRoleRequest {
  name: string;
  description?: string;
  permissionIds: string[];
}

export interface DestinationDto {
  id: string;
  name: string;
  slug: string;
  country: string;
  region?: string | null;
  shortDescription?: string | null;
  fullDescription?: string | null;
  featuredImageUrl?: string | null;
  bestSeason?: string | null;
  difficulty: DifficultyLevel;
  elevation?: string | null;
  durationSummary?: string | null;
  climateInfo?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  status: PublicationStatus;
  isFeatured: boolean;
  highlightsJson?: string | null;
  galleryJson?: string | null;
}

export type UpsertDestinationRequest = Omit<DestinationDto, 'id'>;

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  featuredImageUrl?: string | null;
  displayOrder: number;
  isActive: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export type UpsertCategoryRequest = Omit<CategoryDto, 'id'>;

export interface ExpeditionDto {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  destinationId: string;
  destinationName: string;
  shortDescription?: string | null;
  detailedDescription?: string | null;
  heroImageUrl?: string | null;
  durationDays: number;
  durationNights: number;
  distanceKm?: number | null;
  difficulty: DifficultyLevel;
  startingLocation?: string | null;
  endingLocation?: string | null;
  bestSeason?: string | null;
  minParticipants: number;
  maxParticipants: number;
  basePrice?: number | null;
  currency: string;
  isPriceOnRequest: boolean;
  accommodationInfo?: string | null;
  transportationInfo?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  status: PublicationStatus;
  versionNumber: number;
  highlightsJson?: string | null;
  inclusionsJson?: string | null;
  exclusionsJson?: string | null;
  galleryJson?: string | null;
  terrain?: string | null;
  maxAltitude?: string | null;
  weather?: string | null;
  mealsInfo?: string | null;
  categoryTagsJson?: string | null;
}

export interface UpsertExpeditionRequest {
  name: string;
  slug: string;
  categoryId: string;
  destinationId: string;
  shortDescription?: string | null;
  detailedDescription?: string | null;
  heroImageUrl?: string | null;
  durationDays: number;
  durationNights: number;
  distanceKm?: number | null;
  difficulty: DifficultyLevel;
  startingLocation?: string | null;
  endingLocation?: string | null;
  bestSeason?: string | null;
  minParticipants: number;
  maxParticipants: number;
  basePrice?: number | null;
  currency: string;
  isPriceOnRequest: boolean;
  accommodationInfo?: string | null;
  transportationInfo?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  status: PublicationStatus;
  highlightsJson?: string | null;
  inclusionsJson?: string | null;
  exclusionsJson?: string | null;
  galleryJson?: string | null;
  terrain?: string | null;
  maxAltitude?: string | null;
  weather?: string | null;
  mealsInfo?: string | null;
  categoryTagsJson?: string | null;
}

export interface ExpeditionVersionDto {
  id: string;
  expeditionId: string;
  versionNumber: number;
  snapshotJson: string;
  createdByUserId?: string | null;
  createdAtUtc: string;
}

export interface ItineraryDayDto {
  id: string;
  expeditionId: string;
  dayNumber: number;
  title: string;
  description?: string | null;
  startingPoint?: string | null;
  endingPoint?: string | null;
  distanceKm?: number | null;
  travelDuration?: string | null;
  elevation?: string | null;
  accommodation?: string | null;
  meals?: string | null;
  importantNotes?: string | null;
}

export type UpsertItineraryDayRequest = Omit<ItineraryDayDto, 'id' | 'expeditionId'>;

export interface DepartureDto {
  id: string;
  expeditionId: string;
  expeditionName: string;
  departureName: string;
  startDateUtc: string;
  endDateUtc: string;
  bookingDeadlineUtc?: string | null;
  maxCapacity: number;
  minParticipants: number;
  confirmedSeats: number;
  reservedSeats: number;
  availableSeats: number;
  waitlistCount: number;
  basePriceOverride?: number | null;
  currency: string;
  status: DepartureStatus;
  operationalNotes?: string | null;
}

export interface UpsertDepartureRequest {
  expeditionId: string;
  departureName: string;
  startDateUtc: string;
  endDateUtc: string;
  bookingDeadlineUtc?: string | null;
  maxCapacity: number;
  minParticipants: number;
  basePriceOverride?: number | null;
  currency: string;
  status: DepartureStatus;
  operationalNotes?: string | null;
}

export interface DepartureCapacityHistoryDto {
  id: string;
  departureId: string;
  deltaConfirmed: number;
  deltaReserved: number;
  reason: string;
  bookingId?: string | null;
  createdAtUtc: string;
}
