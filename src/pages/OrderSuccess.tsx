import { CheckCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Button from '../components/ui/Button';

const OrderSuccessPage = () => {
  const { orderId } = useParams();

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center py-20">
      <CheckCircle className="w-24 h-24 mx-auto text-green-500" />
      <h1 className="mt-6 text-3xl font-extrabold text-gray-900">سفارش شما با موفقیت ثبت شد!</h1>
      <p className="mt-4 text-lg text-gray-600">از خرید شما سپاسگزاریم.</p>
      {orderId && (
        <p className="mt-2 text-gray-500">
          شماره سفارش شما: <span className="font-mono text-gray-800">{orderId}</span>
        </p>
      )}
      <div className="mt-10 flex justify-center gap-x-4">
        <Link to="/">
          <Button variant="secondary">بازگشت به صفحه اصلی</Button>
        </Link>
        <Link to="/profile">
          <Button>مشاهده تاریخچه سفارشات</Button>
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
