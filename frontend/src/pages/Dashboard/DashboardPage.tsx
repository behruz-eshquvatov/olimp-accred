import { useState, useEffect, useRef } from 'react';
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
  ChevronRight,
} from 'lucide-react';
import api from '../../api/api';
import { getCategoryBadgeStyle } from '../../lib/utils';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function DashboardPage() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Initialize with '--' until real PostgreSQL data loads
  const [statsData, setStatsData] = useState([
    {
      title: 'Total Participants',
      value: '--',
      icon: Users,
      bg: 'bg-gradient-to-br from-blue-400 to-blue-600',
    },
    {
      title: 'Active Badges',
      value: '--',
      icon: ShieldCheck,
      bg: 'bg-gradient-to-br from-emerald-400 to-emerald-600',
    },
    {
      title: 'People in Zones (Live)',
      value: '--',
      icon: MapPin,
      bg: 'bg-gradient-to-br from-amber-400 to-amber-600',
    },
    {
      title: 'Today Meal Scans (Lunch)',
      value: '--',
      icon: Utensils,
      bg: 'bg-gradient-to-br from-violet-400 to-violet-600',
    },
  ]);

  const [zones, setZones] = useState<any[]>([]);

  const zonesScrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftPos, setScrollLeftPos] = useState(0);
  const [zonesCanScrollLeft, setZonesCanScrollLeft] = useState(false);

  const handleZonesScroll = () => {
    if (zonesScrollRef.current) {
      setZonesCanScrollLeft(zonesScrollRef.current.scrollLeft > 5);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!zonesScrollRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - zonesScrollRef.current.offsetLeft);
    setScrollLeftPos(zonesScrollRef.current.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !zonesScrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - zonesScrollRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    zonesScrollRef.current.scrollLeft = scrollLeftPos - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  const handleSlideRight = () => {
    if (zonesScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = zonesScrollRef.current;
      const cardWidth = 280;
      if (scrollLeft + clientWidth >= scrollWidth - 10) {
        zonesScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        zonesScrollRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
      }
    }
  };

  const mealsScrollRef = useRef<HTMLDivElement>(null);
  const [isMealsDragging, setIsMealsDragging] = useState(false);
  const [mealsStartX, setMealsStartX] = useState(0);
  const [mealsScrollLeftPos, setMealsScrollLeftPos] = useState(0);
  const [mealsCanScrollLeft, setMealsCanScrollLeft] = useState(false);

  const handleMealsScroll = () => {
    if (mealsScrollRef.current) {
      setMealsCanScrollLeft(mealsScrollRef.current.scrollLeft > 5);
    }
  };

  const handleMealsMouseDown = (e: React.MouseEvent) => {
    if (!mealsScrollRef.current) return;
    setIsMealsDragging(true);
    setMealsStartX(e.pageX - mealsScrollRef.current.offsetLeft);
    setMealsScrollLeftPos(mealsScrollRef.current.scrollLeft);
  };

  const handleMealsMouseMove = (e: React.MouseEvent) => {
    if (!isMealsDragging || !mealsScrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - mealsScrollRef.current.offsetLeft;
    const walk = (x - mealsStartX) * 1.5;
    mealsScrollRef.current.scrollLeft = mealsScrollLeftPos - walk;
  };

  const handleMealsMouseUpOrLeave = () => {
    setIsMealsDragging(false);
  };

  const handleSlideMealsRight = () => {
    if (mealsScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = mealsScrollRef.current;
      const cardWidth = 260;
      if (scrollLeft + clientWidth >= scrollWidth - 10) {
        mealsScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        mealsScrollRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
      }
    }
  };

  const [recentLogs, setRecentLogs] = useState<any[]>([]);

  const [chartData, setChartData] = useState<any[]>([]);

  const fetchDashboardStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      const data = res.data;
      if (data) {
        if (data.stats && Array.isArray(data.stats)) {
          setStatsData([
            {
              title: 'Total Participants',
              value: data.stats[0]?.value ?? '--',
              icon: Users,
              bg: 'bg-gradient-to-br from-blue-400 to-blue-600',
            },
            {
              title: 'Active Badges',
              value: data.stats[1]?.value ?? '--',
              icon: ShieldCheck,
              bg: 'bg-gradient-to-br from-emerald-400 to-emerald-600',
            },
            {
              title: 'People in Zones (Live)',
              value: data.stats[2]?.value ?? '--',
              icon: MapPin,
              bg: 'bg-gradient-to-br from-amber-400 to-amber-600',
            },
            {
              title: 'Today Meal Scans (Lunch)',
              value: data.stats[3]?.value ?? '--',
              icon: Utensils,
              bg: 'bg-gradient-to-br from-violet-400 to-violet-600',
            },
          ]);
        }
        if (data.zones && Array.isArray(data.zones)) {
          setZones(data.zones);
        }
        if (data.recentLogs && Array.isArray(data.recentLogs)) {
          setRecentLogs(data.recentLogs);
        }
        if (data.chartData && Array.isArray(data.chartData)) {
          setChartData(data.chartData);
        }
      }
    } catch (err) {
      console.error('Failed to fetch dashboard stats from database:', err);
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

  const totalParticipantsNum = parseInt(statsData[0]?.value?.replace(/,/g, '') || '0', 10) || 0;
  const mealScansNum = parseInt(statsData[3]?.value?.replace(/,/g, '') || '0', 10) || 0;
  const mealPercent = totalParticipantsNum > 0 ? Math.min(100, Math.round((mealScansNum / totalParticipantsNum) * 100)) : 0;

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
              <span className="text-[10px] font-mono text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded font-semibold">Auto-sync</span>
            </div>
          </div>

          {/* Grab & Horizontal Scroll Carousel */}
          <div className="relative flex items-center group">
            {/* Left side fade from background to transparent (only visible when scrolled) */}
            {zonesCanScrollLeft && (
              <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-slate-100/95 to-transparent pointer-events-none z-10 transition-opacity duration-300 animate-in fade-in" />
            )}

            <div
              ref={zonesScrollRef}
              onScroll={handleZonesScroll}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUpOrLeave}
              onMouseLeave={handleMouseUpOrLeave}
              className={`w-full flex gap-3 overflow-x-auto no-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] py-1 px-0.5 select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              style={{ scrollBehavior: isDragging ? 'auto' : 'smooth' }}
            >
              {zones.length === 0 ? (
                <div className="w-full py-6 px-4 bg-white/70 backdrop-blur-sm rounded-xl border border-slate-200 text-center text-slate-400 text-xs font-mono">
                  No active zone occupancy recorded in database yet (-- / --)
                </div>
              ) : (
                zones.map((z, idx) => {
                  const percent = Math.min(100, Math.round((z.count / Math.max(1, z.max)) * 100));
                  const radius = 22;
                  const circumference = 2 * Math.PI * radius;
                  const strokeDashoffset = circumference - (percent / 100) * circumference;

                  let strokeColor = '#10B981'; // Green for normal
                  let statusText = 'NORMAL';
                  let statusBg = 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
                  let dotColor = 'bg-emerald-500';

                  if (percent >= 90) {
                    strokeColor = '#EF4444'; // Red for very busy
                    statusText = 'FULL';
                    statusBg = 'bg-red-50 text-red-700 border-red-200/60';
                    dotColor = 'bg-red-500';
                  } else if (percent >= 75) {
                    strokeColor = '#F97316'; // Orange for busy
                    statusText = 'BUSY';
                    statusBg = 'bg-amber-50 text-amber-700 border-amber-200/60';
                    dotColor = 'bg-amber-500';
                  }

                  return (
                    <Card
                      key={`${z.code}-${idx}`}
                      className={`min-w-[270px] sm:min-w-[290px] max-w-[320px] flex-1 shrink-0 border-l-4 ${z.color} border-t border-b border-r border-slate-200/60 bg-white/80 backdrop-blur-md shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between`}
                    >
                      <CardContent className="p-3.5 flex flex-col justify-between h-full gap-2.5">
                        {/* Top Row: Title & Status Badge */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold text-xs text-slate-900 truncate" title={z.name}>
                              {z.name}
                            </h4>
                            <p className="text-[10px] font-mono text-slate-400 font-bold mt-0.5 tracking-wider uppercase">
                              {z.code}
                            </p>
                          </div>
                          {statusText !== 'NORMAL' && (
                            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase border shrink-0 ${statusBg}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                              {statusText}
                            </span>
                          )}
                        </div>

                        {/* Bottom Row: Stats & Circle Indicator */}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-semibold text-slate-500">
                              Occupancy: <span className="text-slate-900 font-mono font-bold ml-0.5">{z.count} / {z.max}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                              {100 - percent}% available
                            </div>
                          </div>

                          <div className="relative w-11 h-11 flex-shrink-0 flex items-center justify-center">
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
                            <span className="text-[10px] font-extrabold text-slate-800">{percent}%</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>

            {/* Right fade from transparent to background with arrow button */}
            <div className="absolute right-0 top-0 bottom-0 w-14 bg-gradient-to-r from-transparent to-slate-100/90 pointer-events-none z-10 flex items-center justify-end pr-1">
              <button
                onClick={handleSlideRight}
                className="pointer-events-auto w-8 h-8 rounded-full bg-white shadow-md border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-300 flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                title="Slide Right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Meal Schedule & Control Widget (1 Col - Slider Carousel) */}
        <div className="flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold font-heading text-slate-900 flex items-center gap-1.5">
                <Utensils className="w-4 h-4 text-emerald-600" />
                Today Meal Scans
              </h2>
              <span className="text-[10px] font-mono text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded font-semibold">3 Meals</span>
            </div>
          </div>

          <div className="relative flex items-center group">
            {/* Left side fade from background to transparent (only visible when scrolled) */}
            {mealsCanScrollLeft && (
              <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-slate-100/95 to-transparent pointer-events-none z-10 transition-opacity duration-300 animate-in fade-in" />
            )}

            <div
              ref={mealsScrollRef}
              onScroll={handleMealsScroll}
              onMouseDown={handleMealsMouseDown}
              onMouseMove={handleMealsMouseMove}
              onMouseUp={handleMealsMouseUpOrLeave}
              onMouseLeave={handleMealsMouseUpOrLeave}
              className={`w-full flex gap-3 overflow-x-auto no-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] py-1 px-0.5 select-none ${isMealsDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              style={{ scrollBehavior: isMealsDragging ? 'auto' : 'smooth' }}
            >
              {[
                {
                  name: 'Lunch Scan',
                  time: '12:00–15:00',
                  status: 'ACTIVE',
                  statusBg: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
                  dotColor: 'bg-emerald-500 animate-pulse',
                  served: mealScansNum,
                  total: totalParticipantsNum,
                  percent: mealPercent,
                  color: 'border-l-emerald-500',
                  strokeColor: '#10B981',
                  timeLabel: 'Active window',
                },
                {
                  name: 'Dinner Scans',
                  time: '18:00–21:00',
                  status: 'UPCOMING',
                  statusBg: 'bg-amber-50 text-amber-700 border-amber-200/60',
                  dotColor: 'bg-amber-500',
                  served: 0,
                  total: totalParticipantsNum,
                  percent: 0,
                  color: 'border-l-amber-500',
                  strokeColor: '#F59E0B',
                  timeLabel: 'Starts in 3h 8m',
                },
                {
                  name: 'Breakfast Scan',
                  time: '07:00–10:00',
                  status: 'COMPLETED',
                  statusBg: 'bg-slate-50 text-slate-600 border-slate-200/60',
                  dotColor: 'bg-blue-500',
                  served: 0,
                  total: totalParticipantsNum,
                  percent: 0,
                  color: 'border-l-blue-500',
                  strokeColor: '#3B82F6',
                  timeLabel: 'Finished today',
                },
              ].map((m, idx) => {
                const radius = 22;
                const circumference = 2 * Math.PI * radius;
                const strokeDashoffset = circumference - (m.percent / 100) * circumference;

                return (
                  <Card
                    key={idx}
                    className={`min-w-[270px] sm:min-w-[290px] max-w-[320px] flex-1 shrink-0 border-l-4 ${m.color} border-t border-b border-r border-slate-200/60 bg-white/80 backdrop-blur-md shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between`}
                  >
                    <CardContent className="p-3.5 flex flex-col justify-between h-full gap-2.5">
                      {/* Top Row: Title & Status Badge */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5 truncate">
                            <Utensils className="w-3.5 h-3.5 text-slate-500 shrink-0" /> {m.name}
                          </h4>
                          <p className="text-[10px] font-mono text-slate-400 font-bold mt-0.5 flex items-center gap-1 tracking-wider uppercase">
                            <Clock className="w-3 h-3 text-slate-400 shrink-0" /> {m.time}
                          </p>
                        </div>
                        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase border shrink-0 ${m.statusBg}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${m.dotColor}`} />
                          {m.status}
                        </span>
                      </div>

                      {/* Bottom Row: Stats & Circle Indicator */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-semibold text-slate-500">
                            Served: <span className="text-slate-900 font-mono font-bold ml-0.5">{m.served} / {m.total}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                            {m.timeLabel}
                          </div>
                        </div>

                        <div className="relative w-11 h-11 flex-shrink-0 flex items-center justify-center">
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
                              stroke={m.strokeColor}
                              strokeWidth="5"
                              fill="transparent"
                              strokeDasharray={circumference}
                              strokeDashoffset={strokeDashoffset}
                              strokeLinecap="round"
                              className="transition-all duration-1000 ease-out"
                            />
                          </svg>
                          <span className="text-[10px] font-extrabold text-slate-800">{m.percent}%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Right fade from transparent to background with arrow button */}
            <div className="absolute right-0 top-0 bottom-0 w-14 bg-gradient-to-r from-transparent to-slate-100/90 pointer-events-none z-10 flex items-center justify-end pr-1">
              <button
                onClick={handleSlideMealsRight}
                className="pointer-events-auto w-8 h-8 rounded-full bg-white shadow-md border border-slate-200 text-slate-700 hover:text-emerald-600 hover:border-emerald-300 flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                title="Slide Right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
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
        <CardContent className="p-0 overflow-x-auto no-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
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
              {recentLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-mono text-xs">
                    No real-time scan logs recorded in database yet (-- / --)
                  </td>
                </tr>
              ) : (
                recentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3.5 font-mono text-slate-500">{log.time}</td>
                    <td className="px-6 py-3.5 font-bold text-slate-900">{log.name}</td>
                    <td className="px-6 py-3.5">
                      {(() => {
                        const badge = getCategoryBadgeStyle(log.category);
                        return (
                          <span className={badge.className}>
                            {badge.label}
                          </span>
                        );
                      })()}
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
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
