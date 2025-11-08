import { useNavigate } from 'react-router-dom';
import AuthForm from '../components/auth/AuthForm';
import { supabase } from '../lib/supabaseClient';
import { useToast } from '../contexts/ToastContext';

const SignupPage = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleSignup = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        // This will redirect the user to the homepage after they confirm their email
        emailRedirectTo: window.location.origin
      }
    });

    if (error) throw error;
    
    // The trigger will create the profile, so we just need to inform the user.
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      addToast('این ایمیل قبلا ثبت شده است. لطفا وارد شوید.', 'error');
    } else {
      addToast('ثبت نام موفق بود! لطفا ایمیل خود را برای تایید حساب کاربری بررسی کنید.');
      navigate('/login');
    }
  };

  return <AuthForm type="signup" onSubmit={handleSignup} />;
};

export default SignupPage;
