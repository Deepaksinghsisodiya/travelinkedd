# Website Research — `https://travelinkedd.com/`

**Research Date:** 2026-12-30  
**Scope:** Complete inspection of live website pages, WordPress REST API (`wp-json/wp/v2/`), SEO metadata, navigation hierarchy, media assets, and business workflows.

---

## 1. Platform & Technical Snapshot
- **CMS / Stack:** WordPress + Elementor + WP Travel Engine + WPForms + Smash Balloon Instagram Feed + WooCommerce / WP Travel Checkout leftover pages.
- **Brand Legal Entity:** Travelinkedd Odysseys LLP (`© Travelinkedd Odysseys LLP | 2026`)
- **GST Registration:** `07AAVFT4532H1ZR`
- **Official Partner Status:** *"We are authorised tour partner of Royal Enfield"*
- **Primary Contact:** `+91 98111 19890` | `info@travelinkedd.com` (also `mailto:contact@travelinkedd.com` and `support@travelinkedd.com` on Contact Us) | WhatsApp `+919811119890` & US WhatsApp `+12166447452`
- **Office Address:** Flat No 97, LIG Flat Pkt 1, Phase 2 Sector 14, Dwarka, N.S.I.T. Dwarka, South West Delhi, Post Code: `110 078`
- **Social Channels:** Instagram (`https://www.instagram.com/travelinkedd/`), Facebook (`https://www.facebook.com/fbtravelinkedd`), LinkedIn, YouTube (`r-gtO95CGa8` / `LHjqi0khw6Y`)

---

## 2. Navigation Hierarchy & Relationships

### Top Utility Bar
- Social icons (Instagram, Facebook, LinkedIn, YouTube)
- `+91 98111 19890`, `info@travelinkedd.com`, `GST No. 07AAVFT4532H1ZR`
- Secondary strip: *"We are authorised tour partner of Royal Enfield"*

### Main Navigation (6 Primary Links)
1. **HOME** (`/`)
2. **ABOUT US** (`/about-us/`)
3. **DESTINATIONS** (Mega-Menu):
   - Tibet (`/expedition/tibet/`)
   - Spiti (`/expedition/spiti-valley/`)
   - Upper Mustang, Nepal (`/expedition/upper-mustang/`)
   - Ladakh (`/expedition/ladakh/`)
   - Bhutan (`/expedition/bhutan/`)
   - Manang (`/expedition/manang/`)
   - Everest Base Camp (`/expedition/everest-base-camp/`)
   - Mongolia (`/expedition/mongolia/`)
   - Kyrgyzstan (`/expedition/krygystan-motorcycle-expedition/` — spelled `Krygystan` on live site)
4. **TRAVEL MEMORIES** (`/travel-memories/`)
5. **TOUR GLIMPSES** (`/tour-glimpses/`)
6. **CONTACT** (`/contact-us/`)

### Footer Links
- Quick Links: Home, About Us, FAQs (`/faq-working/`), T&C (`/terms-conditions/`), Privacy Policy (`/privacy-policy/`), Disclaimer (`/disclaimer/`), Contact (`/contact-us/`)
- Expeditions: BHUTAN, KERALA (`404`), LADAKH, MANANG, RAJASTHAN (`404`), TIBET, UPPER MUSTANG, MOTORCYCLE (`/motorcycle-adventures/`)

---

## 3. Existing Business Workflows & Gaps
1. **Enquiry & Booking Flow:**
   - Global floating **"Book Now"** button opens an Elementor slide-in popup with `Selected Tour Date` hardcoded `readonly` to `"12th-24th September 2026"`.
   - Individual expedition pages render both a WPForms enquiry card (`#wpforms-form-9614`) and a WP Travel Engine enquiry form (`#wte_enquiry_contact_form`) without live seat inventory or automated booking state transitions.
   - Checkout/payment/dashboard pages exist in WordPress (`/wp-travel-checkout/`, `/wp-travel-dashboard/`, `/payment/`, `/cart/`, `/checkout/`), but live trips display `"ON REQUEST"` or `"Enquire Now"` instead of self-serve payment.
2. **Operational & Content Defects Identified:**
   - Broken links (`404`) on `kerala-self-drive-tour`, `rajasthan-self-drive-tour`, `winter-ride-tibet-motorcycle`, `kerala-motorcycle-tour`, and `ladakh-motorcycle-tour-international`.
   - Misspellings (`Krygystan`, `Netherland`, `"you choose ur travel dates"`) and duplicate SEO metadata (`Sikkim` and `Kyrgyzstan` expedition pages inherit Ladakh's meta title/description).
   - Hardcoded/conflicting emails (`info@`, `contact@`, `support@`) and inconsistent phone text on `/about-us/` (`+91 981 023 Three Seven Five Six`).
   - Instagram feed plugin triggers `403` errors and broken avatar icon.
   - No centralized CRM, role-based access control, document verification workflow, or real-time departure seat management.
