/*
          # [Operation Name]
          Create Orders Schema and Checkout Function

          ## Query Description: [This operation sets up the complete database structure for handling customer orders. It creates the 'orders' and 'order_items' tables to store order history and details. It also introduces a secure database function, 'create_order_from_cart', to process checkouts atomically. This function converts a user's cart into a formal order and then clears the cart. Finally, it patches a security warning on an existing function. This is a structural change and is non-destructive to existing data.]
          
          ## Metadata:
          - Schema-Category: ["Structural"]
          - Impact-Level: ["Medium"]
          - Requires-Backup: [false]
          - Reversible: [true]
          
          ## Structure Details:
          - Creates table: `public.orders`
          - Creates table: `public.order_items`
          - Creates function: `public.create_order_from_cart(shipping_address jsonb)`
          - Updates function: `public.handle_new_user()`
          
          ## Security Implications:
          - RLS Status: [Enabled] on `orders` and `order_items`.
          - Policy Changes: [Yes], new policies are created for the new tables.
          - Auth Requirements: [Users must be authenticated to create or view orders.]
          
          ## Performance Impact:
          - Indexes: [Added] primary keys and foreign keys, which include indexes.
          - Triggers: [None]
          - Estimated Impact: [Low. The new tables and function will only be active during checkout.]
          */

-- 1. CREATE ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    total_price numeric NOT NULL,
    status text NOT NULL DEFAULT 'pending'::text,
    shipping_address jsonb,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    CONSTRAINT orders_pkey PRIMARY KEY (id)
);
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- 2. CREATE ORDER_ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE SET NULL,
    quantity integer NOT NULL,
    price numeric NOT NULL,
    CONSTRAINT order_items_pkey PRIMARY KEY (id),
    CONSTRAINT order_items_quantity_check CHECK ((quantity > 0))
);
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- 3. RLS POLICIES FOR ORDERS AND ORDER_ITEMS
CREATE POLICY "Allow users to read their own orders"
ON public.orders
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Allow users to read items from their own orders"
ON public.order_items
FOR SELECT USING (
  EXISTS (
    SELECT 1
    FROM public.orders
    WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()
  )
);

-- 4. CREATE CHECKOUT FUNCTION
CREATE OR REPLACE FUNCTION public.create_order_from_cart(shipping_address jsonb)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_order_id uuid;
  cart_total numeric;
BEGIN
  -- Calculate total price from cart
  SELECT SUM(p.price * ci.quantity)
  INTO cart_total
  FROM cart_items ci
  JOIN products p ON ci.product_id = p.id
  WHERE ci.user_id = auth.uid();

  -- Ensure cart is not empty
  IF cart_total IS NULL OR cart_total <= 0 THEN
    RAISE EXCEPTION 'Cannot create order from an empty cart.';
  END IF;

  -- Create a new order
  INSERT INTO public.orders (user_id, total_price, shipping_address)
  VALUES (auth.uid(), cart_total, shipping_address)
  RETURNING id INTO new_order_id;

  -- Copy cart items to order_items
  INSERT INTO public.order_items (order_id, product_id, quantity, price)
  SELECT new_order_id, ci.product_id, ci.quantity, p.price
  FROM public.cart_items ci
  JOIN public.products p ON ci.product_id = p.id
  WHERE ci.user_id = auth.uid();

  -- Clear the user's cart
  DELETE FROM public.cart_items WHERE user_id = auth.uid();

  RETURN new_order_id;
END;
$$;
GRANT EXECUTE ON FUNCTION public.create_order_from_cart(jsonb) TO authenticated;

-- 5. FIX SECURITY WARNING ON EXISTING FUNCTION
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, customer_type)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', 'wholesale');
  RETURN new;
END;
$$;

-- Re-link the trigger to the updated function
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
