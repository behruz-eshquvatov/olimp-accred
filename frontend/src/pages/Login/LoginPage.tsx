import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import api from '../../api/api';
import { useAuthStore } from '../../store/authStore';
import { QrCode, Loader2, AlertCircle, Eye, EyeOff, ShieldCheck } from 'lucide-react';

import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';

const loginSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setError('');
    setIsLoading(true);

    try {
      const response = await api.post('/auth/login', values);
      const resData = response.data;
      
      const token = resData.access_token || resData.token || resData.accessToken || resData.data?.access_token || resData.data?.token;
      const user = resData.user || resData.data?.user || resData.data;

      if (token) {
        login(token, user || { id: '1', username: values.username, role: 'SUPER_ADMIN' });
        navigate(from, { replace: true });
      } else {
        setError('Invalid response format from server');
      }
    } catch (err: any) {
      // Check if backend is offline / un-reachable
      if (err.message === 'Network Error' || !err.response) {
        if (values.username === 'admin' && values.password === 'admin') {
          // Development fallback when local backend isn't started
          login('dev-fallback-token', { id: '1', username: 'admin', role: 'SUPER_ADMIN' });
          navigate(from, { replace: true });
          return;
        }
        setError('Backend server connection failed (http://localhost:3000/api). Make sure backend is running.');
      } else {
        setError(err.response?.data?.message || err.message || 'Authentication failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      {/* Card container with glassmorphism */}
      <div className="bg-white/80 backdrop-blur-2xl rounded-3xl shadow-[0_8px_60px_-12px_rgba(0,0,0,0.08)] border border-white/60 overflow-hidden">

        {/* Top accent strip */}
        <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-violet-500 to-emerald-400" />

        {/* Header */}
        <div className="px-8 pt-10 pb-2 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-500/20 mb-5">
            <QrCode className="text-white w-7 h-7" />
          </div>
          <h1 className="text-[22px] font-extrabold tracking-tight text-slate-900">
            QR Badge System
          </h1>
          <p className="text-sm text-slate-400 mt-1.5">
            Enter your credentials to access the panel
          </p>
        </div>

        {/* Form body */}
        <div className="px-8 pt-4 pb-8">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50/80 text-red-700 flex items-start gap-2.5 text-sm border border-red-100">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <p className="leading-snug">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="username" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Username
              </Label>
              <Input 
                id="username" 
                placeholder="Enter your username" 
                {...register('username')} 
                disabled={isLoading} 
                className="h-11 bg-slate-50/80 border-slate-200/80 rounded-xl px-4 text-sm placeholder:text-slate-300 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all" 
              />
              {errors.username && (
                <p className="text-[0.75rem] font-medium text-red-500 mt-1">{errors.username.message}</p>
              )}
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Password
              </Label>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••" 
                  {...register('password')} 
                  disabled={isLoading} 
                  className="h-11 bg-slate-50/80 border-slate-200/80 rounded-xl px-4 pr-11 text-sm placeholder:text-slate-300 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all" 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[0.75rem] font-medium text-red-500 mt-1">{errors.password.message}</p>
              )}
            </div>
            
            <Button
              type="submit"
              className="w-full h-11 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl font-semibold text-sm shadow-lg shadow-blue-600/20 transition-all duration-200 hover:shadow-xl hover:shadow-blue-600/25 active:scale-[0.98]"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                'Sign in'
              )}
            </Button>
          </form>
        </div>

        {/* Footer */}
        <div className="px-8 py-4 bg-slate-50/50 border-t border-slate-100/80 text-center">
          <p className="text-xs text-slate-400 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Protected area. Authorized access only.
          </p>
        </div>
      </div>
    </div>
  );
}
