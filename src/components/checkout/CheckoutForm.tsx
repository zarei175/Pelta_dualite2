import { useState, FormEvent } from 'react';
import Button from '../ui/Button';
import { Loader2 } from 'lucide-react';
import { ShippingAddress } from '../../services/orderService';

interface CheckoutFormProps {
  onSubmit: (address: ShippingAddress) => Promise<void>;
  isSubmitting: boolean;
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({ onSubmit, isSubmitting }) => {
  const [address, setAddress] = useState<ShippingAddress>({
    full_name: '',
    address_line_1: '',
    city: '',
    postal_code: '',
    phone: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(address);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="full_name" className="block text-sm font-medium text-gray-700">نام و نام خانوادگی</label>
        <input type="text" name="full_name" id="full_name" required value={address.full_name} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
      </div>
      <div>
        <label htmlFor="address_line_1" className="block text-sm font-medium text-gray-700">آدرس</label>
        <input type="text" name="address_line_1" id="address_line_1" required value={address.address_line_1} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
      </div>
      <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
        <div>
          <label htmlFor="city" className="block text-sm font-medium text-gray-700">شهر</label>
          <input type="text" name="city" id="city" required value={address.city} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
        </div>
        <div>
          <label htmlFor="postal_code" className="block text-sm font-medium text-gray-700">کد پستی</label>
          <input type="text" name="postal_code" id="postal_code" required value={address.postal_code} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
        </div>
      </div>
      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700">شماره تماس</label>
        <input type="tel" name="phone" id="phone" required value={address.phone} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
      </div>
      <div className="pt-6">
        <Button type="submit" className="w-full flex justify-center" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" /> : 'پرداخت و ثبت نهایی سفارش'}
        </Button>
      </div>
    </form>
  );
};

export default CheckoutForm;
