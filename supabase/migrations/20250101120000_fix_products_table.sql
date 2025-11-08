/*
# [Schema Correction] Add Missing kara_product_code Column
This migration ensures the 'kara_product_code' column exists in the 'products' table, which is essential for linking products back to the Kara system. It also adds a unique constraint to prevent duplicate entries.

## Query Description: This operation is safe and will not delete any data. It adds a new column to the 'products' table if it does not already exist and ensures all rows have a value.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true (by dropping the column)

## Structure Details:
- Table: public.products
- Column Added: kara_product_code (type: text)
- Constraint Added: products_kara_product_code_key (UNIQUE)

## Security Implications:
- RLS Status: Unchanged
- Policy Changes: No
- Auth Requirements: None

## Performance Impact:
- Indexes: Adds a unique index which may slightly slow down inserts/updates but will speed up lookups on this column.
- Triggers: None
- Estimated Impact: Low
*/

-- Step 1: Add the column if it doesn't exist. This is safe to re-run.
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS kara_product_code text;

-- Step 2: For any existing rows where the code might be NULL, fill it with a temporary unique value.
-- This prevents the NOT NULL constraint in the next step from failing.
UPDATE public.products
SET kara_product_code = gen_random_uuid()::text
WHERE kara_product_code IS NULL;

-- Step 3: Now that all rows have a value, we can safely add the NOT NULL constraint.
ALTER TABLE public.products
ALTER COLUMN kara_product_code SET NOT NULL;

-- Step 4: Add the unique constraint, but only if it doesn't already exist.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM   pg_constraint 
    WHERE  conname = 'products_kara_product_code_key'
    AND    conrelid = 'public.products'::regclass
  ) THEN
    ALTER TABLE public.products
    ADD CONSTRAINT products_kara_product_code_key UNIQUE (kara_product_code);
  END IF;
END;
$$;
