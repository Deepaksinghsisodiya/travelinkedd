# Website Reference Audit — Travelinkedd (`https://travelinkedd.com/`)

**Audit Date:** 2026-12-30  
**Audited Viewports:** Desktop (`1440px`) & Mobile (`390px`) via Chrome DevTools + Full Site Crawl  
**Platform:** WordPress + Elementor + WP Travel Engine + WPForms + Smash Balloon Instagram Feed

---

## 1. Existing Website Structure & Navigation Hierarchy

### Top Utility Bar
- **Social Links:** Instagram (`instagram.com/travelinkedd/`), Facebook (`facebook.com/fbtravelinkedd`), LinkedIn, YouTube
- **Contact:** `+91 98111 19890`, `info@travelinkedd.com` (links to `mailto:contact@travelinkedd.com`), `GST No. 07AAVFT4532H1ZR`
- **Partner Bar:** *"We are authorised tour partner of Royal Enfield"*
- **Mobile (`390px`):** Contact details hidden; social icons & partner bar remain.

### Main Navbar (6 Top-Level Items)
1. `HOME` (`/`)
2. `ABOUT US` (`/about-us/`)
3. `DESTINATIONS` (Mega-menu on hover/tap):
   - Tibet (`/expedition/tibet/`)
   - Spiti (`/expedition/spiti-valley/`)
   - Upper Mustang, Nepal (`/expedition/upper-mustang/`)
   - Ladakh (`/expedition/ladakh/`)
   - Bhutan (`/expedition/bhutan/`)
   - Manang (`/expedition/manang/`)
   - Everest Base Camp (`/expedition/everest-base-camp/`)
   - Mongolia (`/expedition/mongolia/`)
   - Kyrgyzstan (`/expedition/krygystan-motorcycle-expedition/` — spelled `Krygystan` on live site)
4. `TRAVEL MEMORIES` (`/travel-memories/`)
5. `TOUR GLIMPSES` (`/tour-glimpses/`)
6. `CONTACT` (`/contact-us/`)

### Footer Navigation
- Quick Links: `Home`, `About Us`, `FAQs` (`/faq-working/`), `T&C` (`/terms-conditions/`), `Privacy Policy` (`/privacy-policy/`), `Disclaimer` (`/disclaimer/`), `Contact` (`/contact-us/`)
- Expeditions Links: `BHUTAN`, `KERALA`, `LADAKH`, `MANANG`, `RAJASTHAN`, `TIBET`, `UPPER MUSTANG`, `MOTORCYCLE`
- Copyright: `© Travelinkedd Odysseys LLP | 2026`

---

## 2. Page-by-Page Content Inventory

| Page | URL | Status | Key Content |
|---|---|---|---|
| **Home** | `/` | `200` | Hero slider, 3 core tour pillars (Self Driven, Motorcycle, Curated), About Travelinkedd, Founder (Arpan Dasgupta / ADG), Catch a Glimpse 9-slide deck modal, Perfect Travel Plan, Upcoming Trips, Motorcycle Expeditions (Ladakh, Tibet, Upper Mustang), Inbound Tours, International Associates (6), Testimonials, Instagram Feed, Google Reviews, Footer |
| **About Us** | `/about-us/` | `200` | Mission & 22-year corporate-to-adventure story of Arpan Dasgupta, YouTube video (`LHjqi0khw6Y`), Why Travel with Travelinkedd (Safety & Comfort, Expert Guidance, Tailored Experiences, Memorable Adventure), Team & 6 International Associates, Expedition Glimpses list |
| **Expeditions Archive** | `/expedition/` | `200` | WP Travel Engine trip archive (Zanskar 4WD, Sikkim, Kyrgyzstan Self-Drive, Ladakh, etc.) |
| **Individual Expeditions** | `/expedition/<slug>/` | `200` | Tibet (16D/3,074km), Spiti Valley (9D), Upper Mustang (9D/12D), Ladakh (11D/1,200km), Bhutan (9D/785km), Manang (8D/982km), Everest Base Camp (2,749km), Mongolia (11D/1,200km), Zanskar 4WD, Sikkim, Kyrgyzstan |
| **Motorcycle Adventures** | `/motorcycle-adventures/` | `200` | Overview of motorcycle tours & Royal Enfield partnership |
| **Travel Memories** | `/travel-memories/` | `200` | Photo stories & past tour memories |
| **Tour Glimpses** | `/tour-glimpses/` | `200` | Curated photo gallery |
| **FAQs** | `/faq-working/` | `200` | Frequently asked questions |
| **Contact Us** | `/contact-us/` | `200` | Enquiry form + Delhi Dwarka office address (`Flat No 97 Lig Flat Pkt 1, Phase 2 Sector 14, Dwarka, South West Delhi - 110078`) + `91-98111 19890` + `support@travelinkedd.com` |
| **Legal Pages** | `/terms-conditions/`, `/privacy-policy/`, `/disclaimer/` | `200` | Standard Travelinkedd Odysseys LLP policies |
| **Broken Routes** | `/expedition/kerala-self-drive-tour/`, `/expedition/rajasthan-self-drive-tour/`, `/winter-ride-tibet-motorcycle/`, `/kerala-motorcycle-tour/`, `/ladakh-motorcycle-tour-international/` | `404` | Return 404 Page Not Found on live site |

