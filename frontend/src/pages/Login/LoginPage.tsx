import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import api from '../../api/api';
import { useAuthStore } from '../../store/authStore';
import { QrCode, Loader2, AlertCircle } from 'lucide-react';

import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import {
 Card,
 CardContent,
 CardDescription,
 CardFooter,
 CardHeader,
 CardTitle,
} from '../../components/ui/card';

const loginSchema = z.object({
 username: z.string().min(3, 'Username must be at least 3 characters'),
 password: z.string().min(4, 'Password must be at least 4 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
 const [error, setError] = useState('');
 const [isLoading, setIsLoading] = useState(false);
 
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
 <Card className="shadow-xl border-0 bg-white/70 backdrop-blur-xl">
 <CardHeader className="space-y-3 text-center pb-6">
 <div className="mx-auto bg-blue-600 w-12 h-12 rounded-xl flex items-center justify-center shadow-inner">
 <QrCode className="text-white w-6 h-6" />
 </div>
 <div className="space-y-1">
 <CardTitle className="text-2xl font-bold tracking-tight">QR Badge System</CardTitle>
 <CardDescription className="text-slate-500">
 Enter your credentials to access the panel
 </CardDescription>
 </div>
 </CardHeader>

 <CardContent>
 {error && (
 <div className="mb-4 p-3 rounded-md bg-red-50 text-red-900 flex items-center gap-2 text-sm border border-red-200 ">
 <AlertCircle className="h-4 w-4" />
 <p>{error}</p>
 </div>
 )}

 <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
 <div className="space-y-2">
 <Label htmlFor="username">Username</Label>
 <Input 
 id="username" 
 placeholder="admin" 
 {...register('username')} 
 disabled={isLoading} 
 className="bg-white " 
 />
 {errors.username && (
 <p className="text-[0.8rem] font-medium text-red-500">{errors.username.message}</p>
 )}
 </div>
 
 <div className="space-y-2">
 <Label htmlFor="password">Password</Label>
 <Input 
 id="password" 
 type="password" 
 placeholder="••••••••" 
 {...register('password')} 
 disabled={isLoading} 
 className="bg-white " 
 />
 {errors.password && (
 <p className="text-[0.8rem] font-medium text-red-500">{errors.password.message}</p>
 )}
 </div>
 
 <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white mt-2" disabled={isLoading}>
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
 </CardContent>
 <CardFooter className="justify-center text-sm text-slate-500">
 <p>Protected area. Authorized access only.</p>
 </CardFooter>
 </Card>
 );
}
