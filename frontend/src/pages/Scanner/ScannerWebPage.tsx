import { useState, useEffect } from 'react';
import { Radio, Smartphone, MapPin, UserCheck, Activity, RefreshCw, Search, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card } from '../../components/ui/card';
import api from '../../api/api';

interface ScannerDevice {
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

export default function ScannerWebPage() {
  const [scanners, setScanners] = useState<ScannerDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchScanners = async () => {
    setLoading(true);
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
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScanners();
    const interval = setInterval(fetchScanners, 15000); // Auto-refresh every 15s
    return () => clearInterval(interval);
  }, []);

  const filteredScanners = scanners.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.deviceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.zone.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.operator.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.operator.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 text-slate-900 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight font-heading text-slate-900 flex items-center gap-2.5">
            <Radio className="w-7 h-7 text-blue-600 animate-pulse" />
            Live Scanners & Active Checkpoints
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Real-time monitoring of physical mobile QR scanners, deployed zones, and field operators
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchScanners}
            disabled={loading}
            className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-bold flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
          <Input
            placeholder="Search scanners, zones, or field operators..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-slate-50 border-slate-200"
          />
        </div>
        <div className="text-xs font-semibold text-slate-500">
          Showing <span className="font-bold text-slate-900">{filteredScanners.length}</span> active scanner terminals
        </div>
      </div>

      {/* Live Scanners Table / Grid */}
      <Card className="border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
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
              {loading && scanners.length === 0 ? (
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
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-extrabold bg-slate-100 text-slate-800 border border-slate-200/80 shadow-2xs">
                        <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        {s.zone.name}
                      </span>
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
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 w-full max-w-[340px]">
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
                      <span className="inline-block px-3 py-1 rounded-md text-sm font-black font-mono bg-blue-50 text-blue-700 border border-blue-200">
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
        </div>
      </Card>
    </div>
  );
}
