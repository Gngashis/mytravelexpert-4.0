-- ====================================================================
-- MyTravelExpert — Production PostgreSQL Database Schema
-- File: sql/schema.sql
-- Target: Managed PostgreSQL (Neon / Supabase)
-- ====================================================================

-- 1. Enquiries Ledger Table
CREATE TABLE IF NOT EXISTS mte_enquiries (
  id VARCHAR(64) PRIMARY KEY,
  idempotency_key VARCHAR(128) UNIQUE NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  customer_name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(120),
  enquiry_type VARCHAR(50) NOT NULL,
  item_title VARCHAR(200),
  destination VARCHAR(120),
  travel_date VARCHAR(60),
  duration VARCHAR(60),
  adults INTEGER NOT NULL DEFAULT 2,
  children INTEGER NOT NULL DEFAULT 0,
  hotel_tier VARCHAR(60),
  pickup_hub VARCHAR(80),
  special_requests TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'received',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Performance & Retrieval Indexes
CREATE INDEX IF NOT EXISTS idx_mte_enquiries_phone ON mte_enquiries(phone);
CREATE INDEX IF NOT EXISTS idx_mte_enquiries_type ON mte_enquiries(enquiry_type);
CREATE INDEX IF NOT EXISTS idx_mte_enquiries_created ON mte_enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mte_enquiries_idempotency ON mte_enquiries(idempotency_key);

-- 2. Transactional Notification Outbox Table
CREATE TABLE IF NOT EXISTS mte_notification_outbox (
  id VARCHAR(64) PRIMARY KEY,
  enquiry_id VARCHAR(64) NOT NULL REFERENCES mte_enquiries(id) ON DELETE CASCADE,
  channel VARCHAR(30) NOT NULL DEFAULT 'email',
  recipient VARCHAR(150) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  body_text TEXT NOT NULL,
  body_html TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'pending', -- 'pending' | 'accepted' | 'delivered' | 'failed'
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  last_attempt_at TIMESTAMPTZ,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Outbox Processing Indexes
CREATE INDEX IF NOT EXISTS idx_mte_outbox_status_attempts ON mte_notification_outbox(status, attempts);
CREATE INDEX IF NOT EXISTS idx_mte_outbox_enquiry ON mte_notification_outbox(enquiry_id);
CREATE INDEX IF NOT EXISTS idx_mte_outbox_created ON mte_notification_outbox(created_at DESC);

-- 3. Row-Level Security (RLS) Defense
-- Ensures public client anon keys cannot read or modify customer leads
ALTER TABLE mte_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE mte_notification_outbox ENABLE ROW LEVEL SECURITY;

-- Allow only server-side service role full read/write access
CREATE POLICY service_role_all_enquiries ON mte_enquiries
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY service_role_all_outbox ON mte_notification_outbox
  FOR ALL TO service_role USING (true) WITH CHECK (true);
