import { Search } from 'lucide-react';

const Hero = () => {
  return (
    <div className="relative bg-gray-800">
      <div className="absolute inset-0">
        <img
          className="w-full h-full object-cover"
          src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=2070&auto=format&fit=crop"
          alt="Modern stationery layout"
        />
        <div className="absolute inset-0 bg-gray-900 opacity-60"></div>
      </div>
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-32 sm:py-48 text-center">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight">
          لوازم التحریر با کیفیت، <span className="text-primary-400">به قیمت عمده</span>
        </h1>
        <p className="mt-6 max-w-3xl mx-auto text-lg sm:text-xl text-gray-300">
          بهترین‌ها را برای کسب و کار خود پیدا کنید. در مجموعه گسترده ما برای هر نیازی، محصولی وجود دارد.
        </p>
        <div className="mt-10 max-w-xl mx-auto">
          <form className="relative">
            <div className="relative flex items-center text-gray-400 focus-within:text-gray-600">
              <Search className="w-5 h-5 absolute ml-4 pointer-events-none" />
              <input
                type="search"
                name="search"
                placeholder="دنبال چه محصولی می‌گردید؟"
                className="w-full py-4 pr-12 pl-4 text-lg text-gray-900 placeholder-gray-500 bg-white rounded-full shadow-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Hero;
