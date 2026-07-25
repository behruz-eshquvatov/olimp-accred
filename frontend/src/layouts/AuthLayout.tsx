import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function AuthLayout() {
 const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

 if (isAuthenticated) {
 return <Navigate to="/dashboard" replace />;
 }

 return (
 <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
 {/* Decorative background element */}
 <div className="absolute inset-0 bg-grid-slate-100 ] bg-[bottom_1px_center] z-0" />
 <div className="z-10 w-full max-w-md">
 <Outlet />
 </div>
 </div>
 );
}
