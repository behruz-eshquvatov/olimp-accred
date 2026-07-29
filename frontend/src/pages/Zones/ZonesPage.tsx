import { useState, useEffect } from 'react';
import { Plus, Search, MapPin, CheckCircle, XCircle, Loader2, Pencil, Trash2, AlertTriangle } from 'lucide-react';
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

export interface Zone {
 id: string;
 name: string;
 code: string;
 description?: string;
 requiresCheckInOut: boolean;
 active: boolean;
 allowedCats?: any[];
 createdAt?: string;
}

export default function ZonesPage() {
 const [zones, setZones] = useState<Zone[]>([]);
 const [loading, setLoading] = useState(false);
 const [searchQuery, setSearchQuery] = useState('');
 const [isModalOpen, setIsModalOpen] = useState(false);
 const [submitting, setSubmitting] = useState(false);
 const [error, setError] = useState('');

 // Edit/Delete States
 const [isEditModalOpen, setIsEditModalOpen] = useState(false);
 const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
 const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
 const [isDeleting, setIsDeleting] = useState(false);

 // Form State
 const [name, setName] = useState('');
 const [code, setCode] = useState('');
 const [description, setDescription] = useState('');
 const [requiresCheckInOut, setRequiresCheckInOut] = useState(true);
 const [allowedCategoryIds, setAllowedCategoryIds] = useState<string[]>([]);
 const [availableCategories, setAvailableCategories] = useState<any[]>([]);

 useEffect(() => {
 fetchZones();
 fetchCategories();
 }, []);

 const fetchCategories = async () => {
 try {
 const response = await api.get('/categories');
 setAvailableCategories(response.data?.data || response.data || []);
 } catch (err) {
 console.log('Failed to fetch categories');
 }
 };

 const fetchZones = async () => {
 setLoading(true);
 try {
 const response = await api.get('/zones');
 if (response.data && Array.isArray(response.data)) {
 setZones(response.data);
 } else if (response.data?.data && Array.isArray(response.data.data)) {
 setZones(response.data.data);
 }
 } catch (err) {
 console.error('Failed to fetch zones from database:', err);
 setZones([]);
 } finally {
 setLoading(false);
 }
 };

 const handleCreateZone = async (e: React.FormEvent) => {
 e.preventDefault();
 setError('');

 if (!name || !code) {
 setError('Zone Name and Code are required');
 return;
 }

 setSubmitting(true);
 const newZoneData = {
 name,
 code: code.toUpperCase(),
 description,
 requiresCheckInOut,
 allowedCategoryIds,
 active: true,
 };

 try {
 await api.post('/zones', newZoneData);
 await fetchZones();
 setIsModalOpen(false);
 resetForm();
 } catch (err: any) {
 setError(err.response?.data?.message || 'Failed to create zone');
 } finally {
 setSubmitting(false);
 }
 };

 const handleEditZone = async (e: React.FormEvent) => {
 e.preventDefault();
 setError('');

 if (!selectedZone) return;
 if (!name || !code) {
 setError('Zone Name and Code are required');
 return;
 }

 setSubmitting(true);
 const updateData = {
 name,
 code: code.toUpperCase(),
 description,
 requiresCheckInOut,
 allowedCategoryIds,
 };

 try {
 await api.patch(`/zones/${selectedZone.id}`, updateData);
 await fetchZones();
 setIsEditModalOpen(false);
 resetForm();
 } catch (err: any) {
 setError(err.response?.data?.message || 'Failed to update zone');
 } finally {
 setSubmitting(false);
 }
 };

 const handleDeleteZone = async () => {
 if (!selectedZone) return;
 setIsDeleting(true);
 try {
 await api.delete(`/zones/${selectedZone.id}`);
 setZones(zones.filter((z) => z.id !== selectedZone.id));
 setIsDeleteModalOpen(false);
 setSelectedZone(null);
 } catch (err: any) {
 console.error('Failed to delete zone:', err);
 } finally {
 setIsDeleting(false);
 }
 };

 const openEditModal = (zone: Zone) => {
 setSelectedZone(zone);
 setName(zone.name);
 setCode(zone.code);
 setDescription(zone.description || '');
 setRequiresCheckInOut(zone.requiresCheckInOut);
 setAllowedCategoryIds(zone.allowedCats?.map(c => c.id) || []);
 setError('');
 setIsEditModalOpen(true);
 };

 const resetForm = () => {
 setName('');
 setCode('');
 setDescription('');
 setRequiresCheckInOut(true);
 setAllowedCategoryIds([]);
 setError('');
 setSelectedZone(null);
 };

 const filteredZones = zones.filter(
 (z) =>
 z.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
 z.code.toLowerCase().includes(searchQuery.toLowerCase())
 );

 return (
 <div className="space-y-6">
 {/* Header section */}
 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
 <MapPin className="w-7 h-7 text-blue-600" />
 Zone Management
 </h1>
 <p className="text-sm text-slate-500 mt-1">
 Configure physical access zones and check-in points for accreditation badges.
 </p>
 </div>
 <Button
 onClick={() => {
 resetForm();
 setIsModalOpen(true);
 }}
 className="bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm flex items-center gap-2"
 >
 <Plus className="w-4 h-4" />
 Add New Zone
 </Button>
 </div>

 {/* Search & Stats */}
 <div className="flex items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
 <div className="relative flex-1 max-w-md">
 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
 <Input
 type="text"
 placeholder="Search zones by name or code..."
 value={searchQuery}
 onChange={(e) => setSearchQuery(e.target.value)}
 className="pl-9 bg-white"
 />
 </div>
 <div className="text-sm text-slate-500 hidden sm:block">
 Total Zones: <span className="font-semibold text-slate-900">{zones.length}</span>
 </div>
 </div>

 {/* Zone Cards Grid */}
 {loading ? (
 <div className="flex justify-center py-12">
 <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
 </div>
 ) : (
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
 {filteredZones.map((zone) => (
 <Card key={zone.id} className="hover:shadow-md transition-shadow border-slate-200 relative group">
 <CardHeader className="pb-3">
 <div className="flex items-center justify-between">
 <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
 {zone.code}
 </span>
 <div className="flex items-center gap-2">
 <span className="flex items-center text-xs text-slate-500 mr-2">
 {zone.active ? (
 <span className="flex items-center text-emerald-600 gap-1 font-medium">
 <CheckCircle className="w-3.5 h-3.5" /> Active
 </span>
 ) : (
 <span className="flex items-center text-rose-500 gap-1 font-medium">
 <XCircle className="w-3.5 h-3.5" /> Inactive
 </span>
 )}
 </span>
 {/* Action Buttons */}
 <button
 onClick={() => openEditModal(zone)}
 className="text-slate-400 hover:text-blue-600 transition-colors"
 title="Edit Zone"
 >
 <Pencil className="w-4 h-4" />
 </button>
 <button
 onClick={() => {
 setSelectedZone(zone);
 setIsDeleteModalOpen(true);
 }}
 className="text-slate-400 hover:text-red-600 transition-colors"
 title="Delete Zone"
 >
 <Trash2 className="w-4 h-4" />
 </button>
 </div>
 </div>
 <CardTitle className="text-lg font-bold mt-2 pr-12">{zone.name}</CardTitle>
 <CardDescription className="text-xs text-slate-500 line-clamp-2 min-h-[2.5rem]">
 {zone.description || 'No description provided.'}
 </CardDescription>
 </CardHeader>
 <CardContent className="pt-0 text-xs text-slate-500 space-y-2 border-t border-slate-100 mt-2">
 <div className="flex justify-between items-center pt-3">
 <span>Access Protocol:</span>
 <span className="font-medium text-slate-700">
 {zone.requiresCheckInOut ? 'IN/OUT Tracking' : 'Entry Scan Only'}
 </span>
 </div>
 {zone.allowedCats && zone.allowedCats.length > 0 && (
 <div className="flex flex-col gap-1.5 pt-2">
 <span>Allowed Categories:</span>
 <div className="flex flex-wrap gap-1">
 {zone.allowedCats.map(cat => (
 <span key={cat.id} className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-medium">
 {cat.code || cat.name}
 </span>
 ))}
 </div>
 </div>
 )}
 </CardContent>
 </Card>
 ))}
 </div>
 )}

 {/* Add/Edit Zone Modal */}
 {(isModalOpen || isEditModalOpen) && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
 <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
 <div className="flex items-center justify-between border-b border-slate-100 pb-3">
 <h3 className="text-lg font-bold text-slate-900">
 {isEditModalOpen ? 'Edit Zone' : 'Create New Zone'}
 </h3>
 <button
 onClick={() => {
 setIsModalOpen(false);
 setIsEditModalOpen(false);
 resetForm();
 }}
 className="text-slate-400 hover:text-slate-600"
 >
 ✕
 </button>
 </div>

 {error && (
 <div className="p-3 bg-red-50 text-red-700 text-xs rounded-md border border-red-200">
 {error}
 </div>
 )}

 <form onSubmit={isEditModalOpen ? handleEditZone : handleCreateZone} className="space-y-4">
 <div className="space-y-1">
 <Label htmlFor="zoneName">Zone Name *</Label>
 <Input
 id="zoneName"
 placeholder="e.g. VIP Lounge"
 value={name}
 onChange={(e) => setName(e.target.value)}
 disabled={submitting}
 />
 </div>

 <div className="space-y-1">
 <Label htmlFor="zoneCode">Zone Code *</Label>
 <Input
 id="zoneCode"
 placeholder="e.g. VIP"
 value={code}
 onChange={(e) => setCode(e.target.value)}
 disabled={submitting}
 />
 </div>

 <div className="space-y-1">
 <Label htmlFor="zoneDesc">Description</Label>
 <Input
 id="zoneDesc"
 placeholder="Optional brief description"
 value={description}
 onChange={(e) => setDescription(e.target.value)}
 disabled={submitting}
 />
 </div>

 <div className="flex items-center gap-3 pt-2">
 <input
 type="checkbox"
 id="checkInOut"
 checked={requiresCheckInOut}
 onChange={(e) => setRequiresCheckInOut(e.target.checked)}
 className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
 />
 <Label htmlFor="checkInOut" className="text-sm font-normal cursor-pointer">
 Require Check-In / Check-Out Tracking
 </Label>
 </div>

 <div className="space-y-1.5 pt-2">
 <Label>Allowed Categories</Label>
 <div className="flex flex-wrap gap-2 pt-1">
 {availableCategories.map((cat) => (
 <button
 type="button"
 key={cat.id}
 onClick={() => {
 setAllowedCategoryIds((prev) =>
 prev.includes(cat.id)
 ? prev.filter((id) => id !== cat.id)
 : [...prev, cat.id]
 );
 }}
 className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors ${
 allowedCategoryIds.includes(cat.id)
 ? 'bg-blue-600 text-white border-blue-600'
 : 'bg-slate-50 text-slate-700 border-slate-200'
 }`}
 >
 {cat.name} ({cat.code})
 </button>
 ))}
 {availableCategories.length === 0 && (
 <span className="text-xs text-slate-500">No categories found. Create some first!</span>
 )}
 </div>
 </div>

 <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
 <Button
 type="button"
 variant="outline"
 onClick={() => {
 setIsModalOpen(false);
 setIsEditModalOpen(false);
 resetForm();
 }}
 disabled={submitting}
 >
 Cancel
 </Button>
 <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={submitting}>
 {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : isEditModalOpen ? 'Update Zone' : 'Save Zone'}
 </Button>
 </div>
 </form>
 </div>
 </div>
 )}

 {/* Delete Confirmation Modal */}
 {isDeleteModalOpen && selectedZone && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
 <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-center">
 <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
 <AlertTriangle className="w-6 h-6 text-red-600" />
 </div>
 <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Zone</h3>
 <p className="text-sm text-slate-500 mb-6">
 Are you sure you want to delete <strong>{selectedZone.name}</strong>? This will also remove all historical access logs associated with this zone. This action cannot be undone.
 </p>
 <div className="flex gap-3 justify-center">
 <Button
 variant="outline"
 onClick={() => {
 setIsDeleteModalOpen(false);
 setSelectedZone(null);
 }}
 disabled={isDeleting}
 >
 Cancel
 </Button>
 <Button
 variant="destructive"
 onClick={handleDeleteZone}
 disabled={isDeleting}
 className="bg-red-600 hover:bg-red-700 text-white"
 >
 {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete'}
 </Button>
 </div>
 </div>
 </div>
 )}
 </div>
 );
}
