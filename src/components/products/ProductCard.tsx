import { ShoppingCart, Loader2 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useCart } from '../../contexts/CartContext';
import { Product } from '../../types';
import { useState } from 'react';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const { addItem, isUpdating } = useCart();
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCart = async () => {
    if (!user) {
      addToast('لطفا برای افزودن محصول به سبد خرید، ابتدا وارد شوید.', 'error');
      return;
    }

    setIsAdding(true);
    try {
      await addItem(product);
      addToast(`${product.name} به سبد خرید اضافه شد.`);
    } catch (error) {
      console.error('Failed to add to cart:', error);
      addToast('خطا در افزودن محصول به سبد خرید.', 'error');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden group transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <div className="relative">
        <img 
          src={product.image_url}
          alt={product.name} 
          className="w-full h-48 object-cover" 
        />
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300"></div>
        <button
          onClick={handleAddToCart}
          disabled={isAdding || isUpdating}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-white rounded-full p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isAdding ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShoppingCart className="h-5 w-5" />}
        </button>
      </div>
      <div className="p-4 text-right">
        <h3 className="font-semibold text-gray-800 truncate" title={product.name}>{product.name}</h3>
        <p className="text-primary font-bold mt-1">{formatCurrency(product.price)}</p>
      </div>
    </div>
  );
};

export default ProductCard;
