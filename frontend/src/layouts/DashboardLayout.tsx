import { Outlet, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LogOut, LayoutDashboard, Users, Settings, MapPin, Tag, FileText, ShieldCheck, Radio } from 'lucide-react';
import { useState } from 'react';
import logo from '../assets/logo.png'

export default function DashboardLayout() {
    const { isAuthenticated, user, logout } = useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isSuperAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN';

    const navItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
        { name: 'Participants', icon: Users, path: '/participants' },
        { name: 'Live Scanners', icon: Radio, path: '/scanner' },
        ...(isSuperAdmin ? [
            { name: 'Zones', icon: MapPin, path: '/zones' },
            { name: 'Reports', icon: FileText, path: '/reports' },
            { name: 'Categories', icon: Tag, path: '/categories' },
            { name: 'System Users', icon: ShieldCheck, path: '/users' },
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
                                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                        }`}
                                    onClick={() => {
                                        navigate(item.path);
                                        setSidebarOpen(false);
                                    }}
                                >
                                    <item.icon className={`mr-3 h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                                    {item.name}
                                </button>
                            );
                        })}
                    </nav>

                    <div className="p-4 border-t border-slate-200 bg-slate-50/50">
                        <div className="flex items-center gap-3 px-2 mb-3">
                            <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-xs shadow-sm">
                                {user?.username?.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-slate-900 truncate">{user?.username}</p>
                                <p className="text-[10px] text-slate-500 truncate capitalize">{user?.role}</p>
                            </div>
                        </div>
                        <button
                            className="w-full flex items-center px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                            onClick={handleLogout}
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
        </div>
    );
}


