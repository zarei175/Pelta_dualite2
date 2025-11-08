import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { createOrder, ShippingAddress } from '../services/orderService';
import { formatCurrency } from '../utils/formatCurrency';
import CheckoutForm from '../components/checkout/CheckoutForm';
import { Loader2 } from 'lucide-react';

const CheckoutPage = () => {
  const { cartItems, totalPrice, clearCart, isLoading: isCartLoading } = useCart();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Redirect if user is not logged in or cart is empty after loading
    if (!isCartLoading && (!user || cartItems.length === 0)) {
      navigate('/');
    }
  }, [user, cartItems, isCartLoading, navigate]);

  const handleOrderSubmit = async (address: ShippingAddress) => {
    setIsSubmitting(true);
    try {
      const { order_id } = await createOrder(address);
      addToast('سفارش شما با موفقیت ثبت شد!', 'success');
      clearCart();
      navigate(`/order-success/${order_id}`);
    } catch (error) {
      console.error('Failed to create order:', error);
      addToast('خطا در ثبت سفارش. لطفاً دوباره امتحان کنید.', 'error');
      setIsSubmitting(false);
    }
  };

  if (isCartLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-8 text-center">تسویه حساب</h1>
          <div className="lg:grid lg:grid-cols-2 lg:gap-x-12">
            <div className="bg-white p-8 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold text-gray-900">اطلاعات ارسال</h2>
              <CheckoutForm onSubmit={handleOrderSubmit} isSubmitting={isSubmitting} />
            </div>
            <div className="mt-10 lg:mt-0">
              <h2 className="text-xl font-semibold text-gray-900">خلاصه سفارش</h2>
              <div className="mt-4 bg-white rounded-lg shadow-md p-6">
                <ul className="divide-y divide-gray-200">
                  {cartItems.map((item) => (
                    <li key={item.id} className="py-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{item.product.name}</p>
                        <p className="text-sm text-gray-500">تعداد: {item.quantity}</p>
                      </div>
                      <p className="font-medium text-gray-900">{formatCurrency(item.product.price * item.quantity)}</p>
                    </li>
                  ))}
                </ul>
                <dl className="mt-6 space-y-4 border-t border-gray-200 pt-4">
                  <div className="flex items-center justify-between text-base font-medium text-gray-900">
                    <dt>مجموع کل</dt>
                    <dd>{formatCurrency(totalPrice)}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
