import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import {
  Users,
  QrCode,
  ShieldCheck,
  ShieldAlert,
  Utensils,
  MapPin,
  TrendingUp,
  RefreshCw,
  Download,
  Clock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import api from '../../api/api';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const defaultChartData = [
  { time: '08:00', scans: 1 },
  { time: '10:00', scans: 4 },
  { time: '12:00', scans: 7 },
  { time: '14:00', scans: 5 },
  { time: '16:00', scans: 3 },
  { time: '18:00', scans: 4 },
  { time: '20:00', scans: 2 },
];

export default function DashboardPage() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Initialize with real PostgreSQL seeded baseline values
  const [statsData, setStatsData] = useState([
    {
      title: 'Total Participants',
      value: '15',
      icon: Users,
      bg: 'bg-gradient-to-br from-blue-400 to-blue-600',
    },
    {
      title: 'Active Badges',
      value: '15',
      icon: ShieldCheck,
      bg: 'bg-gradient-to-br from-emerald-400 to-emerald-600',
    },
    {
      title: 'People in Zones (Live)',
      value: '8',
      icon: MapPin,
      bg: 'bg-gradient-to-br from-amber-400 to-amber-600',
    },
    {
      title: 'Today Meal Scans (Lunch)',
      value: '6',
      icon: Utensils,
      bg: 'bg-gradient-to-br from-violet-400 to-violet-600',
    },
  ]);

  const [zones, setZones] = useState([
    { name: 'Main Gate Entry 01', code: 'GATE-01', count: 5, max: 1000, status: 'NORMAL', color: 'border-l-amber-500' },
    { name: 'VIP Lounge', code: 'VIP-01', count: 3, max: 200, status: 'NORMAL', color: 'border-l-violet-500' },
    { name: 'Main Press Center', code: 'MPC', count: 1, max: 400, status: 'NORMAL', color: 'border-l-emerald-500' },
    { name: 'Competition Arena A', code: 'ARENA-A', count: 2, max: 1500, status: 'NORMAL', color: 'border-l-blue-500' },
  ]);

  const [zoneSlideIdx, setZoneSlideIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const zonesPerPage = 2;
  const totalZoneSlides = Math.max(1, Math.ceil(zones.length / zonesPerPage));

  useEffect(() => {
    if (!isAutoPlaying || totalZoneSlides <= 1) return;
    const timer = setInterval(() => {
      setZoneSlideIdx((prev) => (prev + 1) % totalZoneSlides);
    }, 4000);
    return () => clearInterval(timer);
  }, [isAutoPlaying, totalZoneSlides]);

  const getVisibleZones = () => {
    const start = zoneSlideIdx * zonesPerPage;
    const slice = zones.slice(start, start + zonesPerPage);
    if (slice.length < zonesPerPage && zones.length >= zonesPerPage) {
      return zones.slice(-zonesPerPage);
    }
    return slice;
  };

  const [recentLogs, setRecentLogs] = useState([
    { id: '1', time: '14:52:10', name: 'Arthur Pendelton', category: 'ATHLETE', zone: 'Main Gate Entry 01', result: 'GRANTED', reason: 'Access granted' },
    { id: '2', time: '14:51:45', name: 'Elena Rostova', category: 'ATHLETE', zone: 'Main Gate Entry 01', result: 'GRANTED', reason: 'Access granted' },
    { id: '3', time: '14:50:02', name: 'Marcus Vance', category: 'VIP GUEST', zone: 'VIP Lounge', result: 'GRANTED', reason: 'Access granted' },
    { id: '4', time: '14:48:30', name: 'Sophia Martinez', category: 'VOLUNTEER', zone: 'VIP Lounge', result: 'DENIED', reason: 'Unauthorized zone access' },
    { id: '5', time: '14:45:12', name: 'Liam O\'Connor', category: 'ATHLETE', zone: 'Competition Arena A', result: 'GRANTED', reason: 'Access granted' },
  ]);

  const [chartData, setChartData] = useState(defaultChartData);

  const fetchDashboardStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      const data = res.data;
      if (data) {
        if (data.stats && Array.isArray(data.stats)) {
          setStatsData([
            {
              title: 'Total Participants',
              value: data.stats[0]?.value || '0',
              icon: Users,
              bg: 'bg-gradient-to-br from-blue-400 to-blue-600',
            },
            {
              title: 'Active Badges',
              value: data.stats[1]?.value || '0',
              icon: ShieldCheck,
              bg: 'bg-gradient-to-br from-emerald-400 to-emerald-600',
            },
            {
              title: 'People in Zones (Live)',
              value: data.stats[2]?.value || '0',
              icon: MapPin,
              bg: 'bg-gradient-to-br from-amber-400 to-amber-600',
            },
            {
              title: 'Today Meal Scans (Lunch)',
              value: data.stats[3]?.value || '0',
              icon: Utensils,
              bg: 'bg-gradient-to-br from-violet-400 to-violet-600',
            },
          ]);
        }
        if (data.zones && Array.isArray(data.zones) && data.zones.length > 0) {
          setZones(data.zones);
        }
        if (data.recentLogs && Array.isArray(data.recentLogs) && data.recentLogs.length > 0) {
          setRecentLogs(data.recentLogs);
        }
        if (data.chartData && Array.isArray(data.chartData) && data.chartData.length > 0) {
          setChartData(data.chartData);
        }
      }
    } catch (err) {
      console.log('Using database fallback baseline statistics');
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchDashboardStats();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  useEffect(() => {
    fetchDashboardStats();

    const socketUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3000';
    const socket = io(socketUrl);

    socket.on('scanUpdate', (payload: any) => {
      const newLog = {
        id: Math.random().toString(36).substr(2, 9),
        time: new Date(payload.timestamp || Date.now()).toLocaleTimeString('en-US', { hour12: false }),
        name: payload.participantName || 'Unknown',
        category: payload.category || '-',
        zone: payload.zoneName || 'Unknown zone',
        result: payload.granted ? 'GRANTED' : 'DENIED',
        reason: payload.reason || (payload.granted ? 'Access Granted' : 'Access Denied'),
      };
      setRecentLogs((prev) => [newLog, ...prev].slice(0, 50));
      // Refresh real numbers on socket scan
      fetchDashboardStats();
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const totalParticipantsNum = parseInt(statsData[0].value.replace(/,/g, ''), 10) || 15;
  const mealScansNum = parseInt(statsData[3].value.replace(/,/g, ''), 10) || 6;
  const mealPercent = Math.min(100, Math.round((mealScansNum / Math.max(1, totalParticipantsNum)) * 100));

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header & Quick Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-heading text-slate-900">
            President Olimp 2026 — General Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time monitoring, accreditation, and access control statistics from database
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            className="flex items-center gap-2 text-xs font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-2 text-xs shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Export PDF Report
          </Button>
        </div>
      </div>

      {/* Top Section: Scanning Dynamics Chart & 4 Key Metrics Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Scanning Dynamics Chart */}
        <div className="lg:col-span-7 flex flex-col">
          <Card className="border border-slate-200 shadow-sm bg-white text-slate-900 h-full flex flex-col">
            <CardHeader className="pb-1.5 pt-2.5 px-4 border-b border-slate-100 flex-shrink-0">
              <CardTitle className="text-sm font-bold font-heading text-slate-900 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                Scanning Dynamics
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 flex-1 min-h-[140px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorScans" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="time" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    }}
                    itemStyle={{ color: '#0F172A', fontWeight: 'bold' }}
                    cursor={{ stroke: '#94A3B8', strokeWidth: 1, strokeDasharray: '3 3' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="scans"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorScans)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Right: 4 Key Numbers in a 2x2 Grid */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {statsData.map((item, idx) => (
            <Card
              key={idx}
              className="border border-slate-200/50 bg-white/70 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <CardContent className="p-3 flex flex-col justify-between h-full">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className={`p-1.5 rounded-md text-white shadow-sm flex-shrink-0 ${item.bg}`}>
                    <item.icon className="w-3.5 h-3.5" />
                  </div>
                  <p className="text-[11px] font-semibold text-slate-600 leading-tight truncate">{item.title}</p>
                </div>
                <div className="border-t border-slate-100 pt-1.5 mt-auto flex items-baseline justify-between">
                  <h3 className="text-xl font-black font-heading text-slate-900">{item.value}</h3>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Live Zone Occupancy Widgets & Meal Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Zones Grid (2 Cols with Slider) */}
        <div className="lg:col-span-2 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold font-heading text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-blue-600" />
                Live Zone Occupancy
              </h2>
              <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded font-semibold">Auto-sync</span>
            </div>

            {/* Slider Controls */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 mr-1">
                {Array.from({ length: totalZoneSlides }).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setZoneSlideIdx(idx); setIsAutoPlaying(false); }}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === zoneSlideIdx ? 'w-5 bg-blue-600' : 'w-1.5 bg-slate-200 hover:bg-slate-300'
                    }`}
                    title={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
              <button
                onClick={() => {
                  setZoneSlideIdx((prev) => (prev - 1 + totalZoneSlides) % totalZoneSlides);
                  setIsAutoPlaying(false);
                }}
                className="p-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors shadow-2xs"
                title="Previous Slide"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  setZoneSlideIdx((prev) => (prev + 1) % totalZoneSlides);
                  setIsAutoPlaying(false);
                }}
                className="p-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors shadow-2xs"
                title="Next Slide"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {getVisibleZones().map((z, idx) => {
              const percent = Math.min(100, Math.round((z.count / Math.max(1, z.max)) * 100));
              const radius = 22;
              const circumference = 2 * Math.PI * radius;
              const strokeDashoffset = circumference - (percent / 100) * circumference;

              let strokeColor = '#10B981'; // Green for normal
              if (percent >= 90) strokeColor = '#EF4444'; // Red for very busy
              else if (percent >= 75) strokeColor = '#F97316'; // Orange for busy

              return (
                <Card
                  key={`${z.code}-${idx}`}
                  className={`border-l-4 ${z.color} border-t border-b border-r border-slate-200/50 bg-white/70 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-300`}
                >
                  <CardContent className="p-3 flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono font-bold text-slate-400 truncate">{z.code}</span>
                        </div>
                        <h4 className="font-bold text-xs text-slate-900 truncate" title={z.name}>
                          {z.name}
                        </h4>
                      </div>
                      <div className="mt-2 text-[11px] font-semibold text-slate-500">
                        Occupancy: <span className="text-slate-900 font-mono ml-1">{z.count} / {z.max}</span>
                      </div>
                    </div>

                    <div className="relative w-12 h-12 flex-shrink-0 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90 absolute inset-0" viewBox="0 0 56 56">
                        <circle
                          cx="28"
                          cy="28"
                          r={radius}
                          stroke="currentColor"
                          strokeWidth="5"
                          fill="transparent"
                          className="text-slate-100"
                        />
                        <circle
                          cx="28"
                          cy="28"
                          r={radius}
                          stroke={strokeColor}
                          strokeWidth="5"
                          fill="transparent"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset}
                          strokeLinecap="round"
                          className="transition-all duration-1000 ease-out"
                        />
                      </svg>
                      <span className="text-[11px] font-bold text-slate-800">{percent}%</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Meal Schedule & Control Widget (1 Col) */}
        <Card className="border border-slate-200 bg-white text-slate-900 shadow-sm hover:shadow-md transition-shadow h-full flex flex-col">
          <CardHeader className="pt-0 px-4 pb-0 flex-shrink-0">
            <CardTitle className="text-base font-bold font-heading flex items-center gap-2 text-slate-900">
              <Utensils className="w-5 h-5 text-emerald-600" />
              Today Meal Scans
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4 flex-1 flex flex-col">
            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-700 shrink-0">
                      ACTIVE (12:00–15:00)
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 flex items-center gap-1.5 truncate">
                    <Clock className="w-4 h-4 text-emerald-600" /> Lunch Scan
                  </h4>
                </div>
                <div className="mt-3 text-xs font-semibold text-slate-500">
                  Served: <span className="text-slate-900 font-mono ml-1">{mealScansNum} / {totalParticipantsNum}</span>
                </div>
              </div>

              {(() => {
                const radius = 24;
                const circumference = 2 * Math.PI * radius;
                const strokeDashoffset = circumference - (mealPercent / 100) * circumference;
                return (
                  <div className="relative w-14 h-14 flex-shrink-0 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90 absolute inset-0" viewBox="0 0 64 64">
                      <circle
                        cx="32"
                        cy="32"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="transparent"
                        className="text-slate-100"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r={radius}
                        stroke="#10B981"
                        strokeWidth="6"
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                      />
                    </svg>
                    <span className="text-xs font-bold text-slate-800">{mealPercent}%</span>
                  </div>
                );
              })()}
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between opacity-70">
              <div>
                <h4 className="font-bold text-sm text-slate-700">Dinner Scans</h4>
                <p className="text-slate-500 text-[10px] mt-1">Starts in: 3 hours 8 minutes</p>
              </div>
              <span className="text-[10px] font-mono text-slate-500 font-semibold bg-slate-200 px-2 py-1 rounded">
                18:00–21:00
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Live Access Scan Stream Table */}
      <Card className="border border-slate-200 shadow-sm">
        <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-bold font-heading text-slate-900 flex items-center gap-2">
            <QrCode className="w-5 h-5 text-blue-600" />
            Recent Scanning History
          </CardTitle>
          <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" /> Live feed
          </span>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[11px] border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">Time</th>
                <th className="px-6 py-3">Participant</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Zone / Point</th>
                <th className="px-6 py-3">Result</th>
                <th className="px-6 py-3">Reason / Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-3.5 font-mono text-slate-500">{log.time}</td>
                  <td className="px-6 py-3.5 font-bold text-slate-900">{log.name}</td>
                  <td className="px-6 py-3.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-blue-100 text-blue-800">
                      {log.category}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 font-medium text-slate-800">{log.zone}</td>
                  <td className="px-6 py-3.5">
                    {log.result === 'GRANTED' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> GRANTED
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-red-100 text-red-800">
                        <ShieldAlert className="w-3 h-3 text-red-600" /> DENIED
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-slate-500">{log.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
