import React, { useState } from 'react';
import {
 Settings,
 Shield,
 Clock,
 Database,
 Lock,
 Globe,
 Bell,
 Save,
 CheckCircle,
 Key,
 Users,
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';

export default function SettingsPage() {
 const [saved, setSaved] = useState(false);

 // Form State
 const [eventName, setEventName] = useState('President Olimp 2026');
 const [syncInterval, setSyncInterval] = useState('5');
 const [mealStrictRule, setMealStrictRule] = useState(true);
 const [qrTokenEncryption, setQrTokenEncryption] = useState('HMAC-SHA256');

 const handleSave = (e: React.FormEvent) => {
 e.preventDefault();
 setSaved(true);
 setTimeout(() => setSaved(false), 2000);
 };

 return (
 <div className="space-y-6 text-slate-900 max-w-5xl">
 {/* Header */}
 <div className="flex items-center justify-between border-b border-slate-200 pb-5">
 <div>
 <h1 className="text-2xl font-bold tracking-tight font-heading text-slate-900 flex items-center gap-2">
 <Settings className="w-6 h-6 text-blue-600" />
 Tizim Sozlamalari (System Settings)
 </h1>
 <p className="text-sm text-slate-500 mt-1">
 RBAC huquqlari, ovqatlanish jadvallari, offline sinxronizatsiya va xavfsizlik konfiguratsiyasi
 </p>
 </div>
 {saved && (
 <div className="px-3 py-1.5 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold flex items-center gap-1.5">
 <CheckCircle className="w-4 h-4 text-emerald-600" /> Sozlamalar saqlandi!
 </div>
 )}
 </div>

 <form onSubmit={handleSave} className="space-y-6">
 {/* Event & System Identity */}
 <Card className="border border-slate-200 shadow-sm bg-white ">
 <CardHeader className="border-b border-slate-100 ">
 <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
 <Globe className="w-5 h-5 text-blue-600" />
 Tadbir va Umumiylar
 </CardTitle>
 </CardHeader>
 <CardContent className="p-6 space-y-4">
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <Label htmlFor="eventName">Tadbir Nomi *</Label>
 <Input
 id="eventName"
 value={eventName}
 onChange={(e) => setEventName(e.target.value)}
 className="mt-1"
 required
 />
 </div>
 <div>
 <Label htmlFor="syncInterval">Offline Auto-Sync Interval (daqiqa)</Label>
 <Input
 id="syncInterval"
 type="number"
 value={syncInterval}
 onChange={(e) => setSyncInterval(e.target.value)}
 className="mt-1"
 />
 </div>
 </div>
 </CardContent>
 </Card>

 {/* Meal Schedule & Strict Rules */}
 <Card className="border border-slate-200 shadow-sm bg-white ">
 <CardHeader className="border-b border-slate-100 ">
 <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
 <Clock className="w-5 h-5 text-amber-600" />
 Ovqatlanish Nazorati (Meal Control Rules)
 </CardTitle>
 </CardHeader>
 <CardContent className="p-6 space-y-4">
 <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200 ">
 <div>
 <h4 className="font-bold text-sm text-slate-900 ">Strict 1-Meal-Per-Day Rule (Qat'iy 1 marta cheklov)</h4>
 <p className="text-xs text-slate-500 mt-0.5">
 Bir ishtirokchi bir ovqat тури учун кунига фақат бир марта QR сканерлай олади. Иккинчи уринишда рад этилади.
 </p>
 </div>
 <input
 type="checkbox"
 checked={mealStrictRule}
 onChange={(e) => setMealStrictRule(e.target.checked)}
 className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
 />
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
 <div className="p-3 border border-slate-200 rounded-lg space-y-2">
 <span className="font-bold text-xs text-blue-600">Nonushta (Breakfast)</span>
 <div className="text-xs text-slate-500 font-mono">07:00 – 10:00</div>
 </div>
 <div className="p-3 border border-slate-200 rounded-lg space-y-2">
 <span className="font-bold text-xs text-emerald-600">Tushlik (Lunch)</span>
 <div className="text-xs text-slate-500 font-mono">12:00 – 15:00</div>
 </div>
 <div className="p-3 border border-slate-200 rounded-lg space-y-2">
 <span className="font-bold text-xs text-violet-600">Kechki Ovqat (Dinner)</span>
 <div className="text-xs text-slate-500 font-mono">18:00 – 21:00</div>
 </div>
 </div>
 </CardContent>
 </Card>

 {/* Security & Anti-Counterfeit */}
 <Card className="border border-slate-200 shadow-sm bg-white ">
 <CardHeader className="border-b border-slate-100 ">
 <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
 <Shield className="w-5 h-5 text-emerald-600" />
 Xavfsizlik & QR Shifrlash
 </CardTitle>
 </CardHeader>
 <CardContent className="p-6 space-y-4">
 <div>
 <Label htmlFor="qrEnc">QR Kod Token Shifrlash Algoritmi</Label>
 <select
 id="qrEnc"
 value={qrTokenEncryption}
 onChange={(e) => setQrTokenEncryption(e.target.value)}
 className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm mt-1 focus:outline-none"
 >
 <option value="HMAC-SHA256">HMAC-SHA256 Signed Token (Tavsiya etiladi)</option>
 <option value="AES-256">AES-256 Encrypted Payload</option>
 <option value="JWT">JWT Bearer Signed Signature</option>
 </select>
 <p className="text-xs text-slate-500 mt-1">
 QR kod tarkibida shaxsiy ochiq ma'lumotlar saqlanmaydi — faqat shifrlangan raqamli token.
 </p>
 </div>
 </CardContent>
 </Card>

 {/* Action Button */}
 <div className="flex justify-end pt-2">
 <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 px-8 rounded-lg flex items-center gap-2 shadow-md">
 <Save className="w-4 h-4" /> Sozlamalarni Saqlash
 </Button>
 </div>
 </form>
 </div>
 );
}
