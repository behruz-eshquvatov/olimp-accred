import React, { useState } from 'react';
import { FileText, Download, Table, CalendarDays, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import api from '../../api/api';

export default function ReportsPage() {
  const [downloadingLogs, setDownloadingLogs] = useState(false);
  const [downloadingMeals, setDownloadingMeals] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async (type: 'access-logs' | 'meal-logs') => {
    try {
      setError(null);
      if (type === 'access-logs') setDownloadingLogs(true);
      else setDownloadingMeals(true);

      const response = await api.get(`/reports/${type}/export`, {
        responseType: 'blob', // Important for downloading files
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}-${new Date().toISOString().split('T')[0]}.xlsx`);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (err: any) {
      console.error(`Failed to download ${type}:`, err);
      setError("Hisobot yuklab olishda xatolik yuz berdi. Iltimos qayta urinib ko'ring.");
    } finally {
      if (type === 'access-logs') setDownloadingLogs(false);
      else setDownloadingMeals(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-bold tracking-tight font-heading text-slate-900 flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-600" />
          Hisobotlar va Analitika
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Tizimdan barcha kirish/chiqish tarixi va ovqatlanish ma'lumotlarini Excel formatida yuklab olish.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl flex items-center gap-3 border border-red-100">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Access Logs Report */}
        <Card className="border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="border-b border-slate-100 p-5">
            <CardTitle className="text-lg font-bold flex items-center gap-2 text-slate-900">
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                <Table className="w-5 h-5" />
              </div>
              Kirish va Chiqish (Access Logs)
            </CardTitle>
            <CardDescription className="pt-2 text-sm text-slate-500">
              Barcha hududlarga (zonalarga) qilingan harakatlar tarixi. Qaysi ishtirokchi qachon va qayerga o'tganligi haqida to'liq hisobot.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 flex flex-col gap-4">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Hisobot tarkibi:</h4>
              <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
                <li>Vaqti (Sana va Soat)</li>
                <li>Ishtirokchi F.I.Sh</li>
                <li>Kategoriya va Rol</li>
                <li>Zona / Nuqta nomi</li>
                <li>Natija (Ruxsat / Rad etilgan)</li>
                <li>Sabab (Agar rad etilgan bo'lsa)</li>
              </ul>
            </div>
            
            <Button
              onClick={() => handleDownload('access-logs')}
              disabled={downloadingLogs}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2 h-11"
            >
              {downloadingLogs ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Download className="w-5 h-5" />
              )}
              {downloadingLogs ? 'Yuklanmoqda...' : 'Excel faylni yuklab olish (.xlsx)'}
            </Button>
          </CardContent>
        </Card>

        {/* Meal Logs Report */}
        <Card className="border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="border-b border-slate-100 p-5">
            <CardTitle className="text-lg font-bold flex items-center gap-2 text-slate-900">
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <CalendarDays className="w-5 h-5" />
              </div>
              Ovqatlanish Tarixi (Meal Logs)
            </CardTitle>
            <CardDescription className="pt-2 text-sm text-slate-500">
              Ovqatlanish punktlarida ro'yxatga olingan ishtirokchilar bo'yicha batafsil hisobot.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 flex flex-col gap-4">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Hisobot tarkibi:</h4>
              <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
                <li>Olingan vaqti</li>
                <li>Ishtirokchi F.I.Sh</li>
                <li>Ovqat turi (Tushlik / Kechki)</li>
                <li>Ovqatlanish punkti</li>
                <li>Holati (Berildi / Rad etildi)</li>
              </ul>
            </div>
            
            <Button
              onClick={() => handleDownload('meal-logs')}
              disabled={downloadingMeals}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 h-11"
            >
              {downloadingMeals ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Download className="w-5 h-5" />
              )}
              {downloadingMeals ? 'Yuklanmoqda...' : 'Excel faylni yuklab olish (.xlsx)'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
