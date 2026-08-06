<<<<<<< HEAD
import { useState } from 'react';
import { Users, UserPlus, CheckCircle, Search } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent } from '../../components/ui/card';
=======
import { useState, useEffect } from 'react';
import { 
  Users, Search, Loader2, Smartphone, Monitor, MapPin, Edit, Trash2, Key, AlertTriangle, ArrowUpDown, UserPlus, RefreshCw
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent } from '../../components/ui/card';
import api from '../../api/api';
import { useAuthStore } from '../../store/authStore';
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49

export interface SystemUser {
  id: string;
  username: string;
  fullName: string;
  role: string;
  status: 'ACTIVE' | 'INACTIVE';
  isOnline?: boolean;
  lastOnlineAt?: string;
  clientType?: string;
  currentZone?: { name: string; code: string };
  createdAt?: string;
}

export default function UsersPage() {
<<<<<<< HEAD
 const [users] = useState<SystemUser[]>(mockUsers);
 const [search, setSearch] = useState('');
=======
  // Auth Store to check if current user is SUPER_ADMIN
  const { user: currentUser } = useAuthStore();
  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49

  // Sorting
  const [sortConfig, setSortConfig] = useState<{ key: keyof SystemUser; direction: 'asc' | 'desc' } | null>(null);

  // Modals
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Form States
  const [editForm, setEditForm] = useState({ fullName: '', username: '', roleId: '' });
  const [passwordForm, setPasswordForm] = useState({ newPassword: '' });
  const [createForm, setCreateForm] = useState({ fullName: '', username: '', password: '', roleName: 'OPERATOR' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchUsers();
    const interval = setInterval(fetchUsers, 5000); // Live refresh every 5s
    return () => clearInterval(interval);
  }, []);

  const fetchUsers = async () => {
    if (users.length === 0) setLoading(true);
    setIsRefreshing(true);
    try {
      const response = await api.get('/auth/users');
      setUsers(response.data);
    } catch (err) {
      console.error('Failed to fetch system users:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };



  const handleSort = (key: keyof SystemUser) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortedUsers = (filteredUsers: SystemUser[]) => {
    if (!sortConfig) return filteredUsers;
    return [...filteredUsers].sort((a, b) => {
      let aVal: any = a[sortConfig.key];
      let bVal: any = b[sortConfig.key];
      
      // Handle nested or special fields
      if (sortConfig.key === 'isOnline') {
        aVal = a.isOnline ? 1 : 0;
        bVal = b.isOnline ? 1 : 0;
      }
      
      if (aVal === undefined) return 1;
      if (bVal === undefined) return -1;
      
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  };

  const filteredUsers = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  const sortedUsers = getSortedUsers(filteredUsers);

  // Actions
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmitting(true);
    setError('');
    try {
      await api.patch(`/auth/users/${selectedUser.id}`, editForm);
      await fetchUsers();
      setIsEditModalOpen(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update user');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmitting(true);
    setError('');
    try {
      await api.patch(`/auth/users/${selectedUser.id}/password`, passwordForm);
      setIsPasswordModalOpen(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    setSubmitting(true);
    try {
      await api.delete(`/auth/users/${selectedUser.id}`);
      setUsers(users.filter(u => u.id !== selectedUser.id));
      setIsDeleteModalOpen(false);
    } catch (err: any) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.post('/auth/users', createForm);
      await fetchUsers();
      setIsCreateModalOpen(false);
      setCreateForm({ fullName: '', username: '', password: '', roleName: 'OPERATOR' });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create user');
    } finally {
      setSubmitting(false);
    }
  };

  const formatLastOnline = (dateStr?: string) => {
    if (!dateStr) return 'Never';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = Math.abs(now.getTime() - date.getTime());
    const diff = Math.floor(diffMs / 60000); // diff in minutes
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff} mins ago`;
    if (diff < 1440) return `${Math.floor(diff/60)} hours ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Users className="w-7 h-7 text-blue-600" />
            System Personnel
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage system administrators, operators, and field staff.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline"
            onClick={fetchUsers} 
            disabled={isRefreshing}
            className="flex items-center gap-2 border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} /> 
            Refresh Data
          </Button>
          {isSuperAdmin && (
            <Button onClick={() => setIsCreateModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4" /> Add Personnel
            </Button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            type="text"
            placeholder="Search users by name, username or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-white"
          />
        </div>
      </div>

      {/* Users Table */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <tr>
                  <th 
                    className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors"
                    onClick={() => handleSort('fullName')}
                  >
                    <div className="flex items-center gap-1">User <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                  </th>
                  <th 
                    className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors"
                    onClick={() => handleSort('role')}
                  >
                    <div className="flex items-center gap-1">Role <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                  </th>
                  <th 
                    className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors"
                    onClick={() => handleSort('isOnline')}
                  >
                    <div className="flex items-center gap-1">Status & Platform <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                  </th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                        Loading personnel data...
                      </div>
                    </td>
                  </tr>
                ) : sortedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      No users found matching your search.
                    </td>
                  </tr>
                ) : (
                  sortedUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50/50 transition-colors bg-white">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">{user.fullName}</span>
                          <span className="text-xs text-slate-500">{user.username}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {user.isOnline ? (
                            <span className="flex items-center gap-1.5 text-emerald-600 text-xs font-medium">
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                              </span>
                              Online
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500">
                              Offline ({formatLastOnline(user.lastOnlineAt)})
                            </span>
                          )}
                          <span className="text-slate-300">|</span>
                          {user.clientType === 'MOBILE' ? (
                            <span title="Mobile App"><Smartphone className="w-4 h-4 text-slate-500" /></span>
                          ) : (
                            <span title="Web Dashboard"><Monitor className="w-4 h-4 text-slate-500" /></span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {user.currentZone ? (
                          <div className="flex items-center gap-1 text-xs font-semibold text-slate-700 bg-blue-50/80 px-2.5 py-1 rounded-md w-fit border border-blue-100">
                            <MapPin className="w-3 h-3 text-blue-600" />
                            {user.currentZone.name}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isSuperAdmin ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setSelectedUser(user);
                                setEditForm({ fullName: user.fullName, username: user.username, roleId: user.role });
                                setIsEditModalOpen(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                              title="Edit Details"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedUser(user);
                                setPasswordForm({ newPassword: '' });
                                setIsPasswordModalOpen(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded transition-colors"
                              title="Change Password"
                            >
                              <Key className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedUser(user);
                                setIsDeleteModalOpen(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                              title="Delete User"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Read Only</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Create Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">Add New Personnel</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            {error && <div className="p-3 bg-red-50 text-red-700 text-xs rounded-md">{error}</div>}
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="space-y-1">
                <Label>Full Name</Label>
                <Input 
                  value={createForm.fullName} 
                  onChange={e => setCreateForm({...createForm, fullName: e.target.value})} 
                  required 
                  placeholder="e.g. Alisher Usmonov"
                />
              </div>
              <div className="space-y-1">
                <Label>Username</Label>
                <Input 
                  value={createForm.username} 
                  onChange={e => setCreateForm({...createForm, username: e.target.value})} 
                  required 
                  placeholder="e.g. @alisher_u"
                />
              </div>
              <div className="space-y-1">
                <Label>Role</Label>
                <select 
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={createForm.roleName}
                  onChange={e => setCreateForm({...createForm, roleName: e.target.value})}
                >
                  <option value="OPERATOR">Operator (Web)</option>
                  <option value="SCANNER_GUARD">Scanner Guard (Mobile)</option>
                  <option value="DINING_STAFF">Dining Staff (Mobile)</option>
                  <option value="ZONE_MANAGER">Zone Manager (Web)</option>
                  <option value="SUPER_ADMIN">Super Admin (Web)</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label>Initial Password</Label>
                <Input 
                  type="password"
                  value={createForm.password} 
                  onChange={e => setCreateForm({...createForm, password: e.target.value})} 
                  required 
                  minLength={6}
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={submitting}>
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create User'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">Edit User Details</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            {error && <div className="p-3 bg-red-50 text-red-700 text-xs rounded-md">{error}</div>}
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="space-y-1">
                <Label>Full Name</Label>
                <Input 
                  value={editForm.fullName} 
                  onChange={e => setEditForm({...editForm, fullName: e.target.value})} 
                  required 
                />
              </div>
              <div className="space-y-1">
                <Label>Username</Label>
                <Input 
                  value={editForm.username} 
                  onChange={e => setEditForm({...editForm, username: e.target.value})} 
                  required 
                />
              </div>
              {/* If we had dynamic roles we would use a select here. For now we just show it as text or we could let them type the role name */}
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
                <Button type="submit" className="bg-blue-600 text-white" disabled={submitting}>
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Password Modal */}
      {isPasswordModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b pb-3">Reset Password</h3>
            {error && <div className="p-3 bg-red-50 text-red-700 text-xs rounded-md">{error}</div>}
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="space-y-1">
                <Label>New Password for {selectedUser.fullName}</Label>
                <Input 
                  type="password"
                  value={passwordForm.newPassword} 
                  onChange={e => setPasswordForm({newPassword: e.target.value})} 
                  required 
                  minLength={6}
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsPasswordModalOpen(false)}>Cancel</Button>
                <Button type="submit" className="bg-amber-600 hover:bg-amber-700 text-white" disabled={submitting}>
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update Password'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Delete User</h3>
            <p className="text-sm text-slate-500 mb-6">
              Are you sure you want to delete <strong>{selectedUser.fullName}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={handleDeleteUser} disabled={submitting}>
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete User'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