---

## 3. Existing Tour Inventory (Verified from Live Site)

1. **Tibet Motorcycle & 4x4 Expedition** — 14D/13N & 16D/15N | 3,074 km | Dec '25, Apr, May 2026
2. **Ladakh Motorcycle & 4x4 Expedition** — 11D/10N & 12D/11N | 1,200 km | On Request
3. **Spiti Valley Motorcycle & 4x4 Expedition** — 9 Days (incl. Winter Spiti 2.0 edition)
4. **Upper Mustang Motorcycle & 4x4 Expedition (Nepal)** — 9 Days / 12D/11N | On Request
5. **Bhutan Motorcycle & 4x4 Expedition** — 9 Days (7N/8D Jan 2027 batch: Phuentsholing, Thimphu, Dochula Pass, Punakha, Phobjikha, Paro & Tiger's Nest) | 785 km
6. **Manang Motorcycle & 4x4 Expedition (Nepal)** — 8 Days | 982 km
7. **Everest Base Camp Motorcycle & 4x4 Expedition** — 2,749 km Ride
8. **Mongolia Motorcycle & 4x4 Expedition** — 11 Days | 1,200 km
9. **Kyrgyzstan Self-Drive / 4x4 Expedition** — 9D/8N (12–20 Feb 2027 batch, Toyota 4Runner, Only 6 seats)
10. **Zanskar 4WD Motorcycle Expedition** — March 2027 cold-weather drive/ride
11. **Sikkim Luxury Motorcycle Expedition** — 7N/8D (23–30 Jan 2027 batch, Helicopter transfer Bagdogra–Gangtok, Tsomgo Lake, Nathula Pass, Baba Mandir, Zuluk)
12. **North Thailand** — Listed in expedition enquiry dropdown
13. **Inbound / Self-Drive Regional Tours** — Kerala (*God's Own Country*), Rajasthan (*Epitome of Heritage*), Kashmir SUV, Himachal SUV, Ranthambore Safari, Lower Mustang Muktinath, IMOK Pajero Group Tour

---

## 4. Booking Flow (Existing)
- **Global Floating `"Book Now"` Tab:** Opens an Elementor slide-in panel (`"Book your spot now !"`). **Critical bug:** `Selected Tour Date` is hardcoded `readonly` to `"12th-24th September 2026"`.
- **Expedition Page:** Renders a WPForms card (`#wpforms-form-9614`) + hidden/secondary WP Travel Engine form (`#wte_enquiry_contact_form`).
- **WhatsApp CTA:** Floating icon linking to `https://wa.me/919811119890`.

---

## 5. Existing Design Problems & Bugs Found
1. **Typos & Inconsistencies:** `"Krygystan"` instead of `"Kyrgyzstan"`, `"Netherland"` instead of `"Netherlands"`, `"you choose ur travel dates"`, `"Book your spot now !"`, empty `[ ]` bracket on Zanskar card, Ladakh labeled under `"Nepal"` in Inbound section.
2. **Broken Links (404s):** `kerala-self-drive-tour`, `rajasthan-self-drive-tour`, `winter-ride-tibet-motorcycle`, `kerala-motorcycle-tour`, `ladakh-motorcycle-tour-international` all 404.
3. **Conflicting Contact Info:** Three emails (`info@`, `contact@`, `support@`) and an inconsistent phone string on `/about-us/` (`+91 981 023 Three Seven Five Six`).
4. **Visual & Contrast Issues:** Testimonials white text over bright SUV headlights; `"Explore Now"` modal left arrow overlapping heading; floating `"Book Now"` tab overlapping form inputs; reCAPTCHA badge overlapping mobile hero text; `<h1>` (`25px`) smaller than `<h2>` (`46px`).
5. **Broken Assets & Console Errors:** Instagram avatar returns `403`, JS `Uncaught TypeError` on multiple pages, `ERR_CONNECTION_TIMED_OUT` on `/expedition/tibet/`.

---

## 6. Missing Features & New Design Recommendations
- **Editorial Luxury System:** Warm ivory (`#F8F6F1`), deep forest green (`#14241B`), obsidian charcoal (`#111315`), terracotta/burnt orange (`#C85A28`) with `Sora` display headings and `Inter` body text.
- **Interactive Discovery:** Category/Region/Difficulty filters on `/expeditions` and `/destinations`.
- **Complete Expedition Detail UX:** Sticky desktop booking panel, mobile bottom CTA bar, expandable Day-by-Day Itinerary accordion, verified stats, and multi-step `/booking/[slug]` flow (explicitly marked as booking request/enquiry—no fake payment confirmation).
- **Local Asset Mirroring:** Download all verified `wp-content/uploads` photos into `public/images/` so zero external Instagram/WordPress links break.
