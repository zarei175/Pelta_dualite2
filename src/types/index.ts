// From Kara API
export interface KaraProduct {
  KalaCode: string;
  KalaName: string;
  SellPrice: number;
}

// From our Supabase 'products' table
export interface Product {
  id: string; // uuid
  created_at?: string;
  name: string;
  price: number;
  image_url: string;
  kara_product_code: string;
}

// From our Supabase 'cart_items' table
export interface CartItem {
  id: string; // uuid
  user_id: string;
  product_id: string;
  quantity: number;
  created_at: string;
}

// A combined type for displaying cart items with product details
export interface CartItemWithProduct {
  id: string; // cart_item id
  quantity: number;
  product: Product;
}

// From our Supabase 'orders' table
export interface Order {
  id: string; // uuid
  user_id: string;
  created_at: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total_amount: number;
  shipping_address: {
    full_name: string;
    address_line_1: string;
    city: string;
    postal_code: string;
    phone: string;
  };
}

// From our Supabase 'order_items' table
export interface OrderItem {
  id: string; // uuid
  order_id: string;
  product_id: string;
  quantity: number;
  price_at_purchase: number;
  products: Product; // Assuming a join
}
