import { Twitter, Instagram, Facebook } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-right">
          <div>
            <h3 className="text-xl font-bold text-white mb-4">پلتا</h3>
            <p className="text-gray-400">فروشگاه جامع شما برای تامین عمده لوازم التحریر.</p>
            <div className="flex space-x-4 space-x-reverse mt-4 justify-end">
              <a href="#" className="text-gray-400 hover:text-white"><Twitter /></a>
              <a href="#" className="text-gray-400 hover:text-white"><Instagram /></a>
              <a href="#" className="text-gray-400 hover:text-white"><Facebook /></a>
            </div>
          </div>
          <div>
            <h4 className="font-semibold tracking-wider uppercase text-gray-300 mb-4">فروشگاه</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-400 hover:text-white">خودکار و مداد</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">دفترها</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">ملزومات اداری</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">لوازم هنری</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold tracking-wider uppercase text-gray-300 mb-4">درباره ما</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-400 hover:text-white">داستان ما</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">فرصت‌های شغلی</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">رسانه</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold tracking-wider uppercase text-gray-300 mb-4">خبرنامه</h4>
            <p className="text-gray-400 mb-4">برای دریافت آخرین به‌روزرسانی‌ها در خبرنامه ما ثبت‌نام کنید.</p>
            <div className="flex">
              <input type="email" placeholder="ایمیل شما" className="w-full px-4 py-2 text-gray-800 bg-gray-200 rounded-r-md focus:outline-none focus:ring-2 focus:ring-primary" />
              <button className="bg-primary hover:bg-primary-600 text-white px-4 py-2 rounded-l-md">عضویت</button>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-700 pt-8 text-center text-gray-500">
          <p>&copy; 2025 پلتا. تمام حقوق محفوظ است.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
