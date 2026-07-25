import { useState, useEffect } from 'react';
import { Plus, Search, Tag, Utensils, ShieldCheck, Loader2 } from 'lucide-react';
import api from '../../api/api';

import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import {
 Card,
 CardContent,
 CardDescription,
 CardHeader,
 CardTitle,
} from '../../components/ui/card';

export interface Category {
 id: string;
 name: string;
 code: string;
 color: string;
 mealAccess: boolean;
 allowedZones?: any[];
 zones?: any[];
}

const initialCategories: Category[] = [
 {
 id: '1',
 name: 'Sportchi (Athlete)',
 code: 'ATHLETE',
 color: '#3B82F6', // Blue
 mealAccess: true,
 allowedZones: ['MPC', 'ARENA-A', 'REST'],
 },
 {
 id: '2',
 name: 'Murabbiy (Coach)',
 code: 'COACH',
 color: '#10B981', // Green
 mealAccess: true,
 allowedZones: ['MPC', 'ARENA-A', 'REST', 'VIP'],
 },
 {
 id: '3',
 name: 'VIP Guest',
 code: 'VIP',
 color: '#F59E0B', // Amber
 mealAccess: true,
 allowedZones: ['VIP', 'MPC', 'REST'],
 },
 {
 id: '4',
 name: 'Jurnalist (Media)',
 code: 'MEDIA',
 color: '#8B5CF6', // Purple
 mealAccess: false,
 allowedZones: ['MPC'],
 },
];

// availableZoneOptions is replaced by dynamic fetch

