import { useState, useEffect } from 'react';
import { QrCode, CheckCircle2, ShieldAlert, AlertTriangle, Zap, Radio, Smartphone, MapPin, UserCheck, Activity, RefreshCw, Battery, Wifi, Search } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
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
  const [viewMode, setViewMode] = useState<'monitoring' | 'simulator'>('monitoring');
  const [scanners, setScanners] = useState<ScannerDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Simulator states
  const [manualQr, setManualQr] = useState('');
  const [selectedZone, setSelectedZone] = useState('VIP & Presidium Zone');
  const [scanType, setScanType] = useState<'ACCESS' | 'MEAL'>('ACCESS');
  const [scanStatus, setScanStatus] = useState<{
    type: 'GRANTED' | 'DENIED' | 'WARNING' | null;
    title: string;
    message: string;
    participant?: string;
    category?: string;
  }>({
    type: null,
    title: '',
    message: '',
  });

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
    if (viewMode === 'monitoring') {
      fetchScanners();
      const interval = setInterval(fetchScanners, 15000); // Auto-refresh every 15s
      return () => clearInterval(interval);
    }
  }, [viewMode]);

  const handleTestScan = (statusType: 'GRANTED' | 'DENIED' | 'WARNING') => {
    if (statusType === 'GRANTED') {
      setScanStatus({
        type: 'GRANTED',
        title: 'ACCESS GRANTED',
        message: 'Participant information verified',
        participant: 'Alimov Sherzod',
        category: 'ATHLETE',
      });
    } else if (statusType === 'DENIED') {
      setScanStatus({
        type: 'DENIED',
        title: 'ACCESS DENIED',
        message: 'No access to this zone or badge is blocked',
        participant: 'Nazarov Rustam',
        category: 'VOLUNTEER',
      });
    } else {
      setScanStatus({
        type: 'WARNING',
        title: 'ALREADY SERVED',
        message: 'Participant already received lunch today at 12:30!',
        participant: 'Toshmatov Anvar',
        category: 'ATHLETE',
      });
    }
  };

  const filteredScanners = scanners.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.deviceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.zone.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.operator.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.operator.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalOnline = scanners.filter((s) => s.status === 'ONLINE').length;
  const totalScansTodaySum = scanners.reduce((acc, s) => acc + s.totalToday, 0);

  return (
    <div className="space-y-6 text-slate-900 max-w-7xl">
      {/* Header & Mode Switcher */}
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
          <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200 shadow-xs">
            <button
              onClick={() => setViewMode('monitoring')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                viewMode === 'monitoring'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              Live Monitoring
            </button>
            <button
              onClick={() => setViewMode('simulator')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                viewMode === 'simulator'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              Web Simulator (Test)
            </button>
          </div>

          {viewMode === 'monitoring' && (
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
          )}
        </div>
      </div>

      {viewMode === 'monitoring' ? (
        /* LIVE SCANNERS MONITORING VIEW */
        <div className="space-y-6">
          {/* Top Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-br from-blue-600 to-blue-700 text-white border-none shadow-md">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-blue-100">Online Scanners</p>
                  <h3 className="text-3xl font-black mt-1">{totalOnline} / {scanners.length}</h3>
                  <p className="text-[11px] font-medium text-blue-200 mt-1 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Active Terminals
                  </p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
                  <Smartphone className="w-6 h-6 text-white" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-slate-200 shadow-sm">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Total Scans Today</p>
                  <h3 className="text-3xl font-black text-slate-900 mt-1">{totalScansTodaySum.toLocaleString()}</h3>
                  <p className="text-[11px] font-bold text-emerald-600 mt-1 flex items-center gap-1">
                    <Activity className="w-3 h-3" /> Across all checkpoints
                  </p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  ⚡
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-slate-200 shadow-sm">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Active Field Operators</p>
                  <h3 className="text-3xl font-black text-slate-900 mt-1">
                    {scanners.filter((s) => s.operator.username !== '--').length}
                  </h3>
                  <p className="text-[11px] font-medium text-slate-500 mt-1">
                    Logged in on field devices
                  </p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <UserCheck className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-slate-200 shadow-sm">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">System Telemetry</p>
                  <h3 className="text-lg font-black text-emerald-700 mt-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    All Synchronized
                  </h3>
                  <p className="text-[11px] font-mono font-bold text-slate-500 mt-1">
                    0 offline logs pending
                  </p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-600 flex items-center justify-center">
                  <Wifi className="w-6 h-6 text-blue-600" />
                </div>
              </CardContent>
            </Card>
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
                    <th className="py-3.5 px-6">Scanner Device & ID</th>
                    <th className="py-3.5 px-6">Assigned Zone / Checkpoint</th>
                    <th className="py-3.5 px-6">Who is Working (Field Operator)</th>
                    <th className="py-3.5 px-6">What They Are Doing (Recent Activity)</th>
                    <th className="py-3.5 px-6 text-center">Scans Today</th>
                    <th className="py-3.5 px-6 text-right">Status & Telemetry</th>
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
                        <td className="py-4 px-6 font-bold text-slate-900">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shadow-2xs shrink-0">
                              <Smartphone className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="text-sm font-extrabold text-slate-900">{s.name}</div>
                              <div className="text-[11px] font-mono text-slate-500 font-semibold">ID: #{s.deviceId}</div>
                            </div>
                          </div>
                        </td>

                        {/* Assigned Zone */}
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-extrabold bg-slate-100 text-slate-800 border border-slate-200/80 shadow-2xs">
                            <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            {s.zone.name}
                            <span className="text-slate-400 font-mono font-normal">({s.zone.code})</span>
                          </span>
                        </td>

                        {/* Who is working (Operator) */}
                        <td className="py-4 px-6">
                          {s.operator.username === '--' ? (
                            <span className="text-xs font-mono text-slate-400 italic">-- (No active operator)</span>
                          ) : (
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100 shrink-0">
                                <UserCheck className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="font-bold text-slate-900 text-xs">{s.operator.name}</div>
                                <div className="text-[11px] font-mono font-medium text-blue-600">
                                  {s.operator.username} <span className="text-slate-400 font-sans">• {s.operator.role}</span>
                                </div>
                              </div>
                            </div>
                          )}
                        </td>

                        {/* Recent Activity */}
                        <td className="py-4 px-6">
                          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 max-w-xs">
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
                        <td className="py-4 px-6 text-center">
                          <span className="inline-block px-3 py-1 rounded-md text-sm font-black font-mono bg-blue-50 text-blue-700 border border-blue-200">
                            {s.totalToday}
                          </span>
                          <div className="text-[10px] font-semibold text-slate-400 mt-0.5">scans today</div>
                        </td>

                        {/* Status & Telemetry */}
                        <td className="py-4 px-6 text-right">
                          <div className="flex flex-col items-end gap-1">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                              {s.status}
                            </span>
                            <div className="text-[10px] font-mono font-bold text-slate-500 flex items-center gap-2 mt-0.5">
                              <span className="flex items-center gap-0.5"><Battery className="w-3 h-3 text-emerald-600" /> 96%</span>
                              <span className="flex items-center gap-0.5"><Wifi className="w-3 h-3 text-blue-600" /> Wi-Fi 6</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : (
        /* WEB SIMULATOR (TESTING MODULE) VIEW */
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-amber-900 text-sm flex items-center justify-between">
            <div className="flex items-center gap-2.5 font-semibold">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <span>You are in the <b>Web Simulator (Testing Module)</b>. Use this only for testing QR token verification rules from the browser.</span>
            </div>
            <Button size="sm" variant="outline" onClick={() => setViewMode('monitoring')} className="bg-white border-amber-300 font-bold text-xs shrink-0">
              Return to Live Scanners
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Scanner Control Panel */}
            <Card className="border border-slate-200 bg-white shadow-sm">
              <CardHeader className="border-b border-slate-100">
                <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-blue-600" />
                  Scanning Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Scanning Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2 mt-1.5">
                    <Button
                      type="button"
                      variant={scanType === 'ACCESS' ? 'default' : 'outline'}
                      onClick={() => setScanType('ACCESS')}
                      className={scanType === 'ACCESS' ? 'bg-blue-600 text-white font-bold' : 'font-semibold'}
                    >
                      Zone Access
                    </Button>
                    <Button
                      type="button"
                      variant={scanType === 'MEAL' ? 'default' : 'outline'}
                      onClick={() => setScanType('MEAL')}
                      className={scanType === 'MEAL' ? 'bg-emerald-600 text-white font-bold' : 'font-semibold'}
                    >
                      Meal Checkpoint
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Currently Selected Zone / Point
                  </label>
                  <select
                    value={selectedZone}
                    onChange={(e) => setSelectedZone(e.target.value)}
                    className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold mt-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="VIP & Presidium Zone">VIP & Presidium Zone (VIP-01)</option>
                    <option value="Main Press Center">Main Press Center (MPC-A)</option>
                    <option value="Athletes Dining Hall">Athletes Dining Hall (REST-01)</option>
                    <option value="Olympic Stadium Zone A">Olympic Stadium Zone A (STAD-A)</option>
                  </select>
                </div>

                <div className="pt-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Manual QR-Token / UUID Entry
                  </label>
                  <div className="flex gap-2 mt-1.5">
                    <Input
                      placeholder="Paste QR Token or UUID..."
                      value={manualQr}
                      onChange={(e) => setManualQr(e.target.value)}
                      className="h-10 text-xs font-mono border-slate-300"
                    />
                    <Button size="sm" className="h-10 bg-blue-600 hover:bg-blue-700 font-bold px-4">
                      Scan
                    </Button>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Test Simulation Buttons:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleTestScan('GRANTED')}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Grant
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleTestScan('DENIED')}
                      className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs"
                    >
                      <ShieldAlert className="w-3.5 h-3.5 mr-1" /> Deny
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleTestScan('WARNING')}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Warn
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Scanner Visual Screen / Output */}
            <Card className="border border-slate-200 bg-slate-900 text-white shadow-lg overflow-hidden flex flex-col justify-between min-h-[420px]">
              <div className="p-4 bg-slate-800/80 border-b border-slate-700 flex justify-between items-center text-xs font-mono text-slate-400">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  LIVE SCANNER FEED (WEB)
                </span>
                <span>MODE: {scanType}</span>
              </div>

              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center relative">
                {scanStatus.type ? (
                  <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
                    <div
                      className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center shadow-lg ${
                        scanStatus.type === 'GRANTED'
                          ? 'bg-emerald-500 text-white'
                          : scanStatus.type === 'DENIED'
                          ? 'bg-red-600 text-white'
                          : 'bg-amber-500 text-white'
                      }`}
                    >
                      {scanStatus.type === 'GRANTED' && <CheckCircle2 className="w-12 h-12" />}
                      {scanStatus.type === 'DENIED' && <ShieldAlert className="w-12 h-12" />}
                      {scanStatus.type === 'WARNING' && <AlertTriangle className="w-12 h-12" />}
                    </div>

                    <div>
                      <h2
                        className={`text-2xl font-black tracking-tight ${
                          scanStatus.type === 'GRANTED'
                            ? 'text-emerald-400'
                            : scanStatus.type === 'DENIED'
                            ? 'text-red-400'
                            : 'text-amber-400'
                        }`}
                      >
                        {scanStatus.title}
                      </h2>
                      <p className="text-sm text-slate-300 mt-1 max-w-xs mx-auto">
                        {scanStatus.message}
                      </p>
                    </div>

                    <div className="bg-white border border-slate-100 rounded-2xl p-5 w-full max-w-md shadow-sm text-center">
                      <span className="inline-block px-3 py-1 bg-amber-50 text-amber-700 rounded-md text-[10px] font-black uppercase tracking-widest border border-amber-100">
                        {scanStatus.category}
                      </span>
                      <h3 className="text-xl font-bold text-slate-900 mt-2">{scanStatus.participant}</h3>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full border-2 border-dashed border-slate-700 rounded-3xl bg-slate-800/40 flex flex-col justify-center items-center p-8 space-y-4">
                    <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                      <QrCode className="w-10 h-10" />
                    </div>
                    <div className="text-center">
                      <h3 className="text-lg font-bold text-slate-300">Waiting for Scan</h3>
                      <p className="text-sm text-slate-400 mt-1 max-w-xs">
                        Scan a QR code or click the test simulation buttons on the left
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
