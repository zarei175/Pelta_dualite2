import { useNavigate } from 'react-router-dom';
import AuthForm from '../components/auth/AuthForm';
import { supabase } from '../lib/supabaseClient';

const LoginPage = () => {
  const navigate = useNavigate();

  const handleLogin = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    navigate('/');
  };

  return <AuthForm type="login" onSubmit={handleLogin} />;
};

export default LoginPage;
