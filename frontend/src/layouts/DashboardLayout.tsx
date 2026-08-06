import { Outlet, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
<<<<<<< HEAD
import { LogOut, LayoutDashboard, Users, QrCode, Settings, MapPin, Tag, FileText } from 'lucide-react';
import { useState } from 'react';
=======
import { LogOut, LayoutDashboard, Users, Settings, MapPin, Tag, FileText, ShieldCheck } from 'lucide-react';
import { useState, useEffect } from 'react';
import logo from '../assets/logo.png';
import api from '../api/api';
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49

export default function DashboardLayout() {
    const { isAuthenticated, user, logout } = useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) return;
        const sendPing = async () => {
            try {
                await api.post('/auth/ping', { clientType: 'WEB' });
            } catch (e) {
                // ignore network ping errors
            }
        };
        sendPing();
        const interval = setInterval(sendPing, 8000); // Live heartbeat ping every 8s
        return () => clearInterval(interval);
    }, [isAuthenticated]);

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const handleLogoutClick = () => {
        setShowLogoutModal(true);
    };

    const confirmLogout = () => {
        setShowLogoutModal(false);
        logout();
        navigate('/login');
    };

    const isSuperAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN';

    const navItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
        { name: 'Participants', icon: Users, path: '/participants' },
        ...(isSuperAdmin ? [
            { name: 'Zones', icon: MapPin, path: '/zones' },
            { name: 'Reports', icon: FileText, path: '/reports' },
            { name: 'Categories', icon: Tag, path: '/categories' },
            { name: 'System Access', icon: ShieldCheck, path: '/users' },
            { name: 'System Settings', icon: Settings, path: '/settings' }
        ] : []),
    ];

    return (
        <div className="flex h-screen bg-slate-100 overflow-hidden text-slate-900 font-sans">
            {/* Mobile sidebar backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white/80 backdrop-blur-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:flex lg:flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} shadow-xl border-r border-slate-200/50`}>
                <div className="flex flex-col h-full text-slate-900">
                    <div className="h-16 flex items-center px-4 border-b border-slate-200/50 bg-white/50">
                        <img src={logo} alt="Logo" className="h-10 mr-3" />
                    </div>

                    <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
                        {navItems.map((item) => {
                            const isActive = location.pathname.startsWith(item.path);
                            return (
                                <button
                                    key={item.name}
                                    className={`w-full flex items-center px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-all ${isActive
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                        }`}
                                    onClick={() => {
                                        navigate(item.path);
                                        setSidebarOpen(false);
                                    }}
                                >
                                    <item.icon className="mr-3 h-5 w-5" />
                                    {item.name}
                                </button>
                            );
                        })}
                    </nav>

                    <div className="p-3 border-t border-slate-200/50 bg-white/50 space-y-3">
                        <div className="flex items-center px-3 py-2 rounded-lg bg-slate-100/70 border border-slate-200/60">
                            <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs mr-2 shadow-sm">
                                {user?.username?.[0]?.toUpperCase() || 'U'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-slate-900 truncate">{user?.username}</p>
                                <p className="text-[10px] text-slate-500 truncate capitalize">{user?.role}</p>
                            </div>
                        </div>
                        <button
                            className="w-full flex items-center px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                            onClick={handleLogoutClick}
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            Logout
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Container */}
            <div className="flex-1 flex flex-col h-full min-w-0 bg-slate-100">
                {/* Main Content Area (Outlet) */}
                <main className="flex-1 overflow-y-auto p-4 sm:px-6 lg:px-8 pb-4 sm:pb-6 lg:pb-8 pt-4 sm:pt-4 lg:pt-4">
                    <div className="mx-auto max-w-7xl">
                        <Outlet />
                    </div>
                </main>
            </div>

            {/* Confirmation Modal for Web Logout */}
            {showLogoutModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-slate-100 transform transition-all">
                        <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4 text-red-600">
                            <LogOut className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-center text-slate-900 mb-2">
                            Confirm Logout
                        </h3>
                        <p className="text-sm text-center text-slate-500 mb-6">
                            Are you sure you want to log out of your session?
                        </p>
                        <div className="flex gap-3">
                            <button
                                type="button"
                                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 transition-colors"
                                onClick={() => setShowLogoutModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 shadow-md shadow-red-600/20 transition-colors"
                                onClick={confirmLogout}
                            >
                                Yes, Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
