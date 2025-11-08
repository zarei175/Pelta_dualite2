import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { Loader2, ShoppingBag, Trash2, Plus, Minus } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import Button from '../components/ui/Button';

const CartPage = () => {
  const { cartItems, isLoading, isUpdating, totalPrice, updateItemQuantity, removeItem } = useCart();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-20 container mx-auto">
        <ShoppingBag className="w-24 h-24 mx-auto text-gray-300" />
        <h2 className="mt-6 text-2xl font-bold text-gray-800">سبد خرید شما خالی است</h2>
        <p className="mt-2 text-gray-500">به نظر می‌رسد هنوز محصولی به سبد خرید خود اضافه نکرده‌اید.</p>
        <Link to="/products">
          <Button className="mt-8">شروع خرید</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8 text-center">سبد خرید شما</h1>
        <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
          <section aria-labelledby="cart-heading" className="lg:col-span-8">
            <ul role="list" className="divide-y divide-gray-200 border-t border-b border-gray-200">
              {cartItems.map((item) => (
                <li key={item.id} className="flex py-6 px-4 bg-white">
                  <div className="flex-shrink-0">
                    <img
                      src={item.product.image_url}
                      alt={item.product.name}
                      className="w-24 h-24 rounded-md object-cover object-center sm:w-32 sm:h-32"
                    />
                  </div>

                  <div className="mr-4 flex-1 flex flex-col justify-between sm:mr-6">
                    <div>
                      <div className="flex justify-between">
                        <h3 className="text-lg font-medium text-gray-900">
                          {item.product.name}
                        </h3>
                        <p className="mr-4 text-lg font-medium text-gray-900">{formatCurrency(item.product.price)}</p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center border border-gray-300 rounded-md">
                        <button
                          onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                          disabled={isUpdating}
                          className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                        >
                          <Plus className="h-5 w-5" />
                        </button>
                        <span className="px-4 text-lg font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                          disabled={isUpdating}
                          className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                        >
                          <Minus className="h-5 w-5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        disabled={isUpdating}
                        className="text-red-500 hover:text-red-700 disabled:opacity-50 flex items-center"
                      >
                        <Trash2 className="h-5 w-5 ml-1" />
                        <span>حذف</span>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Order summary */}
          <section
            aria-labelledby="summary-heading"
            className="mt-8 rounded-lg bg-white shadow-lg lg:col-span-4 lg:mt-0 p-6"
          >
            <h2 id="summary-heading" className="text-xl font-bold text-gray-900">
              خلاصه سفارش
            </h2>

            <dl className="mt-6 space-y-4">
              <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                <dt className="text-base font-medium text-gray-900">مجموع کل</dt>
                <dd className="text-base font-medium text-gray-900">{formatCurrency(totalPrice)}</dd>
              </div>
            </dl>

            <div className="mt-6">
              <Link to="/checkout" className={isUpdating ? 'pointer-events-none' : ''}>
                <Button className="w-full" disabled={isUpdating}>
                  {isUpdating ? <Loader2 className="animate-spin" /> : 'ادامه جهت تسویه حساب'}
                </Button>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
