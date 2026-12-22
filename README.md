# EGRENTALS

A customer-facing two-wheeler rental enquiry website for bikes and scooties.

## Included

- Responsive home page with featured vehicles and clear rental journey
- Bikes and Scooties filtering
- Vehicle detail view with photos, specifications, rental terms, and date selection
- Pickup-inclusive / return-exclusive rental-day calculation
- Shared availability checks using confirmed bookings and blocked dates
- WhatsApp click-to-chat enquiry with a final availability re-check
- About and Contact sections
- Demo fallback with an explicit demo-mode label when shared data is not connected

## Live data

The Supabase database contains `vehicles`, `bookings`, and `blocked_dates` tables. The customer website reads active vehicles and public availability inputs only. Owner-confirmed bookings and blocked periods are maintained outside this customer-facing site.

The browser connection uses these public client settings when available:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

If they are not available, the site uses the editable sample catalog in `src/App.tsx` and displays demo availability mode. Demo availability is local to the browser and is not shared between customers.

## Owner settings

Before launch, replace the sample values used for:

- WhatsApp number: `VITE_OWNER_WHATSAPP`
- Display phone number: `VITE_OWNER_PHONE_DISPLAY`
- Pickup/service area: `VITE_SERVICE_AREA`

The seeded vehicle rows are intentionally replaceable. Images use Pexels URLs and can be changed in the database or the local demo list.

## Availability policy

A rental period includes the pickup date and excludes the return date. An existing confirmed booking or blocked period conflicts when its start is before the requested return and its end is after the requested pickup. A WhatsApp enquiry never creates a reservation or date hold; the owner must confirm it and record the confirmed period.
