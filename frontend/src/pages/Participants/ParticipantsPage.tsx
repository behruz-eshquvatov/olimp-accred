import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  Upload,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Filter,
  UserCheck,
  ShieldAlert,
  QrCode,
} from 'lucide-react';
import api from '../../api/api';

import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import {
 Card,
 CardContent,
 CardHeader,
 CardTitle,
} from '../../components/ui/card';

export interface Participant {
 id: string;
 fullName: string;
 categoryId: string;
 category?: {
 id: string;
 name: string;
 code: string;
 color: string;
 };
 pinfl?: string;
 dob?: string;
 documentNum?: string;
 phone?: string;
 sportType?: string;
 region?: string;
 status?: string; // 'ACTIVE' | 'BLOCKED'
 createdAt?: string;
}

const mockParticipants: Participant[] = [
 {
 id: '1',
 fullName: 'Anvar Toshmatov',
 categoryId: '1',
 category: { id: '1', name: 'Sportchi (Athlete)', code: 'ATHLETE', color: '#3B82F6' },
 pinfl: '31204958390123',
 documentNum: 'AA1234567',
 phone: '+998901234567',
 sportType: 'Boks',
 region: 'Toshkent v.',
 status: 'ACTIVE',
 createdAt: '2026-07-22',
 },
 {
 id: '2',
 fullName: 'Dilshod Raximov',
 categoryId: '2',
 category: { id: '2', name: 'Murabbiy (Coach)', code: 'COACH', color: '#10B981' },
 pinfl: '31508928390199',
 documentNum: 'AB9876543',
 phone: '+998935551122',
 sportType: 'Dzyudo',
 region: 'Samarqand v.',
 status: 'ACTIVE',
 createdAt: '2026-07-23',
 },
 {
 id: '3',
 fullName: 'Elena Kim',
 categoryId: '4',
 category: { id: '4', name: 'Jurnalist (Media)', code: 'MEDIA', color: '#8B5CF6' },
 documentNum: 'AC5544332',
 phone: '+998977778899',
 region: 'Toshkent sh.',
 status: 'ACTIVE',
 createdAt: '2026-07-23',
 },
];

