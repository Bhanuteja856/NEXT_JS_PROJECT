-- Automated Digital Coupon Management & Verification System (Sakleshpur Fest 2026)
-- Database Schema Migration Script

-- 1. Create Coupons Table
CREATE TABLE IF NOT EXISTS coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coupon_number INT UNIQUE CONSTRAINT chk_coupon_number_limit CHECK (coupon_number >= 1 AND coupon_number <= 1000),
    coupon_code VARCHAR UNIQUE NOT NULL,
    customer_name VARCHAR NOT NULL,
    mobile VARCHAR NOT NULL,
    email VARCHAR NOT NULL,
    payment_id VARCHAR UNIQUE,
    payment_amount NUMERIC NOT NULL DEFAULT 100,
    payment_status VARCHAR NOT NULL DEFAULT 'PENDING' CONSTRAINT chk_payment_status CHECK (payment_status IN ('PENDING', 'PAID', 'FAILED', 'REFUNDED')),
    coupon_status VARCHAR NOT NULL DEFAULT 'VALID' CONSTRAINT chk_coupon_status CHECK (coupon_status IN ('VALID', 'REDEEMED', 'EXPIRED', 'CANCELLED')),
    qr_url TEXT,
    coupon_image_url TEXT,
    delivery_status JSONB DEFAULT '{}'::jsonb NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Create Indexes for Optimization
CREATE INDEX IF NOT EXISTS idx_coupons_coupon_code ON coupons (coupon_code);
CREATE INDEX IF NOT EXISTS idx_coupons_coupon_number ON coupons (coupon_number);
CREATE INDEX IF NOT EXISTS idx_coupons_payment_id ON coupons (payment_id);

-- 3. Secure Atomic Coupon Number Allocator Function
-- This function uses an EXCLUSIVE lock on the coupons table to serialize allocation
-- and prevent race conditions or duplicate number generation under high concurrency.
CREATE OR REPLACE FUNCTION allocate_next_coupon_number()
RETURNS INT AS $$
DECLARE
    next_num INT;
BEGIN
    -- Lock table to prevent concurrent allocations from reading the same MAX()
    LOCK TABLE coupons IN EXCLUSIVE MODE;

    -- Calculate next number
    SELECT COALESCE(MAX(coupon_number), 0) + 1 INTO next_num FROM coupons;

    -- Enforce strict upper boundary
    IF next_num > 1000 THEN
        RAISE EXCEPTION 'Registration full: All 1000 coupons have already been allocated.';
    END IF;

    RETURN next_num;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Enable Row Level Security (RLS)
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

-- 5. Define RLS Policies
-- Allow anyone (public/anon/authenticated) to select rows for verification
CREATE POLICY "Allow public read access" ON coupons
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- Allow service_role (backend client) full management permissions
CREATE POLICY "Allow service_role full management" ON coupons
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- 6. Restrict Sensitive Fields using Column-Level Privileges
-- Revoke all default table privileges from public roles first
REVOKE ALL ON coupons FROM anon, authenticated;

-- Grant SELECT only on non-sensitive fields to public roles for coupon verification
GRANT SELECT (
    id,
    coupon_number,
    coupon_code,
    coupon_status,
    qr_url,
    coupon_image_url,
    created_at
) ON coupons TO anon, authenticated;

-- Service role retains full database administration rights
GRANT ALL PRIVILEGES ON coupons TO service_role;

-- 7. Initialize Storage Bucket for Coupon Passes
INSERT INTO storage.buckets (id, name, public)
VALUES ('coupon-passes', 'coupon-passes', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for the 'coupon-passes' bucket
CREATE POLICY "Allow public read access to coupon-passes" ON storage.objects
    FOR SELECT
    TO public
    USING (bucket_id = 'coupon-passes');

CREATE POLICY "Allow service_role full control on coupon-passes" ON storage.objects
    FOR ALL
    TO service_role
    USING (bucket_id = 'coupon-passes')
    WITH CHECK (bucket_id = 'coupon-passes');

-- 8. Create Atomic Coupon Enrollment Transaction Function
CREATE OR REPLACE FUNCTION create_coupon_record(
    p_coupon_code VARCHAR,
    p_customer_name VARCHAR,
    p_mobile VARCHAR,
    p_email VARCHAR,
    p_payment_id VARCHAR,
    p_payment_amount NUMERIC,
    p_payment_status VARCHAR,
    p_coupon_status VARCHAR,
    p_qr_url TEXT,
    p_coupon_image_url TEXT
)
RETURNS coupons AS $$
DECLARE
    v_coupon_number INT;
    v_coupon coupons;
BEGIN
    -- 1. Allocate next coupon number (locks table exclusively inside PL/pgSQL transaction)
    v_coupon_number := allocate_next_coupon_number();
    
    -- 2. Insert the coupon record
    INSERT INTO coupons (
        coupon_number,
        coupon_code,
        customer_name,
        mobile,
        email,
        payment_id,
        payment_amount,
        payment_status,
        coupon_status,
        qr_url,
        coupon_image_url,
        delivery_status
    )
    VALUES (
        v_coupon_number,
        p_coupon_code,
        p_customer_name,
        p_mobile,
        p_email,
        p_payment_id,
        p_payment_amount,
        p_payment_status,
        p_coupon_status,
        p_qr_url,
        p_coupon_image_url,
        '{"email_sent": false}'::jsonb
    )
    RETURNING * INTO v_coupon;
    
    RETURN v_coupon;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


