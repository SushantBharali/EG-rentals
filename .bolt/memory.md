# Project memory

## Product intent & audience

- EGRENTALS — bike & scooty rental website for customers browsing and enquiring.
- Core journey: browse → filter listings → view vehicle details → select dates → live rental estimate → availability check → pre-filled WhatsApp enquiry.
- Read-only customer flow: customers never create holds or bookings from the site; enquiries are handed off via WhatsApp.

## Brand personality & voice

- Trail-adventure / rugged outdoor feel; "trail-black and blaze-orange" theme.
- Clear, functional copy; demo data explicitly labelled as such.

## Visual design & UX direction

- Dark trail-black theme with blaze-orange accent; dark trail-style imagery for vehicle cards.
- Single focused page flow; responsive vehicle cards.
- Visible fallbacks required for broken image URLs.
- Standard stack: JSX, Tailwind classes, React hooks, lucide-react icons (no extra UI/icon packages).

## Decisions, constraints & rationale

- Stack: vite-react; Supabase available for shared data.
- Shared availability tables in Supabase; public read access restricted to listings and availability only.
- Live-data fallback: clearly labelled demo/editable sample vehicles shown when live data unavailable.
- Date validation on estimates; final availability re-check before handing off to WhatsApp.
- Category links (e.g., "Scooties") switch the catalog filter.
- `@/` path alias for project modules (per `.bolt/prompt`); stay within free token limits.
- Pre-launch checklist: replace sample WhatsApp number, pickup location, vehicle details, and photos with real owner info.

## Open questions & assumptions

- Assumed WhatsApp is the enquiry channel (no built-in booking/payment); confirm with owner.
- Real contact number, location, and vehicle inventory still pending from owner.
- Assume free-tier Supabase; verify whether public read-only access is acceptable long-term.