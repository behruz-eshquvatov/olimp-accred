import { useState, useEffect } from 'react';
import { Plus, Search, Tag, Utensils, ShieldCheck, Loader2, Edit, Trash2 } from 'lucide-react';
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

const COLORS = [
  '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899', '#EF4444', '#06B6D4', '#14B8A6', '#6366F1'
];

export default function CategoriesPage() {
 const [categories, setCategories] = useState<Category[]>([]);
 const [loading, setLoading] = useState(false);
 const [searchQuery, setSearchQuery] = useState('');
 const [isModalOpen, setIsModalOpen] = useState(false);
 const [submitting, setSubmitting] = useState(false);
 const [error, setError] = useState('');

 // Form State
 const [id, setId] = useState('');
 const [name, setName] = useState('');
 const [code, setCode] = useState('');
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
 console.error('Failed to fetch categories from database:', err);
 setCategories([]);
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

 const handleOpenModal = (cat?: Category) => {
   if (cat) {
     setId(cat.id);
     setName(cat.name);
     setCode(cat.code);
     setMealAccess(cat.mealAccess);
     const zIds = (cat.allowedZones || cat.zones || []).map((z: any) => z.id || z);
     setSelectedZones(zIds);
   } else {
     resetForm();
   }
   setIsModalOpen(true);
 };

 const handleSaveCategory = async (e: React.FormEvent) => {
 e.preventDefault();
 setError('');

 if (!name || !code) {
 setError('Category Name and Code are required');
 return;
 }

 setSubmitting(true);
 const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
 const newCategoryData = {
 name,
 code: code.toUpperCase(),
 mealAccess,
 allowedZones: selectedZones,
 };

 try {
   if (id) {
     await api.put(`/categories/${id}`, newCategoryData);
   } else {
     await api.post('/categories', { ...newCategoryData, color: randomColor });
   }
   fetchCategories();
 } catch (err: any) {
   setError(err.response?.data?.message || 'Failed to save category');
 } finally {
   if (!error) {
     setSubmitting(false);
     setIsModalOpen(false);
     resetForm();
   }
 }
 };

 const handleDeleteCategory = async (id: string) => {
   if (!confirm('Are you sure you want to delete this category?')) return;
   try {
     await api.delete(`/categories/${id}`);
     fetchCategories();
   } catch (err: any) {
     alert(err.response?.data?.message || 'Failed to delete category');
   }
 };

 const resetForm = () => {
 setId('');
 setName('');
 setCode('');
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
 onClick={() => handleOpenModal()}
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
 ) : filteredCategories.length === 0 ? (
 <div className="text-center py-12 text-slate-500 bg-white/50 rounded-xl border border-slate-200">
 <p className="font-semibold">No badge categories found in database</p>
 <p className="text-xs text-slate-400 mt-1">Create a category using the button above.</p>
 </div>
 ) : (
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
 {filteredCategories.map((cat) => (
 <Card key={cat.id} className="hover:shadow-md transition-shadow border-slate-200 relative group overflow-hidden">
 <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity z-10">
   <button onClick={() => handleOpenModal(cat)} className="p-1.5 text-blue-600 hover:bg-blue-50 bg-white rounded-md border border-slate-200 shadow-sm"><Edit className="w-3.5 h-3.5" /></button>
   <button onClick={() => handleDeleteCategory(cat.id)} className="p-1.5 text-red-600 hover:bg-red-50 bg-white rounded-md border border-slate-200 shadow-sm"><Trash2 className="w-3.5 h-3.5" /></button>
 </div>
 <CardHeader className="pb-3 pt-4">
 <div className="flex items-center justify-between">
 <span
 className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold text-slate-700 bg-slate-100 border border-slate-200"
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
 {z.code || z.name || z}
 </span>
 ))}
 </div>
 </div>
 </CardContent>
 </Card>
 ))}
 </div>
 )}

 {/* Add/Edit Category Modal */}
 {isModalOpen && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
 <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
 <div className="flex items-center justify-between border-b border-slate-100 pb-3">
 <h3 className="text-lg font-bold text-slate-900 ">{id ? 'Edit Category' : 'Create Category'}</h3>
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

 <form onSubmit={handleSaveCategory} className="space-y-4">
 <div className="space-y-1">
 <Label htmlFor="catName">Category Name *</Label>
 <Input
 id="catName"
 placeholder="e.g. Athlete / VIP"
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
