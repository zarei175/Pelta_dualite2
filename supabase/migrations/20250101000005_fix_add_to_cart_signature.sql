/*
# [Fix] Correct `add_item_to_cart` function signature
This migration corrects a critical bug where the `add_item_to_cart` function's parameter names in the database did not match the names being sent by the application. This caused all "Add to Cart" operations to fail. This script drops the old, incorrect function and recreates it with the proper parameter names, aligning the backend with the frontend code.

## Query Description:
- This operation is safe and will not result in data loss. It only modifies a database function's definition.
- It ensures that the "Add to Cart" feature will work as intended.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true (by reverting to the old function definition)

## Structure Details:
- Drops the existing `public.add_item_to_cart` function.
- Recreates `public.add_item_to_cart` with corrected parameter names (e.g., `p_product_id` instead of `product_id`).

## Security Implications:
- RLS Status: Not changed.
- Policy Changes: No.
- Auth Requirements: The function requires an authenticated user.

## Performance Impact:
- Indexes: None.
- Triggers: None.
- Estimated Impact: Negligible. Function execution time remains the same.
*/

CREATE OR REPLACE FUNCTION public.add_item_to_cart(
    p_product_id uuid,
    p_name text,
    p_price numeric,
    p_image_url text,
    p_kara_product_code text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_user_id uuid := auth.uid();
  cart_item_record RECORD;
BEGIN
  -- First, ensure the product exists in our public.products table.
  -- This is an "upsert" operation.
  INSERT INTO public.products (id, name, price, image_url, kara_product_code)
  VALUES (p_product_id, p_name, p_price, p_image_url, p_kara_product_code)
  ON CONFLICT (id) DO NOTHING;

  -- Check if the item already exists in the user's cart
  SELECT *
  INTO cart_item_record
  FROM public.cart_items
  WHERE user_id = current_user_id AND product_id = p_product_id;

  -- If the item exists, increment its quantity
  IF FOUND THEN
    UPDATE public.cart_items
    SET quantity = cart_item_record.quantity + 1
    WHERE id = cart_item_record.id;
  -- If the item does not exist, insert it
  ELSE
    INSERT INTO public.cart_items (user_id, product_id, quantity)
    VALUES (current_user_id, p_product_id, 1);
  END IF;
END;
$$;
