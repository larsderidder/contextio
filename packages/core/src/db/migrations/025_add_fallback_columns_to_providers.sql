-- Migration 025: Add fallback provider columns to providers table
-- Supports the fallback provider/model feature for rate limiting fallback.

ALTER TABLE providers
  ADD COLUMN fallback_provider_id TEXT;

ALTER TABLE providers
  ADD COLUMN fallback_model TEXT;

ALTER TABLE providers
  ADD COLUMN fallback_enabled INTEGER;

-- Update existing rows with NULL (no default needed, all optional)
