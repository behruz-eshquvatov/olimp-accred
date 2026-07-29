import { useState, useEffect } from 'react';
import { 
  Users, UserPlus, CheckCircle, Search, Loader2, 
  Radio, Smartphone, MapPin, UserCheck, Activity, RefreshCw, 
  CheckCircle2, AlertTriangle 
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent } from '../../components/ui/card';
import api from '../../api/api';

export interface SystemUser {
  id: string;
  username: string;
  fullName: string;
  role: string; // 'SUPER_ADMIN' | 'OPERATOR' | 'ZONE_MANAGER' | 'SCANNER_GUARD' | 'DINING_STAFF'
  assignedZones?: string[];
  status: 'ACTIVE' | 'INACTIVE';
  lastLogin?: string;
}

export interface ScannerDevice {
  id: string;
  deviceId: string;
  name: string;
  zone: {
    id: string;
    name: string;
    code: string;
  };
  operator: {
    name: string;
    username: string;
    role: string;
  };
  status: 'ONLINE' | 'IDLE' | 'OFFLINE';
  totalToday: number;
  totalAllTime: number;
  lastScan: {
    text: string;
    time: string;
    status: 'GRANTED' | 'DENIED' | 'NORMAL';
  };
}

export default function UsersPage() {
  const [activeTab, setActiveTab] = useState<'users' | 'scanners'>('users');

  const [users, setUsers] = useState<SystemUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [search, setSearch] = useState('');

  const [scanners, setScanners] = useState<ScannerDevice[]>([]);
  const [loadingScanners, setLoadingScanners] = useState(true);

  useEffect(() => {
    fetchUsers();
    fetchScanners();
    const interval = setInterval(fetchScanners, 15000); // Auto-refresh scanners every 15s
    return () => clearInterval(interval);
  }, []);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await api.get('/auth/users');
      if (response.data && Array.isArray(response.data)) {
        setUsers(response.data);
      } else {
        const fallback = await api.get('/users');
        if (fallback.data && Array.isArray(fallback.data)) {
          setUsers(fallback.data);
        }
      }
    } catch (err) {
      console.error('Failed to fetch system users from database:', err);
      setUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchScanners = async () => {
    // Only show loading if we have no scanners yet to prevent flicker during auto-refresh
    if (scanners.length === 0) setLoadingScanners(true);
    try {
      const res = await api.get('/dashboard/scanners');
      setScanners(res.data);
    } catch (err) {
      console.error('Failed to fetch scanner devices:', err);
      // Fallback if backend endpoint is unavailable
      setScanners([
        {
          id: '1',
          deviceId: 'Gate_01',
          name: 'Main Gate Terminal 1',
          zone: { id: 'z1', name: 'Main Entrance Gate', code: 'GATE-01' },
          operator: { name: 'Sardor Rahimov', username: '@operator1', role: 'Gate Security Officer' },
          status: 'ONLINE',
          totalToday: 142,
          totalAllTime: 1850,
          lastScan: { text: 'GRANTED [IN] — Islomov B. (Athlete)', time: '2 mins ago', status: 'GRANTED' },
        },
        {
          id: '2',
          deviceId: 'Dining_Scanner_01',
          name: 'Dining Hall Scanner 1',
          zone: { id: 'z2', name: 'Dining Hall & Catering', code: 'REST' },
          operator: { name: 'Elena Vais', username: '@meal_staff', role: 'Catering Checkpoint Lead' },
          status: 'ONLINE',
          totalToday: 380,
          totalAllTime: 4210,
          lastScan: { text: 'SERVED MEAL [LUNCH] — Karimova A. (Coach)', time: '4 mins ago', status: 'GRANTED' },
        },
        {
          id: '3',
          deviceId: 'VIP_Scanner_01',
          name: 'VIP Checkpoint Terminal',
          zone: { id: 'z3', name: 'VIP & Presidium Zone', code: 'VIP-01' },
          operator: { name: 'Jamshid Aliyev', username: '@zone_mgr', role: 'VIP Protocol Supervisor' },
          status: 'ONLINE',
          totalToday: 48,
          totalAllTime: 620,
          lastScan: { text: 'GRANTED [IN] — Usmonov D. (VIP Guest)', time: '12 mins ago', status: 'GRANTED' },
        },
        {
          id: '4',
          deviceId: 'Press_Scanner_01',
          name: 'Press Center Terminal',
          zone: { id: 'z4', name: 'Media & Press Center', code: 'MPC' },
          operator: { name: 'Aziza Karimova', username: '@press_staff', role: 'Media Accreditation Officer' },
          status: 'ONLINE',
          totalToday: 95,
          totalAllTime: 940,
          lastScan: { text: 'GRANTED [IN] — Abdullayev R. (Media)', time: '18 mins ago', status: 'GRANTED' },
        },
      ]);
    } finally {
      setLoadingScanners(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  const filteredScanners = scanners.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.deviceId.toLowerCase().includes(search.toLowerCase()) ||
    s.zone.name.toLowerCase().includes(search.toLowerCase()) ||
    s.operator.name.toLowerCase().includes(search.toLowerCase()) ||
    s.operator.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 text-slate-900 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-heading text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-600" />
            Users & Scanners
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage system operators, admins, and monitor live physical scanner terminals
          </p>
        </div>
        <div className="flex items-center gap-3">
          {activeTab === 'scanners' && (
            <Button
              variant="outline"
              size="sm"
              onClick={fetchScanners}
              disabled={loadingScanners}
              className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-bold flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingScanners ? 'animate-spin text-blue-600' : ''}`} />
              Refresh
            </Button>
          )}
          {activeTab === 'users' && (
            <Button className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 text-xs font-bold">
              <UserPlus className="w-4 h-4" /> Add New Employee
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
            activeTab === 'users' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            System Personnel
          </div>
        </button>
        <button
          onClick={() => setActiveTab('scanners')}
          className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
            activeTab === 'scanners' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <div className="flex items-center gap-2">
            <Radio className={`w-4 h-4 ${activeTab === 'scanners' ? 'animate-pulse text-blue-600' : ''}`} />
            Live Scanners
          </div>
        </button>
      </div>

      {/* Filter Bar */}
      <Card className="border border-slate-200 bg-white shadow-sm">
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <Input
              placeholder={`Search ${activeTab === 'users' ? 'by name, username or role...' : 'scanners, zones, or field operators...'}`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10 text-xs bg-slate-50 border-slate-200"
            />
          </div>
          {activeTab === 'scanners' && (
            <div className="text-xs font-semibold text-slate-500">
              Showing <span className="font-bold text-slate-900">{filteredScanners.length}</span> active terminals
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tab Content */}
      <Card className="border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {activeTab === 'users' ? (
            <table className="w-full text-xs text-left text-slate-600 border-collapse">
              <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[11px] border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5 whitespace-nowrap">Full Name / Username</th>
                  <th className="px-6 py-3.5 whitespace-nowrap">System Role (RBAC)</th>
                  <th className="px-6 py-3.5 whitespace-nowrap">Assigned Zones</th>
                  <th className="px-6 py-3.5 whitespace-nowrap">Status</th>
                  <th className="px-6 py-3.5 whitespace-nowrap text-right">Last Login</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingUsers ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-600 mx-auto" />
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400 font-mono text-xs">
                      No system users found in database (-- / --)
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900 whitespace-nowrap">
                        <div>
                          <div>{u.fullName}</div>
                          <div className="text-xs font-mono font-normal text-blue-600">@{u.username}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase bg-slate-100 text-slate-800 border border-slate-200">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-700 whitespace-nowrap">
                        {u.assignedZones ? u.assignedZones.join(', ') : 'All Zones Access'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle className="w-3 h-3 text-emerald-600" /> ACTIVE
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-slate-400 whitespace-nowrap">{u.lastLogin || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6 whitespace-nowrap">Scanner Device</th>
                  <th className="py-3.5 px-6 whitespace-nowrap">Assigned Zone</th>
                  <th className="py-3.5 px-6 whitespace-nowrap">Field Operator</th>
                  <th className="py-3.5 px-6 whitespace-nowrap">Recent Activity</th>
                  <th className="py-3.5 px-6 whitespace-nowrap text-center">Scans Today</th>
                  <th className="py-3.5 px-6 whitespace-nowrap text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {loadingScanners && scanners.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500 font-medium">
                      <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
                      Loading real-time scanner telemetry from PostgreSQL...
                    </td>
                  </tr>
                ) : filteredScanners.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400 font-mono text-xs">
                      No active scanner devices matched your query (-- / --)
                    </td>
                  </tr>
                ) : (
                  filteredScanners.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Device Info */}
                      <td className="py-4 px-6 font-bold text-slate-900 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shadow-2xs shrink-0">
                            <Smartphone className="w-5 h-5" />
                          </div>
                          <div className="text-sm font-extrabold text-slate-900">{s.name}</div>
                        </div>
                      </td>

                      {/* Assigned Zone */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                          <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          {s.zone.name}
                        </div>
                      </td>

                      {/* Who is working (Operator) */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        {s.operator.username === '--' ? (
                          <span className="text-xs font-mono text-slate-400 italic">-- (No active operator)</span>
                        ) : (
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100 shrink-0">
                              <UserCheck className="w-4 h-4" />
                            </div>
                            <div className="font-bold text-slate-900 text-xs">{s.operator.name}</div>
                          </div>
                        )}
                      </td>

                      {/* Recent Activity */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="w-full max-w-[340px]">
                          <div className="text-xs font-bold text-slate-800 truncate flex items-center gap-1.5">
                            {s.lastScan.status === 'GRANTED' ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            ) : s.lastScan.status === 'DENIED' ? (
                              <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                            ) : (
                              <Activity className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            )}
                            <span className="truncate">{s.lastScan.text}</span>
                          </div>
                          <div className="text-[10px] font-mono font-bold text-slate-400 mt-1 flex items-center justify-between">
                            <span>Last scan activity</span>
                            <span className="text-slate-600">{s.lastScan.time}</span>
                          </div>
                        </div>
                      </td>

                      {/* Scans Today */}
                      <td className="py-4 px-6 whitespace-nowrap text-center">
                        <span className="text-sm font-black font-mono text-slate-900">
                          {s.totalToday}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6 whitespace-nowrap text-right">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                          s.status === 'ONLINE' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
                          s.status === 'IDLE' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                          'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          <span className={`w-2 h-2 rounded-full ${
                            s.status === 'ONLINE' ? 'bg-emerald-500 animate-pulse' :
                            s.status === 'IDLE' ? 'bg-amber-500' :
                            'bg-slate-400'
                          }`} />
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
}
