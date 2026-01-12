/*
  # Create Waste Locations Table

  1. New Tables
    - `waste_locations`
      - `id` (uuid, primary key) - Unique identifier
      - `name` (text) - Name of the waste management facility
      - `type` (text) - Type of facility (recycling, composting, hazardous, landfill, etc.)
      - `address` (text) - Physical address
      - `latitude` (numeric) - GPS latitude coordinate
      - `longitude` (numeric) - GPS longitude coordinate
      - `description` (text) - Details about the facility
      - `contact_phone` (text) - Contact phone number
      - `contact_email` (text) - Contact email
      - `operating_hours` (text) - Operating hours information
      - `accepted_materials` (jsonb) - Array of accepted waste materials
      - `is_active` (boolean) - Whether the location is currently active
      - `created_at` (timestamptz) - Record creation timestamp
      - `updated_at` (timestamptz) - Record update timestamp
  
  2. Security
    - Enable RLS on `waste_locations` table
    - Add policy for public read access (anyone can view locations)
    - Add policy for authenticated users to insert new locations
    - Add policy for authenticated users to update locations
    - Add policy for authenticated users to delete locations
*/

CREATE TABLE IF NOT EXISTS waste_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL,
  address text NOT NULL,
  latitude numeric(10, 7) NOT NULL,
  longitude numeric(10, 7) NOT NULL,
  description text DEFAULT '',
  contact_phone text DEFAULT '',
  contact_email text DEFAULT '',
  operating_hours text DEFAULT '',
  accepted_materials jsonb DEFAULT '[]'::jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE waste_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view waste locations"
  ON waste_locations FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert waste locations"
  ON waste_locations FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update waste locations"
  ON waste_locations FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete waste locations"
  ON waste_locations FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_waste_locations_type ON waste_locations(type);
CREATE INDEX IF NOT EXISTS idx_waste_locations_is_active ON waste_locations(is_active);