export default function CategoriesPage() {
 const [categories, setCategories] = useState<Category[]>(initialCategories);
 const [loading, setLoading] = useState(false);
 const [searchQuery, setSearchQuery] = useState('');
 const [isModalOpen, setIsModalOpen] = useState(false);
 const [submitting, setSubmitting] = useState(false);
 const [error, setError] = useState('');

 // Form State
 const [name, setName] = useState('');
 const [code, setCode] = useState('');
 const [color, setColor] = useState('#3B82F6');
 const [mealAccess, setMealAccess] = useState(true);
 const [selectedZones, setSelectedZones] = useState<string[]>([]);
 const [availableZones, setAvailableZones] = useState<any[]>([]);

 useEffect(() => {
 fetchCategories();
 fetchZones();
 }, []);

 const fetchZones = async () => {
 try {
 const response = await api.get('/zones');
 setAvailableZones(response.data?.data || response.data || []);
 } catch (err) {
 console.log('Failed to fetch zones');
 }
 };

 const fetchCategories = async () => {
 setLoading(true);
 try {
 const response = await api.get('/categories');
 if (response.data && Array.isArray(response.data)) {
 setCategories(response.data);
 } else if (response.data?.data && Array.isArray(response.data.data)) {
 setCategories(response.data.data);
 }
 } catch (err) {
 console.log('Using default mock categories list');
 } finally {
 setLoading(false);
 }
 };

 const toggleZoneSelection = (zoneCode: string) => {
 setSelectedZones((prev) =>
 prev.includes(zoneCode)
 ? prev.filter((z) => z !== zoneCode)
 : [...prev, zoneCode]
 );
 };

 const handleCreateCategory = async (e: React.FormEvent) => {
 e.preventDefault();
 setError('');

 if (!name || !code) {
 setError('Category Name and Code are required');
 return;
 }

 setSubmitting(true);
 const newCategoryData = {
 name,
 code: code.toUpperCase(),
 color,
 mealAccess,
 allowedZones: selectedZones,
 };

 try {
 const response = await api.post('/categories', newCategoryData);
 const created = response.data?.category || response.data?.data || response.data;
 setCategories((prev) => [
 {
 id: created.id || String(Date.now()),
 name: created.name || name,
 code: created.code || code.toUpperCase(),
 color: created.color || color,
 mealAccess: created.mealAccess ?? mealAccess,
 allowedZones: created.allowedZones || selectedZones,
 },
 ...prev,
 ]);
 } catch (err: any) {
 // Fallback for UI testing
 setCategories((prev) => [
 {
 id: String(Date.now()),
 name,
 code: code.toUpperCase(),
 color,
 mealAccess,
 allowedZones: selectedZones,
 },
 ...prev,
 ]);
 } finally {
 setSubmitting(false);
 setIsModalOpen(false);
 resetForm();
 }
 };

 const resetForm = () => {
 setName('');
 setCode('');
 setColor('#3B82F6');
 setMealAccess(true);
 setSelectedZones([]);
 setError('');
 };

 const filteredCategories = categories.filter(
 (c) =>
 c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
 c.code.toLowerCase().includes(searchQuery.toLowerCase())
 );

 return (
 <div className="space-y-6">
 {/* Header section */}
 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
 <Tag className="w-7 h-7 text-blue-600" />
 Accreditation Categories
 </h1>
 <p className="text-sm text-slate-500 mt-1">
 Manage badge categories, color coding, meal privileges, and zone permissions.
 </p>
 </div>
 <Button
 onClick={() => setIsModalOpen(true)}
 className="bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm flex items-center gap-2"
 >
 <Plus className="w-4 h-4" />
 Add Category
 </Button>
 </div>

 {/* Search Bar */}
 <div className="flex items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 ">
 <div className="relative flex-1 max-w-md">
 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
 <Input
 type="text"
 placeholder="Search category by name or code..."
 value={searchQuery}
 onChange={(e) => setSearchQuery(e.target.value)}
 className="pl-9 bg-white "
 />
 </div>
 <div className="text-sm text-slate-500 hidden sm:block">
 Total Categories: <span className="font-semibold text-slate-900 ">{categories.length}</span>
 </div>
 </div>

 {/* Categories Grid */}
 {loading ? (
 <div className="flex justify-center py-12">
 <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
 </div>
 ) : (
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
 {filteredCategories.map((cat) => (
 <Card key={cat.id} className="hover:shadow-md transition-shadow border-slate-200 ">
 <CardHeader className="pb-3">
 <div className="flex items-center justify-between">
 <span
 className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold text-white shadow-sm"
 style={{ backgroundColor: cat.color }}
 >
 {cat.code}
 </span>
 <span className="flex items-center text-xs font-medium">
 {cat.mealAccess ? (
 <span className="flex items-center text-emerald-600 gap-1 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 ">
 <Utensils className="w-3.5 h-3.5" /> Meal Allowed
 </span>
 ) : (
 <span className="text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
 No Meals
 </span>
 )}
 </span>
 </div>
 <CardTitle className="text-lg font-bold mt-2">{cat.name}</CardTitle>
 <CardDescription className="text-xs text-slate-500">
 Accreditation Category Type
 </CardDescription>
 </CardHeader>
 <CardContent className="pt-0 text-xs text-slate-500 space-y-3 border-t border-slate-100 mt-2">
 <div className="pt-3">
 <span className="font-semibold text-slate-700 flex items-center gap-1 mb-1.5">
 <ShieldCheck className="w-3.5 h-3.5 text-blue-500" /> Allowed Zones:
 </span>
 <div className="flex flex-wrap gap-1.5">
 {(cat.allowedZones || cat.zones || []).map((z: any) => (
 <span
 key={z.id || z}
 className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-medium"
 >
 {z.code || z}
 </span>
 ))}
 </div>
 </div>
 </CardContent>
 </Card>
 ))}
 </div>
 )}

 {/* Add Category Modal */}
 {isModalOpen && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
 <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
 <div className="flex items-center justify-between border-b border-slate-100 pb-3">
 <h3 className="text-lg font-bold text-slate-900 ">Create Category</h3>
 <button
 onClick={() => setIsModalOpen(false)}
 className="text-slate-400 hover:text-slate-600 :text-slate-200"
 >
 ✕
 </button>
 </div>

 {error && (
 <div className="p-3 bg-red-50 text-red-700 text-xs rounded-md border border-red-200">
 {error}
 </div>
 )}

 <form onSubmit={handleCreateCategory} className="space-y-4">
 <div className="space-y-1">
 <Label htmlFor="catName">Category Name *</Label>
 <Input
 id="catName"
 placeholder="e.g. Sportchi / Athlete"
 value={name}
 onChange={(e) => setName(e.target.value)}
 disabled={submitting}
 />
 </div>

 <div className="space-y-1">
 <Label htmlFor="catCode">Category Code *</Label>
 <Input
 id="catCode"
 placeholder="e.g. ATHLETE"
 value={code}
 onChange={(e) => setCode(e.target.value)}
 disabled={submitting}
 />
 </div>

 <div className="space-y-1">
 <Label htmlFor="catColor">Badge Theme Color</Label>
 <div className="flex items-center gap-3">
 <input
 type="color"
 id="catColor"
 value={color}
 onChange={(e) => setColor(e.target.value)}
 className="h-9 w-14 rounded border border-slate-300 cursor-pointer"
 />
 <Input
 type="text"
 value={color}
 onChange={(e) => setColor(e.target.value)}
 className="font-mono text-sm"
 />
 </div>
 </div>

 <div className="flex items-center gap-3 pt-1">
 <input
 type="checkbox"
 id="mealAccess"
 checked={mealAccess}
 onChange={(e) => setMealAccess(e.target.checked)}
 className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
 />
 <Label htmlFor="mealAccess" className="text-sm font-normal cursor-pointer">
 Allow Dining & Meal Privilege Access 🍲
 </Label>
 </div>

 <div className="space-y-1.5 pt-2">
 <Label>Allowed Access Zones</Label>
 <div className="flex flex-wrap gap-2 pt-1">
 {availableZones.map((z) => (
 <button
 type="button"
 key={z.id}
 onClick={() => toggleZoneSelection(z.id)}
 className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors ${
 selectedZones.includes(z.id)
 ? 'bg-blue-600 text-white border-blue-600'
 : 'bg-slate-50 text-slate-700 border-slate-200 '
 }`}
 >
 {z.code || z.name}
 </button>
 ))}
 {availableZones.length === 0 && (
 <span className="text-xs text-slate-500">No zones found. Create zones first!</span>
 )}
 </div>
 </div>

 <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 ">
 <Button
 type="button"
 variant="outline"
 onClick={() => setIsModalOpen(false)}
 disabled={submitting}
 >
 Cancel
 </Button>
 <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={submitting}>
 {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Category'}
 </Button>
 </div>
 </form>
 </div>
 </div>
 )}
 </div>
 );
}
