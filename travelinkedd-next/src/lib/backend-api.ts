export interface BackendApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PublicDestinationDto {
  id: string;
  name: string;
  slug: string;
  country: string;
  region?: string | null;
  shortDescription?: string | null;
  fullDescription?: string | null;
  featuredImageUrl?: string | null;
  bestSeason?: string | null;
  difficulty: string;
  elevation?: string | null;
  durationSummary?: string | null;
  climateInfo?: string | null;
  isFeatured: boolean;
  highlights?: string[];
  gallery?: string[];
  relatedExpeditionSlugs: string[];
}

export interface PublicCategoryDto {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  featuredImageUrl?: string | null;
  displayOrder: number;
}

export interface PublicItineraryDayDto {
  dayNumber: number;
  title: string;
  description?: string | null;
  startingPoint?: string | null;
  endingPoint?: string | null;
  distanceKm?: number | null;
  elevation?: string | null;
  accommodation?: string | null;
  meals?: string | null;
}

export interface PublicDepartureDto {
  id: string;
  departureName: string;
  startDateUtc: string;
  endDateUtc: string;
  maxCapacity: number;
  availableSeats: number;
  basePriceOverride?: number | null;
  currency: string;
  status: string;
}

export interface PublicExpeditionSummaryDto {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  categorySlug: string;
  destinationName: string;
  destinationSlug: string;
  country: string;
  heroImageUrl?: string | null;
  shortDescription?: string | null;
  durationDays: number;
  durationNights: number;
  distanceKm?: number | null;
  difficulty: string;
  basePrice?: number | null;
  currency: string;
  isPriceOnRequest: boolean;
  upcomingDeparturesCount: number;
  totalAvailableSeats: number;
  categoryTags?: string[];
  terrain?: string | null;
  isUpcoming?: boolean;
  nextDepartureLabel?: string | null;
  availabilityLabel?: string | null;
}

export interface PublicExpeditionDetailDto {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  destinationName: string;
  country: string;
  heroImageUrl?: string | null;
  shortDescription?: string | null;
  detailedDescription?: string | null;
  durationDays: number;
  durationNights: number;
  distanceKm?: number | null;
  difficulty: string;
  startingLocation?: string | null;
  endingLocation?: string | null;
  bestSeason?: string | null;
  basePrice?: number | null;
  currency: string;
  isPriceOnRequest: boolean;
  accommodationInfo?: string | null;
  transportationInfo?: string | null;
  highlights?: string[];
  inclusions?: string[];
  exclusions?: string[];
  gallery?: string[];
  terrain?: string | null;
  maxAltitude?: string | null;
  weather?: string | null;
  mealsInfo?: string | null;
  categoryTags?: string[];
  itinerary: PublicItineraryDayDto[];
  departures: PublicDepartureDto[];
}

export interface PublicUpcomingTourDto {
  departureId: string;
  departureName: string;
  expeditionId: string;
  expeditionName: string;
  expeditionSlug: string;
  heroImageUrl?: string | null;
  categoryName: string;
  destinationName: string;
  country: string;
  startDateUtc: string;
  endDateUtc: string;
  durationDays: number;
  durationNights: number;
  maxCapacity: number;
  availableSeats: number;
  basePrice?: number | null;
  currency: string;
  isPriceOnRequest: boolean;
  status: string;
}

export interface PublicCmsEntryDto {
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
}

export interface PublicAssociateDto {
  id: string;
  fullName: string;
  roleTitle?: string | null;
  department?: string | null;
  phone?: string | null;
  imageUrl?: string | null;
}

export interface PublicSiteConfigDto {
  settings: Record<string, string>;
  sections: PublicCmsEntryDto[];
  pages: PublicCmsEntryDto[];
  navigation: PublicCmsEntryDto[];
  legal: PublicCmsEntryDto[];
  associates: PublicAssociateDto[];
}

export interface PublicSubmissionResponse {
  ok: boolean;
  kind: string;
  reference: string;
  status: string;
  message: string;
  totalAmount?: number | null;
  currency?: string | null;
}

const BACKEND_TO_NEXT_EXPEDITION_SLUG: Record<string, string> = {
  'kyrgyzstan-self-drive-expedition': 'kyrgyzstan-winter-4x4-expedition',
  'sikkim-motorcycle-expedition': 'sikkim-luxury-motorcycle-expedition',
  'zanskar-expedition': 'zanskar-4wd-motorcycle-expedition',
  'ladakh-motorcycle-expedition': 'ladakh-expedition',
  'tibet-motorcycle-expedition': 'tibet-expedition',
  'spiti-valley-motorcycle-expedition': 'spiti-valley-expedition',
  'upper-mustang-motorcycle-expedition': 'upper-mustang-expedition',
  'manang-motorcycle-expedition': 'manang-expedition',
  'everest-base-camp-motorcycle-expedition': 'everest-base-camp-expedition',
  'mongolia-motorcycle-expedition': 'mongolia-expedition',
  'north-thailand-motorcycle-expedition': 'north-thailand-expedition',
};

export function toNextExpeditionSlug(backendSlug: string): string {
  const clean = backendSlug.trim().toLowerCase();
  return BACKEND_TO_NEXT_EXPEDITION_SLUG[clean] ?? clean;
}

export function getBackendApiBaseUrl(): string {
  return (
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    'http://127.0.0.1:5000/api/v1'
  ).replace(/\/$/, '');
}

export async function fetchBackendJson<T>(
  path: string,
  init?: RequestInit & { timeoutMs?: number }
): Promise<{ status: number; data: BackendApiResponse<T> | null; errorDetail?: string }> {
  const url = `${getBackendApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), init?.timeoutMs ?? 3000);

  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
    const text = await res.text();
    const json = text ? (JSON.parse(text) as BackendApiResponse<T> & { detail?: string; title?: string }) : null;
    if (!res.ok) {
      return {
        status: res.status,
        data: null,
        errorDetail: json?.detail || json?.title || `HTTP ${res.status}`,
      };
    }
    return { status: res.status, data: json };
  } catch {
    return { status: 0, data: null, errorDetail: 'Backend API unavailable' };
  } finally {
    clearTimeout(timer);
  }
}
