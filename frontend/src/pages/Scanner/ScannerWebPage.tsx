import React, { useState } from 'react';
import { QrCode, CheckCircle2, ShieldAlert, AlertTriangle, RefreshCw, Zap } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';

export default function ScannerWebPage() {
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

 const handleTestScan = (statusType: 'GRANTED' | 'DENIED' | 'WARNING') => {
 if (statusType === 'GRANTED') {
 setScanStatus({
 type: 'GRANTED',
 title: 'KIRISH RUXSAT ETILDI',
 message: 'Ishtirokchi ma\'lumotlari tasdiqlandi',
 participant: 'Alimov Sherzod',
 category: 'SPORTCHI (ATHLETE)',
 });
 } else if (statusType === 'DENIED') {
 setScanStatus({
 type: 'DENIED',
 title: 'KIRISH RAD ETILDI',
 message: 'Ushbu zonaga ruxsat berilmagan yoki badge bloklangan',
 participant: 'Nazarov Rustam',
 category: 'VOLONTYOR',
 });
 } else {
 setScanStatus({
 type: 'WARNING',
 title: 'ALLAQACHON OLGAN',
 message: 'Ishtirokchi tushlikni bugun 12:30 da allaqachon olgan!',
 participant: 'Toshmatov Anvar',
 category: 'SPORTCHI (ATHLETE)',
 });
 }
 };

 return (
 <div className="space-y-6 text-slate-900 max-w-4xl">
 {/* Header */}
 <div className="border-b border-slate-200 pb-5">
 <h1 className="text-2xl font-bold tracking-tight font-heading text-slate-900 flex items-center gap-2">
 <QrCode className="w-6 h-6 text-blue-600" />
 Admin Web QR Scanner (Tekshiruv Simulyatori)
 </h1>
 <p className="text-sm text-slate-500 mt-1">
 Operatorlar va qo'riqchilar uchun veb-сканер va QR-кодларни синовдан ўтказиш модули
 </p>
 </div>

 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
 {/* Scanner Control Panel */}
 <Card className="border border-slate-200 bg-white shadow-sm">
 <CardHeader className="border-b border-slate-100 ">
 <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
 <Zap className="w-5 h-5 text-blue-600" />
 Skanerlash Sozlamalari
 </CardTitle>
 </CardHeader>
 <CardContent className="p-6 space-y-4">
 <div>
 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
 Skanerlash Rejimi
 </label>
 <div className="grid grid-cols-2 gap-2 mt-1.5">
 <Button
 type="button"
 variant={scanType === 'ACCESS' ? 'default' : 'outline'}
 onClick={() => setScanType('ACCESS')}
 className={scanType === 'ACCESS' ? 'bg-blue-600 text-white' : ''}
 >
 Zona Kirishi
 </Button>
 <Button
 type="button"
 variant={scanType === 'MEAL' ? 'default' : 'outline'}
 onClick={() => setScanType('MEAL')}
 className={scanType === 'MEAL' ? 'bg-emerald-600 text-white' : ''}
 >
 Ovqatlanish Punkt
 </Button>
 </div>
 </div>

 <div>
 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
 Joriy Tanlangan Zona / Punkt
 </label>
 <select
 value={selectedZone}
 onChange={(e) => setSelectedZone(e.target.value)}
 className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm mt-1.5 focus:outline-none"
 >
 <option value="VIP & Presidium Zone">VIP & Presidium Zone (VIP-01)</option>
 <option value="Main Press Center">Main Press Center (MPC-A)</option>
 <option value="Athletes Dining Hall">Athletes Dining Hall (REST-01)</option>
 <option value="Olympic Stadium Zone A">Olympic Stadium Zone A (STAD-A)</option>
 </select>
 </div>

 <div className="pt-2">
 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
 Qo'lda QR-Token / UUID kiritish
 </label>
 <div className="flex gap-2 mt-1.5">
 <Input
 placeholder="QR Token yoki UUID paste qiling..."
 value={manualQr}
 onChange={(e) => setManualQr(e.target.value)}
 className="font-mono text-xs"
 />
 <Button className="bg-blue-600 hover:bg-blue-700 text-white">Skan</Button>
 </div>
 </div>

 {/* Test buttons for instant preview */}
 <div className="pt-4 border-t border-slate-100 space-y-2">
 <span className="text-[11px] font-bold text-slate-400 uppercase">Test Simulyatsiya Tugmalari:</span>
 <div className="grid grid-cols-3 gap-2">
 <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs flex items-center gap-1.5" onClick={() => handleTestScan('GRANTED')}>
 <CheckCircle2 className="w-4 h-4" /> Ruxsat
 </Button>
 <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white text-xs flex items-center gap-1.5" onClick={() => handleTestScan('DENIED')}>
 <ShieldAlert className="w-4 h-4" /> Rad
 </Button>
 <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white text-xs flex items-center gap-1.5" onClick={() => handleTestScan('WARNING')}>
 <AlertTriangle className="w-4 h-4" /> Qayta
 </Button>
 </div>
 </div>
 </CardContent>
 </Card>

 {/* Live Outdoor Status Flash Screen Display */}
 <Card className="border border-slate-200 bg-white text-slate-900 shadow-xl p-6 relative overflow-hidden min-h-[420px]">
  <div className="flex flex-col justify-center items-center min-h-[420px]">
  {scanStatus.type === 'GRANTED' && (
  <div className="w-full h-full bg-gradient-to-b from-emerald-50 to-white border border-emerald-100 rounded-3xl p-8 flex flex-col items-center justify-center space-y-6 shadow-sm animate-in fade-in zoom-in duration-300">
    <div className="relative">
      <div className="absolute inset-0 bg-emerald-500 blur-2xl opacity-20 rounded-full animate-pulse"></div>
      <div className="w-24 h-24 rounded-full bg-emerald-100 border-4 border-white shadow-sm flex items-center justify-center relative z-10">
        <CheckCircle2 className="w-12 h-12 text-emerald-600" />
      </div>
    </div>
    
    <div className="text-center space-y-2">
      <h2 className="text-3xl font-black text-slate-900 tracking-tight">{scanStatus.title}</h2>
      <p className="text-sm font-medium text-slate-500 max-w-sm mx-auto">{scanStatus.message}</p>
    </div>

    <div className="bg-white border border-slate-100 rounded-2xl p-5 w-full max-w-md shadow-sm text-center">
      <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 rounded-md text-[10px] font-black uppercase tracking-widest border border-emerald-100">
        {scanStatus.category}
      </span>
      <h3 className="text-xl font-bold text-slate-900 mt-2">{scanStatus.participant}</h3>
    </div>
  </div>
  )}

  {scanStatus.type === 'DENIED' && (
  <div className="w-full h-full bg-gradient-to-b from-red-50 to-white border border-red-100 rounded-3xl p-8 flex flex-col items-center justify-center space-y-6 shadow-sm animate-in fade-in zoom-in duration-300">
    <div className="relative">
      <div className="absolute inset-0 bg-red-500 blur-2xl opacity-20 rounded-full animate-pulse"></div>
      <div className="w-24 h-24 rounded-full bg-red-100 border-4 border-white shadow-sm flex items-center justify-center relative z-10">
        <ShieldAlert className="w-12 h-12 text-red-600" />
      </div>
    </div>
    
    <div className="text-center space-y-2">
      <h2 className="text-3xl font-black text-slate-900 tracking-tight">{scanStatus.title}</h2>
      <p className="text-sm font-medium text-slate-500 max-w-sm mx-auto">{scanStatus.message}</p>
    </div>

    <div className="bg-white border border-slate-100 rounded-2xl p-5 w-full max-w-md shadow-sm text-center">
      <span className="inline-block px-3 py-1 bg-slate-100 text-slate-600 rounded-md text-[10px] font-black uppercase tracking-widest border border-slate-200">
        {scanStatus.category}
      </span>
      <h3 className="text-xl font-bold text-slate-900 mt-2">{scanStatus.participant}</h3>
    </div>
  </div>
  )}

  {scanStatus.type === 'WARNING' && (
  <div className="w-full h-full bg-gradient-to-b from-amber-50 to-white border border-amber-100 rounded-3xl p-8 flex flex-col items-center justify-center space-y-6 shadow-sm animate-in fade-in zoom-in duration-300">
    <div className="relative">
      <div className="absolute inset-0 bg-amber-500 blur-2xl opacity-20 rounded-full animate-pulse"></div>
      <div className="w-24 h-24 rounded-full bg-amber-100 border-4 border-white shadow-sm flex items-center justify-center relative z-10">
        <AlertTriangle className="w-12 h-12 text-amber-600" />
      </div>
    </div>
    
    <div className="text-center space-y-2">
      <h2 className="text-3xl font-black text-slate-900 tracking-tight">{scanStatus.title}</h2>
      <p className="text-sm font-medium text-slate-500 max-w-sm mx-auto">{scanStatus.message}</p>
    </div>

    <div className="bg-white border border-slate-100 rounded-2xl p-5 w-full max-w-md shadow-sm text-center">
      <span className="inline-block px-3 py-1 bg-amber-50 text-amber-700 rounded-md text-[10px] font-black uppercase tracking-widest border border-amber-100">
        {scanStatus.category}
      </span>
      <h3 className="text-xl font-bold text-slate-900 mt-2">{scanStatus.participant}</h3>
    </div>
  </div>
  )}

  {!scanStatus.type && (
  <div className="w-full h-full border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50 flex flex-col justify-center items-center p-8 space-y-4">
  <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
    <QrCode className="w-10 h-10" />
  </div>
  <div className="text-center">
    <h3 className="text-lg font-bold text-slate-700">Skanerlash Kutilmoqda</h3>
    <p className="text-sm text-slate-500 mt-1 max-w-xs">
    QR kodni skanerlang yoki chap tomondagi test tugmalarini bosing
    </p>
  </div>
  </div>
  )}
  </div>
 </Card>
 </div>
 </div>
 );
}
