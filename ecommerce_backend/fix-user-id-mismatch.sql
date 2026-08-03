-- =============================================================================
-- Fix user ID mismatch between ecommerce_auth.users and ecommerce_users.users
--
-- Root cause: ecommerce_users.users had @GeneratedValue(IDENTITY) on its id
-- column, so it ignored the ID sent from auth-service and auto-incremented
-- its own sequence. This script clears the bad rows and re-inserts them with
-- the correct IDs from ecommerce_auth.users matched by email.
--
-- Run ONCE after deploying the entity fix. Safe to re-run (uses DELETE + INSERT).
-- =============================================================================

-- Step 1: Delete all existing rows in ecommerce_users.users
--         (they have wrong IDs — we will re-insert them correctly)
DELETE FROM ecommerce_users.users;

-- Step 2: Re-insert every user from ecommerce_auth.users with the correct ID.
--         Profile-only fields (address, city, state, zip_code, country) will
--         be NULL and can be filled via PUT /api/v1/users/{id} afterwards.
INSERT INTO ecommerce_users.users (
    id,
    first_name,
    last_name,
    email,
    password,
    phone,
    address,
    city,
    state,
    zip_code,
    country,
    role,
    active,
    created_at,
    updated_at,
    created_by,
    updated_by
)
SELECT
    a.id,
    a.first_name,
    a.last_name,
    a.email,
    a.password,
    a.phone,
    NULL,   -- address
    NULL,   -- city
    NULL,   -- state
    NULL,   -- zip_code
    NULL,   -- country
    a.role,
    a.active,
    a.created_at,
    a.updated_at,
    a.created_by,
    a.updated_by
FROM ecommerce_auth.users a;

-- Step 3: Verify — both tables should have the same number of rows
--         and IDs should match for every email
SELECT
    a.id   AS auth_id,
    u.id   AS user_id,
    a.email,
    CASE WHEN a.id = u.id THEN 'OK' ELSE 'MISMATCH' END AS status
FROM ecommerce_auth.users a
LEFT JOIN ecommerce_users.users u ON a.email = u.email
ORDER BY a.id;
