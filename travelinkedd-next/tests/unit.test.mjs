import test from 'node:test';
import assert from 'node:assert/strict';
import { bookingSchema, enquirySchema, newsletterSchema } from '../src/lib/validations.ts';
import { getBackendApiBaseUrl, toNextExpeditionSlug } from '../src/lib/backend-api.ts';
import { isDynamicMediaUrl, sanitizeCmsHtml } from '../src/lib/utils.ts';

test('enquirySchema validates complete expedition enquiry payloads', () => {
  const valid = enquirySchema.safeParse({
    fullName: 'Rohan Kulkarni',
    email: 'rohan@example.com',
    phone: '+91 9820012345',
    country: 'India',
    tourName: 'Kyrgyzstan Winter 4x4 Expedition',
    adults: 2,
    children: 0,
    message: 'Interested in the February departure batch.',
  });
  assert.equal(valid.success, true);

  const invalid = enquirySchema.safeParse({
    fullName: 'A',
    email: 'not-an-email',
    phone: '123',
    country: 'I',
    tourName: '',
    adults: 0,
    children: 0,
    message: 'hi',
  });
  assert.equal(invalid.success, false);
});

test('bookingSchema validates booking preferences and passenger bounds', () => {
  const valid = bookingSchema.safeParse({
    expeditionSlug: 'kyrgyzstan-winter-4x4-expedition',
    departureDate: '27 February 2027 – 12 March 2027',
    adults: 2,
    children: 1,
    roomPreference: 'Twin Sharing',
    vehiclePreference: 'Rental 4x4 SUV',
    fullName: 'Ananya Sharma',
    email: 'ananya@example.com',
    country: 'India',
    phone: '+91 9811122334',
  });
  assert.equal(valid.success, true);
});

test('newsletterSchema rejects malformed emails', () => {
  assert.equal(newsletterSchema.safeParse({ email: 'rider@travelinkedd.com' }).success, true);
  assert.equal(newsletterSchema.safeParse({ email: 'invalid-email' }).success, false);
});

test('toNextExpeditionSlug maps backend catalog slugs cleanly to public routes', () => {
  assert.equal(
    toNextExpeditionSlug('kyrgyzstan-self-drive-expedition'),
    'kyrgyzstan-winter-4x4-expedition'
  );
  assert.equal(
    toNextExpeditionSlug('sikkim-motorcycle-expedition'),
    'sikkim-luxury-motorcycle-expedition'
  );
  assert.equal(toNextExpeditionSlug('bhutan-motorcycle-expedition'), 'bhutan-motorcycle-expedition');
});

test('getBackendApiBaseUrl trims trailing slash and resolves configured env', () => {
  const prev = process.env.BACKEND_API_URL;
  process.env.BACKEND_API_URL = 'http://localhost:5000/api/v1/';
  assert.equal(getBackendApiBaseUrl(), 'http://localhost:5000/api/v1');
  if (prev === undefined) delete process.env.BACKEND_API_URL;
  else process.env.BACKEND_API_URL = prev;
});

test('sanitizeCmsHtml strips script tags and inline event handlers cleanly', () => {
  const dirty = '<p onclick="alert(1)">Welcome to <strong>Travelinkedd</strong></p><script>alert(2)</script>';
  const clean = sanitizeCmsHtml(dirty);
  assert.equal(clean.includes('<script>'), false);
  assert.equal(clean.includes('onclick'), false);
  assert.equal(clean.includes('<strong>Travelinkedd</strong>'), true);
});

test('isDynamicMediaUrl distinguishes backend uploaded media and remote URLs from static assets', () => {
  assert.equal(isDynamicMediaUrl('/api/v1/public/media/1234'), true);
  assert.equal(isDynamicMediaUrl('https://travelinkedd.com/img.jpg'), true);
  assert.equal(isDynamicMediaUrl('/images/expeditions/ladakh.jpg'), false);
  assert.equal(isDynamicMediaUrl(null), false);
});
