import React, { useState, useEffect } from 'react';
import {
<<<<<<< HEAD
 Settings,
 Shield,
 Clock,
 Globe,
 Save,
 CheckCircle,
=======
  Settings,
  Shield,
  Clock,
  Globe,
  Save,
  CheckCircle,
  Plus,
  Trash2,
  Edit,
  Loader2
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import api from '../../api/api';

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [systemSettings, setSystemSettings] = useState({
    EVENT_NAME: '',
    OFFLINE_SYNC_INTERVAL: '5',
    QR_ENCRYPTION_ALGO: 'HMAC-SHA256',
    STRICT_MEAL_RULE: 'true'
  });
  
  const [mealRules, setMealRules] = useState<any[]>([]);
  
  // Modal State
  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [ruleForm, setRuleForm] = useState({ id: '', name: '', startTime: '', endTime: '', limitType: 'AUTO', manualLimit: 0 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [sysRes, mealRes] = await Promise.all([
        api.get('/settings/system'),
        api.get('/settings/meal-rules')
      ]);
      setSystemSettings(prev => ({ ...prev, ...sysRes.data }));
      setMealRules(mealRes.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSystem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings/system', systemSettings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (ruleForm.id) {
        await api.put(`/settings/meal-rules/${ruleForm.id}`, ruleForm);
      } else {
        await api.post('/settings/meal-rules', ruleForm);
      }
      setIsRuleModalOpen(false);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save meal rule');
    }
  };

  const handleDeleteRule = async (id: string) => {
    if (!confirm('Are you sure you want to delete this rule?')) return;
    try {
      await api.delete(`/settings/meal-rules/${id}`);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete rule');
    }
  };

  if (loading) {
    return <div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600" /></div>;
  }

  return (
    <div className="space-y-6 text-slate-900 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-heading text-slate-900 flex items-center gap-2">
            <Settings className="w-6 h-6 text-blue-600" />
            System Settings
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            RBAC permissions, meal schedules, offline synchronization, and security configuration
          </p>
        </div>
        {saved && (
          <div className="px-3 py-1.5 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-600" /> Settings saved!
          </div>
        )}
      </div>

      {error && <div className="p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>}

      <form onSubmit={handleSaveSystem} className="space-y-6">
        {/* Event & System Identity */}
        <Card className="border border-slate-200 shadow-sm bg-white ">
          <CardHeader className="border-b border-slate-100 ">
            <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Globe className="w-5 h-5 text-blue-600" />
              Event & General Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Event Name *</Label>
                <Input
                  value={systemSettings.EVENT_NAME}
                  onChange={(e) => setSystemSettings({...systemSettings, EVENT_NAME: e.target.value})}
                  className="mt-1"
                  required
                />
              </div>
              <div>
                <Label>Offline Auto-Sync Interval (minutes)</Label>
                <Input
                  type="number"
                  value={systemSettings.OFFLINE_SYNC_INTERVAL}
                  onChange={(e) => setSystemSettings({...systemSettings, OFFLINE_SYNC_INTERVAL: e.target.value})}
                  className="mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security & Anti-Counterfeit */}
        <Card className="border border-slate-200 shadow-sm bg-white ">
          <CardHeader className="border-b border-slate-100 ">
            <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-600" />
              Security & QR Encryption
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div>
              <Label>QR Code Token Encryption Algorithm</Label>
              <select
                value={systemSettings.QR_ENCRYPTION_ALGO}
                onChange={(e) => setSystemSettings({...systemSettings, QR_ENCRYPTION_ALGO: e.target.value})}
                className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm mt-1 focus:outline-none"
              >
                <option value="HMAC-SHA256">HMAC-SHA256 Signed Token (Recommended)</option>
                <option value="AES-256">AES-256 Encrypted Payload</option>
                <option value="JWT">JWT Bearer Signed Signature</option>
              </select>
              <p className="text-xs text-slate-500 mt-1">
                No plaintext personal information is stored in the QR code — only an encrypted digital token.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end pt-2">
          <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 px-8 rounded-lg flex items-center gap-2 shadow-md">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save System Settings
          </Button>
        </div>
      </form>

      {/* Meal Schedule & Strict Rules */}
      <Card className="border border-slate-200 shadow-sm bg-white mt-8">
        <CardHeader className="border-b border-slate-100 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-600" />
            Dynamic Meal Control Rules
          </CardTitle>
          <Button 
            onClick={() => {
              setRuleForm({ id: '', name: '', startTime: '07:00', endTime: '10:00', limitType: 'AUTO', manualLimit: 0 });
              setIsRuleModalOpen(true);
            }} 
            variant="outline" 
            size="sm" 
            className="flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Add Rule
          </Button>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200 ">
            <div>
              <h4 className="font-bold text-sm text-slate-900 ">Strict 1-Meal-Per-Day Rule</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                A participant can only scan once per meal type per day. Duplicate scan attempts will be automatically denied.
              </p>
            </div>
            <input
              type="checkbox"
              checked={systemSettings.STRICT_MEAL_RULE === 'true'}
              onChange={(e) => setSystemSettings({...systemSettings, STRICT_MEAL_RULE: e.target.checked ? 'true' : 'false'})}
              className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
            {mealRules.map(rule => (
              <div key={rule.id} className="p-4 border border-slate-200 rounded-lg space-y-3 relative group bg-white shadow-sm hover:shadow-md transition">
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex gap-1 transition">
                  <button onClick={() => { setRuleForm(rule); setIsRuleModalOpen(true); }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Edit className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleDeleteRule(rule.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
                <h5 className="font-bold text-sm text-slate-800">{rule.name}</h5>
                <div className="text-xs text-slate-500 font-mono flex gap-2">
                  <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{rule.startTime}</span> 
                  <span>–</span> 
                  <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{rule.endTime}</span>
                </div>
                <div className="pt-2 border-t border-slate-100 text-xs">
                  <span className="text-slate-500">Limit Type: </span>
                  <span className={`font-semibold ${rule.limitType === 'AUTO' ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {rule.limitType === 'AUTO' ? 'Auto (By Computer)' : `Manual (${rule.manualLimit})`}
                  </span>
                </div>
              </div>
            ))}
            {mealRules.length === 0 && (
              <div className="col-span-full p-8 text-center text-slate-500 border border-dashed rounded-xl">
                No meal rules defined.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Meal Rule Modal */}
      {isRuleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">{ruleForm.id ? 'Edit' : 'Add'} Meal Rule</h3>
              <button onClick={() => setIsRuleModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            
            <form onSubmit={handleSaveRule} className="space-y-4">
              <div className="space-y-1">
                <Label>Meal Name</Label>
                <Input 
                  value={ruleForm.name} 
                  onChange={e => setRuleForm({...ruleForm, name: e.target.value})} 
                  required 
                  placeholder="e.g. Lunch"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label>Start Time</Label>
                  <Input 
                    type="time"
                    value={ruleForm.startTime} 
                    onChange={e => setRuleForm({...ruleForm, startTime: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-1">
                  <Label>End Time</Label>
                  <Input 
                    type="time"
                    value={ruleForm.endTime} 
                    onChange={e => setRuleForm({...ruleForm, endTime: e.target.value})} 
                    required 
                  />
                </div>
              </div>
              <div className="space-y-1 pt-2">
                <Label>Limit Calculation</Label>
                <select 
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={ruleForm.limitType}
                  onChange={e => setRuleForm({...ruleForm, limitType: e.target.value})}
                >
                  <option value="AUTO">Auto (Calculate from valid participants)</option>
                  <option value="MANUAL">Manual Limit</option>
                </select>
              </div>
              {ruleForm.limitType === 'MANUAL' && (
                <div className="space-y-1">
                  <Label>Manual Meal Count Limit</Label>
                  <Input 
                    type="number"
                    value={ruleForm.manualLimit} 
                    onChange={e => setRuleForm({...ruleForm, manualLimit: parseInt(e.target.value) || 0})} 
                    required 
                  />
                </div>
              )}
              
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsRuleModalOpen(false)}>Cancel</Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white">
                  Save Rule
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
