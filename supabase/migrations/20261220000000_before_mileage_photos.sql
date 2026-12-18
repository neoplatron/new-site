-- "Before" mileage photos (5 litre reserve light on), added at registration or later by the customer/admin.
ALTER TABLE public.warranty_registrations
  ADD COLUMN IF NOT EXISTS before_mileage_photos JSONB NOT NULL DEFAULT '[]'::jsonb;
