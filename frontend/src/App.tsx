import { Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import LoginPage from './pages/Login/LoginPage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import ParticipantsPage from './pages/Participants/ParticipantsPage';
import ScannerWebPage from './pages/Scanner/ScannerWebPage';
import ZonesPage from './pages/Zones/ZonesPage';
import CategoriesPage from './pages/Categories/CategoriesPage';
import UsersPage from './pages/Users/UsersPage';
import SettingsPage from './pages/Settings/SettingsPage';
import ReportsPage from './pages/Reports/ReportsPage';

function App() {
 return (
 <Routes>
 <Route path="/" element={<Navigate to="/dashboard" replace />} />
 
 {/* Public/Auth Routes */}
 <Route element={<AuthLayout />}>
 <Route path="/login" element={<LoginPage />} />
 </Route>

 {/* Protected Routes */}
 <Route element={<DashboardLayout />}>
 <Route path="/dashboard" element={<DashboardPage />} />
 <Route path="/participants" element={<ParticipantsPage />} />
 <Route path="/scanner" element={<ScannerWebPage />} />
 <Route path="/zones" element={<ZonesPage />} />
 <Route path="/categories" element={<CategoriesPage />} />
 <Route path="/users" element={<UsersPage />} />
 <Route path="/settings" element={<SettingsPage />} />
 <Route path="/reports" element={<ReportsPage />} />
 </Route>

 {/* Fallback route */}
 <Route path="*" element={<Navigate to="/dashboard" replace />} />
 </Routes>
 );
}

export default App;

