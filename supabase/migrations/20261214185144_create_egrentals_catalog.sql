/*
# Create EGRENTALS shared catalog and availability tables

1. New Tables
- `vehicles` stores the public rental catalog: vehicle name, category, daily rate, description, image URL, and whether the listing is active.
- `bookings` stores owner-confirmed rental periods used for availability checks. The website never inserts enquiries here.
- `blocked_dates` stores owner-defined maintenance or unavailable periods used for availability checks.

2. Columns
- `vehicles.id` is a stable UUID identifier.
- `vehicles.category` is `bike` or `scooty`.
- `vehicles.daily_rate` is the displayed rental rate in INR per pickup-inclusive, return-exclusive day.
- `bookings.status` is used so only `confirmed` rows affect availability.
- `blocked_dates.start_date` and `blocked_dates.end_date` are date-only, return-exclusive boundaries.

3. Security
- Row level security is enabled on every table.
- Public visitors can read active vehicles and public availability inputs through the anon key.
- Insert, update, and delete policies are explicitly denied for public roles; owner maintenance happens outside this customer-facing website.
- Grants expose SELECT only to anon and authenticated roles.

4. Important notes
- No customer accounts, customer identity, enquiry records, payment details, or reservation holds are stored.
- Availability uses pickup-inclusive and return-exclusive overlap logic: existing start < requested return AND existing end > requested pickup.
- Seed rows are replaceable demo catalog content and can be edited by the owner in the database.
*/

CREATE TABLE IF NOT EXISTS public.vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('bike', 'scooty')),
  daily_rate integer NOT NULL CHECK (daily_rate > 0),
  description text NOT NULL,
  image_url text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  pickup_date date NOT NULL,
  return_date date NOT NULL,
  status text NOT NULL DEFAULT 'enquiry' CHECK (status IN ('enquiry', 'confirmed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT bookings_valid_period CHECK (return_date > pickup_date)
);

CREATE TABLE IF NOT EXISTS public.blocked_dates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  start_date date NOT NULL,
  end_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT blocked_dates_valid_period CHECK (end_date > start_date)
);

CREATE INDEX IF NOT EXISTS bookings_vehicle_period_idx ON public.bookings (vehicle_id, pickup_date, return_date);
CREATE INDEX IF NOT EXISTS blocked_dates_vehicle_period_idx ON public.blocked_dates (vehicle_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS vehicles_active_category_idx ON public.vehicles (active, category);

ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_dates ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.vehicles TO anon, authenticated;
GRANT SELECT ON public.bookings TO anon, authenticated;
GRANT SELECT ON public.blocked_dates TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read active vehicles" ON public.vehicles;
CREATE POLICY "Public can read active vehicles" ON public.vehicles FOR SELECT TO anon, authenticated USING (active = true);
DROP POLICY IF EXISTS "Public cannot insert vehicles" ON public.vehicles;
CREATE POLICY "Public cannot insert vehicles" ON public.vehicles FOR INSERT TO anon, authenticated WITH CHECK (false);
DROP POLICY IF EXISTS "Public cannot update vehicles" ON public.vehicles;
CREATE POLICY "Public cannot update vehicles" ON public.vehicles FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
DROP POLICY IF EXISTS "Public cannot delete vehicles" ON public.vehicles;
CREATE POLICY "Public cannot delete vehicles" ON public.vehicles FOR DELETE TO anon, authenticated USING (false);

DROP POLICY IF EXISTS "Public can read bookings for availability" ON public.bookings;
CREATE POLICY "Public can read bookings for availability" ON public.bookings FOR SELECT TO anon, authenticated USING (status = 'confirmed');
DROP POLICY IF EXISTS "Public cannot insert bookings" ON public.bookings;
CREATE POLICY "Public cannot insert bookings" ON public.bookings FOR INSERT TO anon, authenticated WITH CHECK (false);
DROP POLICY IF EXISTS "Public cannot update bookings" ON public.bookings;
CREATE POLICY "Public cannot update bookings" ON public.bookings FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
DROP POLICY IF EXISTS "Public cannot delete bookings" ON public.bookings;
CREATE POLICY "Public cannot delete bookings" ON public.bookings FOR DELETE TO anon, authenticated USING (false);

DROP POLICY IF EXISTS "Public can read blocked dates for availability" ON public.blocked_dates;
CREATE POLICY "Public can read blocked dates for availability" ON public.blocked_dates FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public cannot insert blocked dates" ON public.blocked_dates;
CREATE POLICY "Public cannot insert blocked dates" ON public.blocked_dates FOR INSERT TO anon, authenticated WITH CHECK (false);
DROP POLICY IF EXISTS "Public cannot update blocked dates" ON public.blocked_dates;
CREATE POLICY "Public cannot update blocked dates" ON public.blocked_dates FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
DROP POLICY IF EXISTS "Public cannot delete blocked dates" ON public.blocked_dates;
CREATE POLICY "Public cannot delete blocked dates" ON public.blocked_dates FOR DELETE TO anon, authenticated USING (false);

INSERT INTO public.vehicles (id, name, category, daily_rate, description, image_url, active)
VALUES
  ('3d7b7f26-b3d9-4f08-8e7d-1d26b1c2a101', 'Roadster 350', 'bike', 900, 'An upright, easy-going motorcycle for city days and weekend hills.', 'https://images.pexels.com/photos/12210696/pexels-photo-12210696.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true),
  ('3d7b7f26-b3d9-4f08-8e7d-1d26b1c2a102', 'Cruiser 400', 'bike', 1200, 'A relaxed touring motorcycle with room for longer roads and slower miles.', 'https://images.pexels.com/photos/35263470/pexels-photo-35263470.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true),
  ('3d7b7f26-b3d9-4f08-8e7d-1d26b1c2a103', 'Trail 200', 'bike', 800, 'A light, capable trail bike for routes that leave the pavement behind.', 'https://images.pexels.com/photos/5195497/pexels-photo-5195497.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true),
  ('3d7b7f26-b3d9-4f08-8e7d-1d26b1c2a104', 'City 125', 'scooty', 450, 'A simple automatic scooter for quick errands, markets, and easy city loops.', 'https://images.pexels.com/photos/27572577/pexels-photo-27572577.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true),
  ('3d7b7f26-b3d9-4f08-8e7d-1d26b1c2a105', 'Metro Electric', 'scooty', 500, 'A quiet electric ride for smooth, low-key trips around town.', 'https://images.pexels.com/photos/27572574/pexels-photo-27572574.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true)
ON CONFLICT (id) DO NOTHING;