import OrderHistory from '../components/profile/OrderHistory';
import { useAuth } from '../contexts/AuthContext';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const ProfilePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) {
    return null; // or a loading spinner
  }

  return (
    <div className="bg-gray-50 py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h1 className="text-2xl font-bold text-gray-900">پروفایل کاربری</h1>
            <p className="mt-2 text-gray-600">ایمیل: <span className="font-medium">{user.email}</span></p>
          </div>
          
          <h2 className="text-xl font-bold text-gray-800 mb-4">تاریخچه سفارشات</h2>
          <OrderHistory />
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
