import * as Yup from 'yup';

export const createUserSchema = Yup.object({
  fullName: Yup.string().required('Full name is required').max(160),
  email: Yup.string().email('Valid email required').required('Email is required').max(256),
  phone: Yup.string().nullable(),
  temporaryPassword: Yup.string().required('Temporary password is required').min(10, 'Minimum 10 characters'),
  roleIds: Yup.array().of(Yup.string().required()).min(1, 'Select at least one role'),
});

export const updateUserSchema = Yup.object({
  fullName: Yup.string().required('Full name is required').max(160),
  phone: Yup.string().nullable(),
  isActive: Yup.boolean().required(),
  roleIds: Yup.array().of(Yup.string().required()).min(1, 'Select at least one role'),
});

export const roleSchema = Yup.object({
  name: Yup.string().required('Role name is required').max(100),
  description: Yup.string().nullable().max(400),
  permissionIds: Yup.array().of(Yup.string().required()).min(1, 'Select at least one permission'),
});

export const destinationSchema = Yup.object({
  name: Yup.string().required('Destination name is required').max(160),
  slug: Yup.string().required('Slug is required').max(180),
  country: Yup.string().required('Country is required').max(100),
  region: Yup.string().nullable().max(100),
  shortDescription: Yup.string().nullable().max(500),
  bestSeason: Yup.string().nullable().max(160),
  durationSummary: Yup.string().nullable().max(120),
});

export const categorySchema = Yup.object({
  name: Yup.string().required('Category name is required').max(140),
  slug: Yup.string().required('Slug is required').max(160),
  displayOrder: Yup.number().integer().min(0).required(),
});

export const expeditionSchema = Yup.object({
  name: Yup.string().required('Expedition name is required').max(200),
  slug: Yup.string().required('Slug is required').max(200),
  categoryId: Yup.string().required('Category is required'),
  destinationId: Yup.string().required('Destination is required'),
  durationDays: Yup.number().integer().min(1, 'At least 1 day').required(),
  durationNights: Yup.number().integer().min(0).required(),
  minParticipants: Yup.number().integer().min(1).required(),
  maxParticipants: Yup.number()
    .integer()
    .min(Yup.ref('minParticipants'), 'Max participants must be >= min participants')
    .required(),
  currency: Yup.string().length(3, '3-letter ISO currency').required(),
});

export const itineraryDaySchema = Yup.object({
  dayNumber: Yup.number().integer().min(1).required(),
  title: Yup.string().required('Day title is required').max(220),
});

export const departureSchema = Yup.object({
  expeditionId: Yup.string().required('Expedition is required'),
  departureName: Yup.string().required('Departure name is required').max(200),
  startDateUtc: Yup.string().required('Start date is required'),
  endDateUtc: Yup.string().required('End date is required'),
  maxCapacity: Yup.number().integer().min(1, 'Capacity must be at least 1').required(),
  minParticipants: Yup.number()
    .integer()
    .min(1)
    .max(Yup.ref('maxCapacity'), 'Min cannot exceed max capacity')
    .required(),
  currency: Yup.string().length(3).required(),
});
