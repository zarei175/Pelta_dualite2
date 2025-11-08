import { useEffect, useState } from 'react';
import ProductCard from '../products/ProductCard';
import { supabase } from '../../lib/supabaseClient';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Product } from '../../types';

const FeaturedProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch directly from the 'products' table for better performance
        const { data, error: dbError } = await supabase
          .from('products')
          .select('*')
          .limit(20); // Limit to 20 products for the homepage

        if (dbError) throw dbError;
        
        setProducts(data || []);

      } catch (err: any) {
        console.error("Error fetching products:", err);
        setError('خطا در بارگیری محصولات. لطفاً بعداً دوباره امتحان کنید.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="mr-4 text-lg">در حال بارگیری محصولات...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-red-600 bg-red-50 rounded-lg">
          <AlertCircle className="w-12 h-12 mb-4" />
          <p className="text-lg font-semibold">{error}</p>
        </div>
      );
    }

    if (products.length === 0) {
        return (
            <div className="text-center py-20 text-gray-500">
                <p>محصولی برای نمایش یافت نشد.</p>
                <p className="text-sm mt-2">ممکن است لازم باشد محصولات را از طریق تابع همگام‌سازی در Supabase وارد کنید.</p>
            </div>
        )
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="bg-gray-50 py-16 sm:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">محصولات ما</h2>
        {renderContent()}
      </div>
    </div>
  );
};

export default FeaturedProducts;
