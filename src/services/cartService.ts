import { supabase } from '../lib/supabaseClient';
import { CartItemWithProduct, Product } from '../types';

/**
 * Fetches all items in a user's cart, joined with product details.
 */
export const getCartItems = async (): Promise<CartItemWithProduct[]> => {
  const { data, error } = await supabase
    .from('cart_items')
    .select(`
      id,
      quantity,
      products (
        id,
        name,
        price,
        image_url,
        kara_product_code
      )
    `);

  if (error) {
    console.error('Error fetching cart items:', error);
    throw new Error('Could not fetch cart items.');
  }

  // The data needs to be reshaped to match CartItemWithProduct
  return data.map((item: any) => ({
    id: item.id,
    quantity: item.quantity,
    product: item.products,
  }));
};

/**
 * Adds an item to the cart or increments its quantity using an RPC function.
 */
export const addItemToCart = async (product: Product): Promise<void> => {
  // Correcting the parameter name to match the database function signature
  const { error } = await supabase.rpc('add_item_to_cart', {
    product_id_param: product.id,
  });

  if (error) {
    console.error('Error adding item to cart:', error);
    throw new Error('Could not add item to cart.');
  }
};

/**
 * Updates the quantity of an item in the cart using an RPC function.
 */
export const updateCartItemQuantity = async (cartItemId: string, newQuantity: number): Promise<void> => {
  if (newQuantity <= 0) {
    await removeItemFromCart(cartItemId);
    return;
  }

  const { error } = await supabase.rpc('update_cart_item_quantity', {
    p_cart_item_id: cartItemId,
    p_new_quantity: newQuantity,
  });

  if (error) {
    console.error('Error updating cart item quantity:', error);
    throw new Error('Could not update cart item quantity.');
  }
};

/**
 * Removes an item from the cart using an RPC function.
 */
export const removeItemFromCart = async (cartItemId: string): Promise<void> => {
  const { error } = await supabase.rpc('remove_item_from_cart', {
    p_cart_item_id: cartItemId,
  });

  if (error) {
    console.error('Error removing item from cart:', error);
    throw new Error('Could not remove item from cart.');
  }
};
