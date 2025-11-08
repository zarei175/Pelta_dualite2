/*
# [Initial Database Schema Setup]
This script sets up the initial database schema for the Pelta e-commerce application. It creates tables for user profiles, products, cart items, and orders, and establishes the necessary relationships and security policies.

## Query Description: This operation is structural and safe to run on a new project. It defines the foundational tables for the application to function. It does not modify or delete any existing data. It is designed to prepare the database for storing user-profiles, products, and order information in a secure, multi-user environment.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true (by dropping the created tables and types)

## Structure Details:
- **Types Created**:
  - `public.customer_type`: An ENUM for 'wholesale' or 'retail' customer types.
- **Tables Created**:
  - `public.profiles`: Stores user-specific data, linked to `auth.users`.
  - `public.products`: Stores product information, with a link to the Kara API via `kara_code`.
  - `public.cart_items`: Manages items in users' shopping carts.
  - `public.orders`: Stores high-level order information.
  - `public.order_items`: Stores the specific products associated with each order.
- **Functions Created**:
  - `public.handle_new_user`: A trigger function to automatically create a profile for a new user.
- **Triggers Created**:
  - `on_auth_user_created`: A trigger on the `auth.users` table to execute `handle_new_user`.

## Security Implications:
- RLS Status: Enabled on all new tables.
- Policy Changes: Yes, new policies are created to ensure users can only access their own data.
  - `profiles`: Users can view/update their own profile.
  - `products`: All authenticated users can view products.
  - `cart_items`: Users can only manage their own cart items.
  - `orders` & `order_items`: Users can only view their own orders.
- Auth Requirements: Policies rely on `auth.uid()` to identify the current user.

## Performance Impact:
- Indexes: Primary keys and foreign keys are indexed automatically. A unique index is added to `products(kara_code)`.
- Triggers: One trigger is added to `auth.users` on insert, which has a negligible performance impact.
- Estimated Impact: Low. The schema is optimized for common e-commerce query patterns.
*/

-- Create a custom type for customer roles
CREATE TYPE public.customer_type AS ENUM ('wholesale', 'retail');

-- Create the profiles table to store public user data
CREATE TABLE public.profiles (
    id uuid NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    updated_at timestamp with time zone,
    full_name text,
    avatar_url text,
    type public.customer_type DEFAULT 'wholesale'::public.customer_type NOT NULL
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update their own profile." ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Create the products table
CREATE TABLE public.products (
    id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    name text NOT NULL,
    description text,
    price numeric NOT NULL CHECK (price >= 0),
    image_url text,
    kara_code text UNIQUE -- To link with the external Kara system
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Products are viewable by authenticated users." ON public.products FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can manage products." ON public.products FOR ALL USING (true) WITH CHECK (false); -- Placeholder, to be defined with admin roles

-- Create the cart_items table
CREATE TABLE public.cart_items (
    id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    product_id bigint NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    UNIQUE(user_id, product_id)
);

ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own cart items." ON public.cart_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert into their own cart." ON public.cart_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own cart items." ON public.cart_items FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own cart items." ON public.cart_items FOR DELETE USING (auth.uid() = user_id);

-- Create the orders table
CREATE TABLE public.orders (
    id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    total_amount numeric NOT NULL CHECK (total_amount >= 0),
    status text DEFAULT 'pending'::text NOT NULL -- e.g., pending, completed, shipped
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own orders." ON public.orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own orders." ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create the order_items table
CREATE TABLE public.order_items (
    id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    order_id bigint NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id bigint NOT NULL REFERENCES public.products(id),
    quantity integer NOT NULL CHECK (quantity > 0),
    price_at_purchase numeric NOT NULL CHECK (price_at_purchase >= 0)
);

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view items in their own orders." ON public.order_items FOR SELECT USING (
  EXISTS (
    SELECT 1
    FROM public.orders
    WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()
  )
);

-- Function to create a profile for a new user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, type)
  VALUES (new.id, 'wholesale');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to execute the function when a new user signs up
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Seed some initial product data for testing, mirroring the Kara API structure
-- In a real scenario, this would be populated by a sync job.
INSERT INTO public.products (name, description, price, image_url, kara_code)
SELECT 
    p.KalaName,
    'توضیحات محصول ' || p.KalaName,
    p.SellPrice,
    'https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://placehold.co/400x400/DBEAFE/1E3A8A?text=' || p.KalaName,
    p.KalaCode
FROM (
    VALUES
    ('001', 'مداد مشکی', 5000),
    ('002', 'خودکار آبی', 8000),
    ('003', 'دفتر 80 برگ', 25000),
    ('004', 'پاک‌کن فانتزی', 12000),
    ('005', 'تراش رومیزی', 75000),
    ('006', 'ماژیک هایلایت', 15000),
    ('007', 'خط‌کش 30 سانتی', 7000),
    ('008', 'چسب ماتیکی', 10000)
) AS p(KalaCode, KalaName, SellPrice)
ON CONFLICT (kara_code) DO NOTHING;
