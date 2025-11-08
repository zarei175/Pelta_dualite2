/*
          # [Operation Name]
          Create Cart Management Functions

          [Description of what this operation does]
          This migration creates three RPC (Remote Procedure Call) functions to intelligently manage the shopping cart.
          It changes the logic from simply inserting new rows to upserting quantities, which is the correct behavior for a shopping cart.
          It also creates functions for updating and removing items. This also resolves the 'search_path' security warning.

          ## Query Description: [This operation introduces new database functions to handle cart logic on the server-side.
          It does not alter existing data but provides safer and more efficient ways to interact with the `cart_items` table.
          No data loss is expected.]
          
          ## Metadata:
          - Schema-Category: ["Structural"]
          - Impact-Level: ["Low"]
          - Requires-Backup: [false]
          - Reversible: [true]
          
          ## Structure Details:
          - Creates function: `add_item_to_cart(product_id_param uuid)`
          - Creates function: `update_cart_item_quantity(cart_item_id_param uuid, new_quantity int)`
          - Creates function: `remove_item_from_cart(cart_item_id_param uuid)`
          
          ## Security Implications:
          - RLS Status: [Enabled]
          - Policy Changes: [No]
          - Auth Requirements: [These functions rely on the user being authenticated via `auth.uid()`.]
          
          ## Performance Impact:
          - Indexes: [No change]
          - Triggers: [No change]
          - Estimated Impact: [Positive. Reduces complexity on the client-side and performs cart logic more efficiently on the database server.]
          */

-- Function to add an item or increment its quantity
create or replace function public.add_item_to_cart(product_id_param uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  cart_item_id uuid;
  current_user_id uuid := auth.uid();
begin
  -- Check if the user already has this product in their cart
  select id into cart_item_id
  from public.cart_items
  where user_id = current_user_id and product_id = product_id_param;

  if cart_item_id is not null then
    -- If it exists, increment the quantity
    update public.cart_items
    set quantity = quantity + 1
    where id = cart_item_id;
  else
    -- If it does not exist, insert a new row
    insert into public.cart_items (user_id, product_id, quantity)
    values (current_user_id, product_id_param, 1);
  end if;
end;
$$;

-- Function to update the quantity of a cart item
create or replace function public.update_cart_item_quantity(cart_item_id_param uuid, new_quantity int)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
begin
  if new_quantity > 0 then
    -- Update the quantity if it's greater than 0
    update public.cart_items
    set quantity = new_quantity
    where id = cart_item_id_param and user_id = current_user_id;
  else
    -- If the new quantity is 0 or less, remove the item
    delete from public.cart_items
    where id = cart_item_id_param and user_id = current_user_id;
  end if;
end;
$$;

-- Function to remove an item from the cart completely
create or replace function public.remove_item_from_cart(cart_item_id_param uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
begin
  delete from public.cart_items
  where id = cart_item_id_param and user_id = current_user_id;
end;
$$;
