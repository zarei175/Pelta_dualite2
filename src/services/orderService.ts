import { supabase } from '../lib/supabaseClient';
import { Order } from '../types';

export interface ShippingAddress {
  full_name: string;
  address_line_1: string;
  city: string;
  postal_code: string;
  phone: string;
}

/**
 * Creates a new order from the user's cart using an RPC function.
 * @param shippingAddress The user's shipping address.
 * @returns The ID of the newly created order.
 */
export const createOrder = async (shippingAddress: ShippingAddress): Promise<{ order_id: string }> => {
  const { data, error } = await supabase.rpc('create_order_from_cart', {
    p_shipping_address: shippingAddress,
  });

  if (error) {
    console.error('Error creating order:', error);
    throw new Error('Could not create order.');
  }

  return data;
};

/**
 * Fetches the order history for the currently authenticated user.
 * @returns A list of the user's past orders.
 */
export const getOrderHistory = async (): Promise<Order[]> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching order history:', error);
    throw new Error('Could not fetch order history.');
  }

  return data;
};
