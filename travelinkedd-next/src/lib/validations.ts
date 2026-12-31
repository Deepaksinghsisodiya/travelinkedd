import { z } from 'zod';

export const enquirySchema = z.object({
  fullName: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(7, 'Please enter a valid phone or WhatsApp number'),
  country: z.string().min(2, 'Please select or enter your country'),
  tourName: z.string().min(2, 'Please select an expedition'),
  adults: z.number().min(1, 'At least 1 adult is required').max(30),
  children: z.number().min(0).max(20),
  message: z.string().min(5, 'Please share a few details about your travel plans'),
});

export type EnquiryFormValues = z.infer<typeof enquirySchema>;

export const bookingSchema = z.object({
  expeditionSlug: z.string().min(1, 'Please select an expedition'),
  departureId: z.string().optional(),
  departureDate: z.string().min(1, 'Please select or enter a preferred departure'),
  adults: z.number().min(1, 'At least 1 adult is required').max(30),
  children: z.number().min(0).max(20),
  roomPreference: z.enum(['Twin Sharing', 'Single Supplement', 'Private Suite / Family']),
  vehiclePreference: z.enum(['Own Motorcycle / 4x4', 'Rental Motorcycle', 'Rental 4x4 SUV', 'Seat in Lead / Sweep Vehicle']),
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email address is required'),
  country: z.string().min(2, 'Country is required'),
  phone: z.string().min(7, 'Valid contact number is required'),
  specialRequirements: z.string().optional(),
  additionalMessage: z.string().optional(),
});

export type BookingFormValues = z.infer<typeof bookingSchema>;

export const newsletterSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export type NewsletterFormValues = z.infer<typeof newsletterSchema>;