export default function ParticipantsPage() {
 const [participants, setParticipants] = useState<Participant[]>([]);
 const [categories, setCategories] = useState<any[]>([]);
 const [loading, setLoading] = useState(false);

 // Filters & Pagination
 const [search, setSearch] = useState('');
 const [selectedCategory, setSelectedCategory] = useState('');
 const [page, setPage] = useState(1);
 const [take, setTake] = useState(10);
 const [hasMore, setHasMore] = useState(true);

 // Modal States
 const [isAddModalOpen, setIsAddModalOpen] = useState(false);
 const [isImportModalOpen, setIsImportModalOpen] = useState(false);
 const [isBadgeModalOpen, setIsBadgeModalOpen] = useState(false);
 const [selectedParticipantForBadge, setSelectedParticipantForBadge] = useState<Participant | null>(null);
 const [isPrinting, setIsPrinting] = useState(false);

 // Add Participant Form State
 const [fullName, setFullName] = useState('');
 const [categoryId, setCategoryId] = useState('');
 const [pinfl, setPinfl] = useState('');
 const [documentNum, setDocumentNum] = useState('');
 const [phone, setPhone] = useState('');
 const [sportType, setSportType] = useState('');
 const [region, setRegion] = useState('');
 const [submitting, setSubmitting] = useState(false);

 // Import State
 const [selectedFile, setSelectedFile] = useState<File | null>(null);
 const [importing, setImporting] = useState(false);
 const [importResult, setImportResult] = useState<{ success?: boolean; count?: number; error?: string } | null>(null);

 useEffect(() => {
 fetchCategories();
 }, []);

 useEffect(() => {
 fetchParticipants();
 }, [page, take, selectedCategory, search]);

 const fetchCategories = async () => {
 try {
 const response = await api.get('/categories');
 const cats = response.data?.data || response.data || [];
 setCategories(cats);
 if (cats.length > 0 && !categoryId) {
 setCategoryId(cats[0].id);
 }
 } catch (err) {
 console.log('Failed to fetch categories');
 }
 };

 const fetchParticipants = async () => {
 setLoading(true);
 const skip = (page - 1) * take;
 try {
 const params: any = { skip, take };
 if (selectedCategory) params.categoryId = selectedCategory;
 if (search) params.search = search;

 const response = await api.get('/participants', { params });
 const data = response.data?.data || response.data || [];

 if (Array.isArray(data)) {
 setParticipants(data);
 setHasMore(data.length === take);
 } else {
 setParticipants(mockParticipants);
 }
 } catch (err) {
 console.log('Using mock participants list');
 setParticipants(mockParticipants);
 } finally {
 setLoading(false);
 }
 };

 const handleCreateParticipant = async (e: React.FormEvent) => {
 e.preventDefault();
 if (!fullName || !categoryId) return;

 setSubmitting(true);
 const payload = {
 fullName,
 categoryId,
 pinfl: pinfl || undefined,
 documentNum: documentNum || undefined,
 phone: phone || undefined,
 sportType: sportType || undefined,
 region: region || undefined,
 };

 try {
 await api.post('/participants', payload);
 fetchParticipants();
 setIsAddModalOpen(false);
 resetAddForm();
 } catch (err: any) {
 // Dev fallback for UI testing
 const selectedCat = categories.find((c) => c.id === categoryId);
 const newP: Participant = {
 id: String(Date.now()),
 fullName,
 categoryId,
 category: selectedCat,
 pinfl,
 documentNum,
 phone,
 sportType,
 region,
 status: 'ACTIVE',
 createdAt: new Date().toISOString().split('T')[0],
 };
 setParticipants((prev) => [newP, ...prev]);
 setIsAddModalOpen(false);
 resetAddForm();
 } finally {
 setSubmitting(false);
 }
 };

 const resetAddForm = () => {
 setFullName('');
 setPinfl('');
 setDocumentNum('');
 setPhone('');
 setSportType('');
 setRegion('');
 };

 const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
 if (e.target.files && e.target.files[0]) {
 setSelectedFile(e.target.files[0]);
 setImportResult(null);
 }
 };

 const handleImportSubmit = async (e: React.FormEvent) => {
 e.preventDefault();
 if (!selectedFile) return;

 setImporting(true);
 setImportResult(null);

 const formData = new FormData();
 formData.append('file', selectedFile);

 try {
 const response = await api.post('/participants/import', formData, {
 headers: { 'Content-Type': 'multipart/form-data' },
 });
 const importedCount = response.data?.imported ?? response.data?.count ?? 0;
 setImportResult({ success: true, count: importedCount });
 fetchParticipants();
 } catch (err: any) {
 setImportResult({
 success: false,
 error: err.response?.data?.message || err.message || 'Import operatsiyasida xatolik yuz berdi',
 });
 } finally {
 setImporting(false);
 }
 };

  const handlePrintPdf = async () => {
    if (!selectedParticipantForBadge) return;
    try {
      setIsPrinting(true);
      const response = await api.get(`/badges/${selectedParticipantForBadge.id}/badge-pdf`, {
        responseType: 'blob'
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      
      // Cleanup after a short delay
      setTimeout(() => window.URL.revokeObjectURL(url), 2000);
    } catch (err) {
      console.error("Failed to generate PDF", err);
      alert("PDF generatsiya qilishda xatolik yuz berdi");
    } finally {
      setIsPrinting(false);
    }
  };

 return (
 <div className="space-y-6">
 {/* Header section */}
 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
 <Users className="w-7 h-7 text-blue-600" />
 Ishtirokchilar va Import
 </h1>
 <p className="text-sm text-slate-500 mt-1">
 Sportchilar, murabbiylar, volontyorlar ro'yxati va Excel importi.
 </p>
 </div>
 <div className="flex flex-wrap items-center gap-3">
 <Button
 onClick={() => setIsImportModalOpen(true)}
 variant="outline"
 className="border-slate-300 text-slate-700 hover:bg-slate-100 :bg-slate-800 flex items-center gap-2"
 >
 <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
 Excel Import
 </Button>
 <Button
 onClick={() => setIsAddModalOpen(true)}
 className="bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm flex items-center gap-2"
 >
 <Plus className="w-4 h-4" />
 Yangi Ishtirokchi
 </Button>
 </div>
 </div>

 {/* Filter & Search Bar */}
 <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
 <div className="flex flex-1 flex-col sm:flex-row items-center gap-3 max-w-2xl">
 <div className="relative w-full sm:w-72">
 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
 <Input
 type="text"
 placeholder="F.I.Sh, PINFL yoki Hujjat..."
 value={search}
 onChange={(e) => {
 setSearch(e.target.value);
 setPage(1);
 }}
 className="pl-9 bg-white "
 />
 </div>

 <div className="flex items-center gap-2 w-full sm:w-60">
 <Filter className="w-4 h-4 text-slate-400 shrink-0" />
 <select
 value={selectedCategory}
 onChange={(e) => {
 setSelectedCategory(e.target.value);
 setPage(1);
 }}
 className="w-full h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
 >
 <option value="">Barcha Kategoriyalar</option>
 {categories.map((c) => (
 <option key={c.id} value={c.id}>
 {c.name} ({c.code})
 </option>
 ))}
 </select>
 </div>
 </div>

 <div className="text-xs text-slate-500 ">
 Sahifa hajmi:{' '}
 <select
 value={take}
 onChange={(e) => {
 setTake(Number(e.target.value));
 setPage(1);
 }}
 className="ml-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs"
 >
 <option value={10}>10</option>
 <option value={25}>25</option>
 <option value={50}>50</option>
 </select>
 </div>
 </div>

 {/* Participants Table Card */}
 <Card className="border-slate-200 shadow-sm overflow-hidden">
 <CardHeader className="py-4 bg-slate-50/50 border-b border-slate-200 ">
 <div className="flex items-center justify-between">
 <CardTitle className="text-base font-semibold text-slate-800 ">
 Ishtirokchilar Ro'yxati
 </CardTitle>
 <span className="text-xs font-normal text-slate-500">
 Ko'rsatilmoqda: {participants.length} ta yozuv
 </span>
 </div>
 </CardHeader>
 <CardContent className="p-0 overflow-x-auto">
 {loading ? (
 <div className="flex justify-center py-12">
 <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
 </div>
 ) : participants.length === 0 ? (
 <div className="text-center py-12 text-slate-500">
 <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
 <p>Ishtirokchilar topilmadi</p>
 </div>
 ) : (
 <table className="w-full text-sm text-left text-slate-600 ">
 <thead className="text-xs uppercase bg-slate-100 text-slate-700 font-semibold border-b border-slate-200 ">
 <tr>
 <th className="px-6 py-3.5">F.I.Sh</th>
 <th className="px-6 py-3.5">Kategoriya</th>
 <th className="px-6 py-3.5">PINFL / Hujjat №</th>
 <th className="px-6 py-3.5">Hudud / Sport</th>
 <th className="px-6 py-3.5">Holati</th>
 <th className="px-6 py-3.5 text-right">Sana</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-slate-200 ">
 {participants.map((p) => (
 <tr key={p.id} className="hover:bg-slate-50 :bg-slate-800/50 transition-colors">
 <td className="px-6 py-4 font-semibold text-slate-900 flex items-center gap-3">
 <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center text-xs">
 {p.fullName.charAt(0).toUpperCase()}
 </div>
 <div>
 <div>{p.fullName}</div>
 {p.phone && <div className="text-xs font-normal text-slate-400">{p.phone}</div>}
 </div>
 </td>
 <td className="px-6 py-4">
 {p.category ? (
 <span
 className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold text-white shadow-xs"
 style={{ backgroundColor: p.category.color || '#3B82F6' }}
 >
 {p.category.name} ({p.category.code})
 </span>
 ) : (
 <span className="text-xs text-slate-400">Belgilanmagan</span>
 )}
 </td>
 <td className="px-6 py-4 font-mono text-xs text-slate-600 ">
 <div>{p.pinfl || '-'}</div>
 <div className="text-[11px] text-slate-400">{p.documentNum}</div>
 </td>
 <td className="px-6 py-4 text-xs">
 <div className="font-medium text-slate-800 ">{p.region || '-'}</div>
 <div className="text-slate-400">{p.sportType}</div>
 </td>
 <td className="px-6 py-4">
 {p.status === 'BLOCKED' ? (
 <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-700 ">
 <ShieldAlert className="w-3 h-3" /> Bloklangan
 </span>
 ) : (
 <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-700 ">
 <UserCheck className="w-3 h-3" /> Faol
 </span>
 )}
 </td>
 <td className="px-6 py-4 text-right text-xs text-slate-400">
 <div className="flex items-center justify-end gap-2">
 <Button
 variant="outline"
 size="sm"
 className="h-8 px-2 text-xs flex items-center gap-1 border-blue-200 text-blue-600 hover:bg-blue-50 :bg-blue-950"
 onClick={() => {
 setSelectedParticipantForBadge(p);
 setIsBadgeModalOpen(true);
 }}
 title="Beldj Pechat Qilish / Predprosmotr"
 >
 <QrCode className="w-3.5 h-3.5" /> Badge
 </Button>
 <span>{p.createdAt ? p.createdAt.split('T')[0] : '-'}</span>
 </div>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 )}
 </CardContent>
 </Card>

 {/* Pagination Controls */}
 <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500">
 <div>
 Sahifa <span className="font-semibold text-slate-900 ">{page}</span>
 </div>
 <div className="flex items-center gap-2">
 <Button
 variant="outline"
 size="sm"
 onClick={() => setPage((p) => Math.max(1, p - 1))}
 disabled={page === 1}
 className="flex items-center gap-1 text-xs"
 >
 <ChevronLeft className="w-4 h-4" /> Oldingi
 </Button>
 <Button
 variant="outline"
 size="sm"
 onClick={() => setPage((p) => p + 1)}
 disabled={!hasMore || participants.length < take}
 className="flex items-center gap-1 text-xs"
 >
 Keyingi <ChevronRight className="w-4 h-4" />
 </Button>
 </div>
 </div>

 {/* 100x140 mm PRINTABLE BADGE PREVIEW MODAL */}
 {isBadgeModalOpen && selectedParticipantForBadge && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md overflow-y-auto">
 <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
 <div className="flex items-center justify-between border-b border-slate-100 pb-3">
 <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
 <QrCode className="w-5 h-5 text-blue-600" />
 Badge Predprosmotr (100x140 mm)
 </h3>
 <button
 onClick={() => setIsBadgeModalOpen(false)}
 className="text-slate-400 hover:text-slate-600 :text-slate-200 text-lg font-bold"
 >
 ✕
 </button>
 </div>

 {/* PHYSICAL BADGE LAYOUT (Proportional 100x140mm preview) */}
 <div className="flex justify-center py-2">
 <div
 className="w-[300px] h-[420px] bg-white rounded-xl shadow-xl border-2 border-slate-300 overflow-hidden flex flex-col justify-between relative text-slate-900 font-sans select-none"
 style={{ width: '300px', height: '420px' }}
 >
 {/* Lanyard Hole Mockup */}
 <div className="absolute top-2 left-1/2 -translate-x-1/2 w-12 h-2.5 bg-slate-300 rounded-full z-20" />

 {/* Header Banner */}
 <div className="bg-slate-900 text-white pt-6 pb-2 px-4 text-center z-10">
 <h4 className="text-xs font-black tracking-widest uppercase text-blue-400">PRESIDENT OLIMP 2026</h4>
 <p className="text-[10px] text-slate-300 font-medium">Akkreditatsiya Tizimi</p>
 </div>

 {/* Neon Category Banner (30mm) */}
 <div
 className="py-3 px-4 text-center text-white font-extrabold uppercase text-lg tracking-wider shadow-sm"
 style={{
 backgroundColor: selectedParticipantForBadge.category?.color || '#2563EB',
 }}
 >
 {selectedParticipantForBadge.category?.name || 'SPORTCHI'}
 </div>

 {/* Participant Photo & Details */}
 <div className="flex-1 flex flex-col items-center justify-center p-3 text-center space-y-2">
 <div className="w-20 h-24 rounded-lg bg-slate-200 border-2 border-slate-300 flex items-center justify-center text-slate-400 font-bold text-xs shadow-inner">
 FOTO 3x4
 </div>
 <div>
 <h3 className="text-base font-extrabold text-slate-900 leading-tight">
 {selectedParticipantForBadge.fullName}
 </h3>
 <p className="text-xs font-semibold text-slate-600">
 {selectedParticipantForBadge.region || 'Uzbekistan Team'}
 </p>
 {selectedParticipantForBadge.sportType && (
 <p className="text-[11px] text-blue-600 font-bold mt-0.5">
 {selectedParticipantForBadge.sportType}
 </p>
 )}
 </div>
 </div>

 {/* High Contrast 300DPI QR Code & ID Footer */}
 <div className="p-3 bg-slate-50 border-t border-slate-200 flex flex-col items-center justify-center">
 <div className="w-20 h-20 bg-white p-1.5 rounded border border-slate-300 shadow-xs flex items-center justify-center">
 <img
 src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(selectedParticipantForBadge.id)}`}
 alt="Badge QR Code"
 className="w-full h-full object-contain"
 />
 </div>
 <span className="font-mono text-[11px] font-bold text-slate-700 mt-1">
 ID: #{selectedParticipantForBadge.id.padStart(6, '0')}
 </span>
 </div>
 </div>
 </div>

 {/* Print Buttons */}
 <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 ">
  <Button variant="outline" onClick={() => setIsBadgeModalOpen(false)} disabled={isPrinting}>
  Yopish
  </Button>
  <Button
  className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
  onClick={handlePrintPdf}
  disabled={isPrinting}
  >
  {isPrinting ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>🛈</span>}
  PDF Chop etish
  </Button>
 </div>
 </div>
 </div>
 )}

 {/* Excel Import Modal */}
 {isImportModalOpen && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
 <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
 <div className="flex items-center justify-between border-b border-slate-100 pb-3">
 <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
 <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
 Excel / CSV faylidan Import qilish
 </h3>
 <button
 onClick={() => setIsImportModalOpen(false)}
 className="text-slate-400 hover:text-slate-600 :text-slate-200"
 >
 ✕
 </button>
 </div>

 {importResult?.success && (
 <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-md border border-emerald-200 flex items-center gap-2">
 <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
 <span>
 Muvaffaqiyatli import qilindi: <strong>{importResult.count}</strong> ta ishtirokchi!
 </span>
 </div>
 )}

 {importResult?.error && (
 <div className="p-3 bg-red-50 text-red-800 text-xs rounded-md border border-red-200 flex items-center gap-2">
 <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
 <span>{importResult.error}</span>
 </div>
 )}

 <form onSubmit={handleImportSubmit} className="space-y-4">
 <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-blue-500 transition-colors">
 <Upload className="w-10 h-10 mx-auto text-slate-400 mb-2" />
 <p className="text-sm font-medium text-slate-700 ">
 Excel (.xlsx, .xls) yoki CSV faylni tanlang
 </p>
 <p className="text-xs text-slate-400 mt-1">Ushbu ustunlar bo'lishi kerak: fullName, categoryId, pinfl, documentNum, phone, sportType, region</p>

 <input
 type="file"
 accept=".xlsx, .xls, .csv"
 onChange={handleFileChange}
 className="hidden"
 id="excelFileInput"
 />
 <label
 htmlFor="excelFileInput"
 className="mt-4 inline-flex items-center px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-semibold cursor-pointer"
 >
 Fayl Tanlash
 </label>
 {selectedFile && (
 <p className="text-xs font-semibold text-blue-600 mt-2">
 {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
 </p>
 )}
 </div>

 <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 ">
 <Button
 type="button"
 variant="outline"
 onClick={() => setIsImportModalOpen(false)}
 disabled={importing}
 >
 Yopish
 </Button>
 <Button
 type="submit"
 disabled={!selectedFile || importing}
 className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2"
 >
 {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
 Import qilish
 </Button>
 </div>
 </form>
 </div>
 </div>
 )}

 {/* Add Participant Modal */}
 {isAddModalOpen && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
 <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
 <div className="flex items-center justify-between border-b border-slate-100 pb-3">
 <h3 className="text-lg font-bold text-slate-900 ">Yangi Ishtirokchi Qo'shish</h3>
 <button
 onClick={() => setIsAddModalOpen(false)}
 className="text-slate-400 hover:text-slate-600 :text-slate-200"
 >
 ✕
 </button>
 </div>

 <form onSubmit={handleCreateParticipant} className="space-y-3">
 <div>
 <Label htmlFor="pFullName">F.I.Sh *</Label>
 <Input
 id="pFullName"
 placeholder="e.g. Alisher Navoiy"
 value={fullName}
 onChange={(e) => setFullName(e.target.value)}
 required
 />
 </div>

 <div>
 <Label htmlFor="pCategory">Kategoriya *</Label>
 <select
 id="pCategory"
 value={categoryId}
 onChange={(e) => setCategoryId(e.target.value)}
 className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:outline-none"
 required
 >
 {categories.map((c) => (
 <option key={c.id} value={c.id}>
 {c.name} ({c.code})
 </option>
 ))}
 </select>
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <Label htmlFor="pPinfl">PINFL</Label>
 <Input
 id="pPinfl"
 placeholder="14 ta raqam"
 value={pinfl}
 onChange={(e) => setPinfl(e.target.value)}
 />
 </div>
 <div>
 <Label htmlFor="pDoc">Hujjat №</Label>
 <Input
 id="pDoc"
 placeholder="Passport / ID"
 value={documentNum}
 onChange={(e) => setDocumentNum(e.target.value)}
 />
 </div>
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <Label htmlFor="pRegion">Hudud</Label>
 <Input
 id="pRegion"
 placeholder="e.g. Samarqand v."
 value={region}
 onChange={(e) => setRegion(e.target.value)}
 />
 </div>
 <div>
 <Label htmlFor="pSport">Sport Turi</Label>
 <Input
 id="pSport"
 placeholder="e.g. Kurash"
 value={sportType}
 onChange={(e) => setSportType(e.target.value)}
 />
 </div>
 </div>

 <div>
 <Label htmlFor="pPhone">Telefon</Label>
 <Input
 id="pPhone"
 placeholder="+998 90 123 45 67"
 value={phone}
 onChange={(e) => setPhone(e.target.value)}
 />
 </div>

 <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 ">
 <Button
 type="button"
 variant="outline"
 onClick={() => setIsAddModalOpen(false)}
 disabled={submitting}
 >
 Bekor qilish
 </Button>
 <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={submitting}>
 {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Saqlash'}
 </Button>
 </div>
 </form>
 </div>
 </div>
 )}
 </div>
 );
}

