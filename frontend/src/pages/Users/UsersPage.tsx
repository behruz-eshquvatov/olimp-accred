import { useState, useEffect } from 'react';
import { Users, UserPlus, CheckCircle, Search, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent } from '../../components/ui/card';
import api from '../../api/api';

export interface SystemUser {
  id: string;
  username: string;
  fullName: string;
  role: string; // 'SUPER_ADMIN' | 'OPERATOR' | 'ZONE_MANAGER' | 'SCANNER_GUARD' | 'DINING_STAFF'
  assignedZones?: string[];
  status: 'ACTIVE' | 'INACTIVE';
  lastLogin?: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/auth/users');
      if (response.data && Array.isArray(response.data)) {
        setUsers(response.data);
      } else {
        const fallback = await api.get('/users');
        if (fallback.data && Array.isArray(fallback.data)) {
          setUsers(fallback.data);
        }
      }
    } catch (err) {
      console.error('Failed to fetch system users from database:', err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 text-slate-900 ">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-heading text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-600" />
            System Users & RBAC
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            List of operators, scanner controllers, zone managers, and super administrators
          </p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 text-xs font-bold">
          <UserPlus className="w-4 h-4" /> Add New Employee
        </Button>
      </div>

      {/* Filter Bar */}
      <Card className="border border-slate-200 bg-white shadow-sm">
        <CardContent className="p-4 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <Input
              placeholder="Search by name, username or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10 text-xs"
            />
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="border border-slate-200 bg-white shadow-sm overflow-hidden">
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-600 ">
            <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[11px] border-b border-slate-200 ">
              <tr>
                <th className="px-6 py-3.5">Full Name / Username</th>
                <th className="px-6 py-3.5">System Role (RBAC)</th>
                <th className="px-6 py-3.5">Assigned Zones</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Last Login</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 ">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-600 mx-auto" />
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400 font-mono text-xs">
                    No system users found in database (-- / --)
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 :bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-slate-800 text-white font-bold flex items-center justify-center text-xs">
                        {u.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div>{u.fullName}</div>
                        <div className="text-xs font-mono font-normal text-blue-600">@{u.username}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase bg-slate-100 text-slate-800 border border-slate-200 ">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700 ">
                      {u.assignedZones ? u.assignedZones.join(', ') : 'All Zones Access'}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 ">
                        <CheckCircle className="w-3 h-3 text-emerald-600" /> ACTIVE
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-slate-400">{u.lastLogin || '-'}</td>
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
