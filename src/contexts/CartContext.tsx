import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { CartItemWithProduct, Product } from '../types';
import * as cartService from '../services/cartService';

interface CartContextType {
  cartItems: CartItemWithProduct[];
  totalItems: number;
  totalPrice: number;
  isLoading: boolean;
  isUpdating: boolean;
  addItem: (product: Product) => Promise<void>;
  updateItemQuantity: (cartItemId: string, newQuantity: number) => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<CartItemWithProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setCartItems([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const items = await cartService.getCartItems();
      setCartItems(items);
    } catch (error) {
      console.error("Failed to fetch cart", error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addItem = async (product: Product) => {
    setIsUpdating(true);
    await cartService.addItemToCart(product);
    await fetchCart(); // Refetch to get the updated cart state
    setIsUpdating(false);
  };

  const updateItemQuantity = async (cartItemId: string, newQuantity: number) => {
    setIsUpdating(true);
    await cartService.updateCartItemQuantity(cartItemId, newQuantity);
    await fetchCart();
    setIsUpdating(false);
  };

  const removeItem = async (cartItemId: string) => {
    setIsUpdating(true);
    await cartService.removeItemFromCart(cartItemId);
    await fetchCart();
    setIsUpdating(false);
  };
  
  const clearCart = () => {
    setCartItems([]);
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const value = {
    cartItems,
    totalItems,
    totalPrice,
    isLoading,
    isUpdating,
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
