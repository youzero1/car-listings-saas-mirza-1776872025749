-- Run this SQL in your Supabase SQL Editor or via the Database panel in Summon
-- This sets up the listings table and RLS policies for the Car Listings SaaS

-- Enable UUID extension (usually already enabled in Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create listings table
CREATE TABLE IF NOT EXISTS listings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL CHECK (year >= 1886 AND year <= 2100),
  price NUMERIC(12, 2) NOT NULL CHECK (price > 0),
  photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for common query patterns
CREATE INDEX IF NOT EXISTS listings_user_id_idx ON listings(user_id);
CREATE INDEX IF NOT EXISTS listings_created_at_idx ON listings(created_at DESC);
CREATE INDEX IF NOT EXISTS listings_make_idx ON listings USING gin(to_tsvector('english', make));
CREATE INDEX IF NOT EXISTS listings_model_idx ON listings USING gin(to_tsvector('english', model));

-- Enable Row Level Security
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone (including anon) can view all listings
CREATE POLICY "listings_anon_select"
  ON listings
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Policy: Authenticated users can insert their own listings
CREATE POLICY "listings_authenticated_insert"
  ON listings
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update only their own listings
CREATE POLICY "listings_owner_update"
  ON listings
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete only their own listings
CREATE POLICY "listings_owner_delete"
  ON listings
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
