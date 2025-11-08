/*
# [Fix] Correct `add_item_to_cart` Function Logic
This operation corrects a logical flaw in the `add_item_to_cart` function. The previous version incorrectly attempted to upsert product data, which is the responsibility of the `sync-products` function. This caused errors when the product ID from the client was not a valid UUID as expected by the database.

The new version simplifies the function to perform its one true responsibility: adding an item to the `cart_items` table for the current user. It finds the item by its `product_id` and either increments the quantity or inserts a new record. It no longer modifies the `products` table, making it safer, more efficient, and less prone to errors.

## Query Description: This operation will replace the existing `add_item_to_cart` function. This is a non-destructive change and will not affect any existing data in your tables. It will resolve the "invalid input syntax for type uuid" error encountered when adding items to the cart.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true (by restoring the previous function definition)

## Structure Details:
- Affects function: `public.add_item_to_cart`

## Security Implications:
- RLS Status: Unchanged
- Policy Changes: No
- Auth Requirements: Function requires an authenticated user.

## Performance Impact:
- Indexes: Unchanged
- Triggers: Unchanged
- Estimated Impact: Positive. The function is now simpler and performs fewer operations, which will slightly improve performance when adding items to the cart.
*/

-- First, drop the old function signature to avoid conflicts.
DROP FUNCTION IF EXISTS public.add_item_to_cart(uuid, text, numeric, text, text);

-- Now, create the corrected and simplified function.
-- This version only requires the product_id to manage the cart.
CREATE OR REPLACE FUNCTION public.add_item_to_cart(p_product_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_cart_item_id uuid;
    v_user_id uuid := auth.uid();
BEGIN
    -- Step 1: Check if the item is already in the user's cart
    SELECT id INTO v_cart_item_id
    FROM public.cart_items
    WHERE user_id = v_user_id AND product_id = p_product_id;

    -- Step 2: If it exists, increment quantity; otherwise, insert new item
    IF v_cart_item_id IS NOT NULL THEN
        UPDATE public.cart_items
        SET quantity = quantity + 1
        WHERE id = v_cart_item_id;
    ELSE
        INSERT INTO public.cart_items (user_id, product_id, quantity)
        VALUES (v_user_id, p_product_id, 1);
    END IF;
END;
$$;
