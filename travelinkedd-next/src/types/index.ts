export type ExpeditionCategory =
  | 'Motorcycle'
  | '4WD / AWD'
  | 'Guided'
  | 'Private'
  | 'Curated';

export type DifficultyLevel = 'Moderate' | 'Challenging' | 'Extreme';

export type Region =
  | 'India'
  | 'Nepal'
  | 'Bhutan'
  | 'Tibet'
  | 'Central Asia'
  | 'Southeast Asia';

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  route?: string;
  altitude?: string;
  accommodation?: string;
  meals?: string;
}

export interface Expedition {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  destination: string;
  country: string;
  region: Region;
  category: ExpeditionCategory;
  categories: ExpeditionCategory[];
  duration: string;
  days: number;
  nights: number;
  distance?: string;
  difficulty: DifficultyLevel;
  terrain: string;
  maxAltitude?: string;
  weather?: string;
  heroImage: string;
  gallery: string[];
  summary: string;
  aboutDestination: string;
  highlights: string[];
  itinerary: ItineraryDay[];
  accommodation: string;
  meals: string;
  inclusions: string[];
  exclusions: string[];
  departureDates: string[];
  availabilityNote?: string;
  priceNote: string;
  featured?: boolean;
  upcoming?: boolean;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: Region;
  tagline: string;
  description: string;
  heroImage: string;
  gallery: string[];
  bestSeason: string;
  highlights: string[];
  relatedExpeditionSlugs: string[];
}

export interface UpcomingTour {
  id: string;
  expeditionSlug: string;
  title: string;
  country: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  duration: string;
  availability: string;
  category: ExpeditionCategory;
  image: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role?: string;
  trip?: string;
  quote: string;
}

export interface Associate {
  id: string;
  name: string;
  city: string;
  country: string;
  phone: string;
  role: string;
  image?: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'Booking' | 'Logistics' | 'Vehicles' | 'Payments';
}

export interface JournalPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  image: string;
  author: string;
  content: string[];
}
