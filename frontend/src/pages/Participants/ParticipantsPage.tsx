import React, { useState, useEffect } from "react";
import {
<<<<<<< HEAD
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
=======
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
  Edit,
  Trash2,
  Ban,
  Check,
  ArrowUpDown,
} from "lucide-react";
import api from "../../api/api";
import { getCategoryBadgeStyle } from "../../lib/utils";
import logo from "../../assets/logo.png";
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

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

export default function ParticipantsPage() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [page, setPage] = useState(1);
  const [take, setTake] = useState(10);
  const [hasMore, setHasMore] = useState(true);

  // Sorting
  const [sortConfig, setSortConfig] = useState<{ key: keyof Participant; direction: 'asc' | 'desc' } | null>(null);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isBadgeModalOpen, setIsBadgeModalOpen] = useState(false);
  const [selectedParticipantForBadge, setSelectedParticipantForBadge] =
    useState<Participant | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);

  // Edit / Delete States
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedParticipantForEdit, setSelectedParticipantForEdit] = useState<Participant | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedParticipantForDelete, setSelectedParticipantForDelete] = useState<Participant | null>(null);
  const [statusLoadingMap, setStatusLoadingMap] = useState<Record<string, boolean>>({});

  // Add Participant Form State
  const [fullName, setFullName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [pinfl, setPinfl] = useState("");
  const [documentNum, setDocumentNum] = useState("");
  const [phone, setPhone] = useState("");
  const [sportType, setSportType] = useState("");
  const [region, setRegion] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Import State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{
    success?: boolean;
    count?: number;
    error?: string;
  } | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchParticipants();
  }, [page, take, selectedCategory, search]);

  const fetchCategories = async () => {
    try {
      const response = await api.get("/categories");
      const cats = response.data?.data || response.data || [];
      setCategories(cats);
      if (cats.length > 0 && !categoryId) {
        setCategoryId(cats[0].id);
      }
    } catch (err) {
      console.log("Failed to fetch categories");
    }
  };

  const fetchParticipants = async () => {
    setLoading(true);
    const skip = (page - 1) * take;
    try {
      const params: any = { skip, take };
      if (selectedCategory) params.categoryId = selectedCategory;
      if (search) params.search = search;

      const response = await api.get("/participants", { params });
      const data = response.data?.data || response.data || [];

      if (Array.isArray(data)) {
        setParticipants(data);
        setHasMore(data.length === take);
      } else {
        setParticipants([]);
      }
    } catch (err) {
      console.error("Failed to fetch participants from database:", err);
      setParticipants([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (key: keyof Participant) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedParticipants = [...participants].sort((a, b) => {
    if (!sortConfig) return 0;
    
    let aVal: any = a[sortConfig.key];
    let bVal: any = b[sortConfig.key];

    if (sortConfig.key === 'categoryId') {
      aVal = a.category?.name || '';
      bVal = b.category?.name || '';
    }

    if (aVal === undefined || aVal === null) aVal = '';
    if (bVal === undefined || bVal === null) bVal = '';

    if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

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
      await api.post("/participants", payload);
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
        status: "ACTIVE",
        createdAt: new Date().toISOString().split("T")[0],
      };
      setParticipants((prev) => [newP, ...prev]);
      setIsAddModalOpen(false);
      resetAddForm();
    } finally {
      setSubmitting(false);
    }
  };

  const resetAddForm = () => {
    setFullName("");
    setPinfl("");
    setDocumentNum("");
    setPhone("");
    setSportType("");
    setRegion("");
  };

  const openEditModal = (p: Participant) => {
    setSelectedParticipantForEdit(p);
    setFullName(p.fullName);
    setCategoryId(p.categoryId);
    setPinfl(p.pinfl || "");
    setDocumentNum(p.documentNum || "");
    setPhone(p.phone || "");
    setSportType(p.sportType || "");
    setRegion(p.region || "");
    setIsEditModalOpen(true);
  };

  const handleEditParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParticipantForEdit || !fullName || !categoryId) return;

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
      await api.patch(`/participants/${selectedParticipantForEdit.id}`, payload);
      fetchParticipants();
      setIsEditModalOpen(false);
      setSelectedParticipantForEdit(null);
      resetAddForm();
    } catch (err: any) {
      console.error("Failed to edit participant", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (p: Participant) => {
    setStatusLoadingMap(prev => ({ ...prev, [p.id]: true }));
    const newStatus = p.status === 'BLOCKED' ? 'ACTIVE' : 'BLOCKED';
    try {
      await api.patch(`/participants/${p.id}`, { status: newStatus });
      fetchParticipants();
    } catch (err) {
      console.error("Failed to toggle status", err);
    } finally {
      setStatusLoadingMap(prev => ({ ...prev, [p.id]: false }));
    }
  };

  const handleDeleteParticipant = async () => {
    if (!selectedParticipantForDelete) return;
    setSubmitting(true);
    try {
      await api.delete(`/participants/${selectedParticipantForDelete.id}`);
      fetchParticipants();
      setIsDeleteDialogOpen(false);
      setSelectedParticipantForDelete(null);
    } catch (err) {
      console.error("Failed to delete participant", err);
      alert("Failed to delete. They might have logs associated with them that cannot be deleted.");
    } finally {
      setSubmitting(false);
    }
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
    formData.append("file", selectedFile);

    try {
      const response = await api.post("/participants/import", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const importedCount =
        response.data?.imported ?? response.data?.count ?? 0;
      setImportResult({ success: true, count: importedCount });
      fetchParticipants();
    } catch (err: any) {
      setImportResult({
        success: false,
        error:
          err.response?.data?.message ||
          err.message ||
          "Error occurred during import operation",
      });
    } finally {
      setImporting(false);
    }
  };

  const handlePrintPdf = async () => {
    if (!selectedParticipantForBadge) return;
    try {
      setIsPrinting(true);
      const response = await api.get(
        `/badges/${selectedParticipantForBadge.id}/badge-pdf`,
        {
          responseType: "blob",
        },
      );
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "_blank");

      // Cleanup after a short delay
      setTimeout(() => window.URL.revokeObjectURL(url), 2000);
    } catch (err) {
      console.error("Failed to generate PDF", err);
      alert("Error generating PDF");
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
            Participants & Excel Import
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            List of athletes, coaches, volunteers, and Excel import.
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
            Add Participant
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
              placeholder="Name, PINFL or Document..."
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
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs text-slate-500 ">
          Page size:{" "}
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
        <CardHeader className="pt-2.5 pb-3.5 px-8 sm:px-10 bg-slate-50/50 border-b border-slate-200 ">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold text-slate-800 ">
              Participants List
            </CardTitle>
            <span className="text-xs font-normal text-slate-500">
              Showing: {participants.length} records
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-sm text-left text-slate-600 ">
                <thead className="text-xs uppercase bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="pl-8 sm:pl-10 pr-6 py-3.5 cursor-pointer hover:bg-slate-200 transition-colors" onClick={() => handleSort('fullName')}>
                      <div className="flex items-center gap-1">Full Name <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                    </th>
                    <th className="px-6 py-3.5 cursor-pointer hover:bg-slate-200 transition-colors" onClick={() => handleSort('categoryId')}>
                      <div className="flex items-center gap-1">Category <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                    </th>
                    <th className="px-6 py-3.5">PINFL / Doc №</th>
                    <th className="px-6 py-3.5">Region / Sport</th>
                    <th className="px-6 py-4 font-bold cursor-pointer hover:bg-slate-200 transition-colors" onClick={() => handleSort('status')}>
                      <div className="flex items-center gap-1">Status <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                    </th>
                    <th className="pr-8 sm:pr-10 pl-6 py-4 font-bold text-right">Actions / Date</th>
                  </tr>
                </thead>
              <tbody className="divide-y divide-slate-100 ">
                {loading && participants.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center text-slate-500">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" />
                        <p>Loading participants...</p>
                      </td>
                    </tr>
                  ) : sortedParticipants.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-slate-500">
                        <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                        <p>No participants found</p>
                      </td>
                    </tr>
                  ) : (
                    sortedParticipants.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-slate-50 :bg-slate-800/50 transition-colors"
                  >
                    <td className="pl-8 sm:pl-10 pr-6 py-4 font-semibold text-slate-900">
                      <div>
                        <div>{p.fullName}</div>
                        {p.phone && (
                          <div className="text-xs font-normal text-slate-400">
                            {p.phone}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {p.category ? (
                        (() => {
                          const badge = getCategoryBadgeStyle(
                            p.category.name || p.category.code,
                          );
                          return (
                            <span className={badge.className}>
                              {badge.label}
                            </span>
                          );
                        })()
                      ) : (
                        <span className="text-xs text-slate-400">
                          Not assigned
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-600 ">
                      <div>{p.pinfl || "-"}</div>
                      <div className="text-[11px] text-slate-400">
                        {p.documentNum}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <div className="font-medium text-slate-800 ">
                        {p.region || "-"}
                      </div>
                      <div className="text-slate-400">{p.sportType}</div>
                    </td>
                    <td className="px-6 py-4">
                      {p.status === "BLOCKED" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-700 ">
                          <ShieldAlert className="w-3 h-3" /> Blocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-700 ">
                          <UserCheck className="w-3 h-3" /> Active
                        </span>
                      )}
                    </td>
                    <td className="pr-8 sm:pr-10 pl-6 py-4 text-right text-xs text-slate-400">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                          onClick={() => openEditModal(p)}
                          title="Edit Participant"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={`h-8 w-8 ${p.status === 'BLOCKED' ? 'text-emerald-500 hover:bg-emerald-50' : 'text-amber-500 hover:bg-amber-50'}`}
                          onClick={() => handleToggleStatus(p)}
                          disabled={statusLoadingMap[p.id]}
                          title={p.status === 'BLOCKED' ? 'Unblock Participant' : 'Block Participant'}
                        >
                          {statusLoadingMap[p.id] ? <Loader2 className="w-4 h-4 animate-spin" /> : p.status === 'BLOCKED' ? <Check className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50"
                          onClick={() => {
                            setSelectedParticipantForDelete(p);
                            setIsDeleteDialogOpen(true);
                          }}
                          title="Delete Participant"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <div className="w-px h-4 bg-slate-200 mx-1"></div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 px-2 text-xs flex items-center gap-1 border-blue-200 text-blue-600 hover:bg-blue-50"
                          onClick={() => {
                            setSelectedParticipantForBadge(p);
                            setIsBadgeModalOpen(true);
                          }}
                          title="Print Badge / Preview"
                        >
                          <QrCode className="w-3.5 h-3.5" /> Badge
                        </Button>
                      </div>
                    </td>
                  </tr>
                )))}
              </tbody>
            </table>
        </CardContent>
      </Card>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500">
        <div>
          Page <span className="font-semibold text-slate-900 ">{page}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex items-center gap-1 text-xs"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            disabled={!hasMore || participants.length < take}
            className="flex items-center gap-1 text-xs"
          >
            Next <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* 100x140 mm PRINTABLE BADGE PREVIEW MODAL */}
      {isBadgeModalOpen && selectedParticipantForBadge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                Badge (100x140 mm)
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
                style={{ width: "300px", height: "420px" }}
              >
                {/* Lanyard Hole Mockup */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-12 h-2.5 bg-slate-300 rounded-full z-20" />

                <div className="bg-slate-900 text-white pt-5 pb-2.5 px-4 text-center z-10">
                  <div className="pt-3 flex justify-center">
                    {(() => {
                      const badge = getCategoryBadgeStyle(
                        selectedParticipantForBadge.category?.name ||
                          selectedParticipantForBadge.category?.code ||
                          "",
                      );
                      return (
                        <span
                          className={` text-[#30b7ff] inline-flex items-center select-none text-sn pt-1 shadow-2xs font-extrabold uppercase tracking-wider`}
                        >
                          {selectedParticipantForBadge.category?.name ||
                            badge.label ||
                            "PARTICIPANT"}
                        </span>
                      );
                    })()}
                  </div>
                </div>

                {/* Big Prominent QR Code */}
                <div className=" flex items-center justify-center pt-2 px-4 mb-1">
                  <div className="w-52 h-52 bg-white p-2.5 rounded-xl border-2 border-slate-200 shadow-sm flex items-center justify-center">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(selectedParticipantForBadge.id)}`}
                      alt="Badge QR Code"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>

                {/* Under QR: Participant Name and Details */}
                <div className="px-4 pb-2 text-center space-y-1.5">
                  <h3 className="text-base font-black text-slate-900 leading-tight truncate">
                    {selectedParticipantForBadge.fullName}
                  </h3>
                  <div className=" uppercase text-xs">
                   
                    {selectedParticipantForBadge.sportType && (
                      <>
                        <span className="text-blue-500 font-semibold">
                          {selectedParticipantForBadge.sportType}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Footer with Logo instead of ID */}
                <div className="py-3 px-4 bg-slate-50 border-t border-slate-200 flex items-center justify-center">
                  <img
                    src={logo}
                    alt="President Olimp"
                    className="h-7 w-auto object-contain"
                  />
                </div>
              </div>
            </div>

            {/* Print Buttons */}
            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 ">
              <Button
                variant="outline"
                onClick={() => setIsBadgeModalOpen(false)}
                disabled={isPrinting}
              >
                Close
              </Button>
              <Button
                className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
                onClick={handlePrintPdf}
                disabled={isPrinting}
              >
                {isPrinting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <span>🛈</span>
                )}
                Print PDF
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
                Import via Excel/CSV
              </h3>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {importResult?.success && (
              <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-md border border-emerald-200 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Successfully imported: <strong>{importResult.count}</strong>{" "}
                  participants!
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
                  Select Excel (.xlsx, .xls) or CSV file
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Required columns: fullName, categoryId, pinfl, documentNum,
                  phone, sportType, region
                </p>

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
                  Select File
                </label>
                {selectedFile && (
                  <p className="text-xs font-semibold text-blue-600 mt-2">
                    {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)}{" "}
                    KB)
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
                  Close
                </Button>
                <Button
                  type="submit"
                  disabled={!selectedFile || importing}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2"
                >
                  {importing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  Import Data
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
              <h3 className="text-lg font-bold text-slate-900 ">
                Add New Participant
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 :text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateParticipant} className="space-y-3">
              <div>
                <Label htmlFor="pFullName">Full Name *</Label>
                <Input
                  id="pFullName"
                  placeholder="e.g. Alisher Navoiy"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="pCategory">Category *</Label>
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
                    placeholder="14 digits"
                    value={pinfl}
                    onChange={(e) => setPinfl(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="pDoc">Document №</Label>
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
                  <Label htmlFor="pRegion">Region</Label>
                  <Input
                    id="pRegion"
                    placeholder="e.g. Samarkand"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="pSport">Sport Type</Label>
                  <Input
                    id="pSport"
                    placeholder="e.g. Kurash"
                    value={sportType}
                    onChange={(e) => setSportType(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="pPhone">Phone</Label>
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
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={submitting}
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Save"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Edit Participant Modal */}
      {isEditModalOpen && selectedParticipantForEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Edit className="w-5 h-5 text-blue-600" />
                Edit Participant
              </h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditParticipant} className="space-y-3">
              <div>
                <Label htmlFor="epFullName">Full Name *</Label>
                <Input
                  id="epFullName"
                  placeholder="e.g. Alisher Navoiy"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="epCategory">Category *</Label>
                <select
                  id="epCategory"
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
                  <Label htmlFor="epPinfl">PINFL</Label>
                  <Input
                    id="epPinfl"
                    placeholder="14 digits"
                    value={pinfl}
                    onChange={(e) => setPinfl(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="epDoc">Document №</Label>
                  <Input
                    id="epDoc"
                    placeholder="Passport / ID"
                    value={documentNum}
                    onChange={(e) => setDocumentNum(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="epRegion">Region</Label>
                  <Input
                    id="epRegion"
                    placeholder="e.g. Samarkand"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="epSport">Sport Type</Label>
                  <Input
                    id="epSport"
                    placeholder="e.g. Kurash"
                    value={sportType}
                    onChange={(e) => setSportType(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="epPhone">Phone</Label>
                <Input
                  id="epPhone"
                  placeholder="+998 90 123 45 67"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 ">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditModalOpen(false)}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={submitting}
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteDialogOpen && selectedParticipantForDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold">Delete Participant</h3>
            </div>
            
            <p className="text-sm text-slate-600">
              Are you sure you want to permanently delete <strong className="text-slate-900">{selectedParticipantForDelete.fullName}</strong>? This action cannot be undone and will remove any associated logs.
            </p>

            <div className="flex justify-end gap-3 pt-3">
              <Button
                variant="outline"
                onClick={() => setIsDeleteDialogOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={handleDeleteParticipant}
                disabled={submitting}
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
