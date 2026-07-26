import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function AuthLayout() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-950 p-4">

      {/* Gradient ellipses — soft, light, ambient blobs */}
      <div
        className="absolute -top-32 -left-40 w-[600px] h-[600px] rounded-full opacity-30 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #a78bfa 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-1/4 -right-32 w-[500px] h-[500px] rounded-full opacity-25 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #38bdf8 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-48 left-1/3 w-[700px] h-[500px] rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #34d399 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-[60%] right-1/4 w-[350px] h-[350px] rounded-full opacity-15 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #f472b6 0%, transparent 70%)' }}
      />

      {/* Subtle grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.035] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, #94a3b8 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Form container */}
      <div className="z-10 w-full max-w-[420px]">
        <Outlet />
      </div>

      {/* Bottom branding */}
      <div className="absolute bottom-6 text-center z-10">
        <p className="text-[11px] text-slate-400 font-medium tracking-wide">
          © 2026 President Olimp · QR Badge System
        </p>
      </div>
    </div>
  );
}
