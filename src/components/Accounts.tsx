import React, { useEffect, useState } from 'react';
import { UserCheck, Edit, Trash2, XCircle, Shield, Mail, Map, Users } from 'lucide-react';
import { User } from '../types';

interface AccountsProps {
  currentUser: User;
}

export default function Accounts({ currentUser }: AccountsProps) {
  const [usersList, setUsersList] = useState<User[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit states
  const [editingUser, setEditingUser] = useState<any>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editPosition, setEditPosition] = useState<any>('LEADER');
  const [editAddress, setEditAddress] = useState('San Francisco');
  const [editGroup, setEditGroup] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<any>('Approved');

  useEffect(() => {
    fetchUsers();
    fetchGroups();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/accounts', {
        headers: { 'x-user-email': currentUser.email }
      });
      if (res.ok) {
        const data = await res.json();
        setUsersList(data);
      }
    } catch(e) {}
    finally {
      setLoading(false);
    }
  };

  const fetchGroups = async () => {
    try {
      const res = await fetch('/api/groups', {
        headers: { 'x-user-email': currentUser.email }
      });
      if (res.ok) {
        const data = await res.json();
        setGroups(data);
      }
    } catch(e) {}
  };

  const handleStatusAction = async (userId: string, action: 'Approve' | 'Disable' | 'Enable') => {
    try {
      const res = await fetch('/api/accounts/action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({ userId, action })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      fetchUsers();
    } catch(err: any) {
      alert(err.message || 'Permission denied.');
    }
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setEditFullName(user.fullName);
    setEditPosition(user.position);
    setEditAddress(user.address);
    setEditGroup(user.groupAssigned);
    setEditStatus(user.status);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    try {
      const res = await fetch('/api/accounts/edit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({
          userId: editingUser.id,
          fullName: editFullName,
          position: editPosition,
          address: editAddress,
          groupAssigned: editGroup,
          status: editStatus
        })
      });

      if (res.ok) {
        setEditingUser(null);
        fetchUsers();
      }
    } catch(e) {
      console.error(e);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you absolutely sure you want to permanently delete this team account? This action cannot be undone!')) return;
    try {
      const res = await fetch('/api/accounts/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({ userId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      fetchUsers();
    } catch (err: any) {
      alert(err.message || 'Permission denied. Resticted to Admin operators.');
    }
  };

  return (
    <div className="space-y-4 font-sans text-xs">
      
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-1.5 leading-none">
          <Shield className="h-5 w-5 text-blue-600" />
          Roster of Assigned Operators
        </h2>
        <p className="text-slate-400 text-[10px] mt-1">Review team registrations, edit security roles, approve access codes</p>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-solid border-blue-600 border-r-transparent mr-2"></div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 h-10 uppercase text-[10px] font-semibold text-slate-500">
                <th className="py-2 pl-4">Full operating Name</th>
                <th className="py-2">Email login</th>
                <th className="py-2">Residential Area</th>
                <th className="py-2">System Position</th>
                <th className="py-2">Assigned group</th>
                <th className="py-2">System Access Status</th>
                <th className="py-2 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {usersList.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition">
                  <td className="py-3 pl-4 font-bold text-slate-800 text-xs">
                    {user.fullName}
                    {user.id === currentUser.id && (
                      <span className="text-[9px] bg-blue-100 text-blue-700 font-bold px-1 py-0.5 rounded ml-1">You</span>
                    )}
                  </td>
                  <td className="py-3 font-mono text-slate-500">{user.email}</td>
                  <td className="py-3 font-semibold text-slate-600">{user.address}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 text-[10px] bg-slate-100 border border-slate-200 text-slate-700 font-bold font-mono rounded">
                      {user.position}
                    </span>
                  </td>
                  <td className="py-3 font-mono text-slate-500">
                    {groups.find(g => g.id === user.groupAssigned)?.name || 'Not assigned'}
                  </td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                      user.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                      user.status === 'Disabled' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right">
                    <div className="flex justify-end gap-1.5">
                      
                      {/* Approve Button for pending accounts */}
                      {user.status === 'Pending Approval' && (
                        <button
                          onClick={() => {
                            handleOpenEdit(user);
                            setEditStatus('Approved');
                          }}
                          className="text-emerald-600 hover:text-emerald-800 font-bold bg-emerald-50 hover:bg-emerald-100 p-1.5 rounded transition"
                        >
                          Approve Staff
                        </button>
                      )}

                      {/* Disable Active Account buttons */}
                      {user.status === 'Approved' && user.id !== currentUser.id && (
                        <button
                          onClick={() => handleStatusAction(user.id, 'Disable')}
                          className="text-amber-600 hover:text-amber-800 font-semibold text-[10px]"
                        >
                          Disable account
                        </button>
                      )}

                      {/* Enable Disabled Account */}
                      {user.status === 'Disabled' && (
                        <button
                          onClick={() => handleStatusAction(user.id, 'Enable')}
                          className="text-emerald-600 hover:text-emerald-800 font-semibold"
                        >
                          Re-Enable
                        </button>
                      )}

                      <button
                        onClick={() => handleOpenEdit(user)}
                        className="text-blue-600 hover:text-blue-800 p-1 rounded"
                      >
                        <Edit className="h-4 w-4" />
                      </button>

                      {currentUser.position === 'ADMIN' && user.id !== currentUser.id && (
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="text-red-500 hover:text-red-700 p-1 rounded"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* EDIT MODAL DIALOG POPUP */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[110] p-4 text-xs font-sans">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl relative border">
            <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-1.5 border-b pb-2">
              <Mail className="h-4 w-4 text-blue-600" />
              Adjust Operator Parameters
            </h2>
            <button 
              onClick={() => setEditingUser(null)}
              className="absolute top-6 right-6 text-slate-300 hover:text-slate-500 font-bold"
            >
              ✕
            </button>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Full operating Name</label>
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="bg-slate-50 border p-2 w-full rounded focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-0.5">System Position</label>
                  <select
                    value={editPosition}
                    disabled={currentUser.position !== 'ADMIN'}
                    onChange={(e) => setEditPosition(e.target.value as any)}
                    className={`border p-2 w-full rounded focus:outline-none text-xs transition-all ${
                      currentUser.position !== 'ADMIN' 
                        ? 'bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 shadow-inner' 
                        : 'bg-slate-50 text-slate-900 border-slate-300 hover:border-slate-400'
                    }`}
                  >
                    <option value="IT">IT Support</option>
                    <option value="LEADER">Field Leader</option>
                    <option value="CO-LEADER">Field Co-Leader</option>
                    <option value="HR">HR Team</option>
                    <option value="ADMIN">Clinical Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-0.5">Home Barangay</label>
                  <select
                    value={editAddress}
                    disabled={currentUser.position !== 'ADMIN'}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className={`border p-2 w-full rounded focus:outline-none text-xs transition-all ${
                      currentUser.position !== 'ADMIN' 
                        ? 'bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 shadow-inner' 
                        : 'bg-slate-50 text-slate-900 border-slate-300 hover:border-slate-400'
                    }`}
                  >
                    <option value="San Francisco">San Francisco</option>
                    <option value="Santa Lucia">Santa Lucia</option>
                    <option value="Tuburan">Tuburan</option>
                    <option value="Lumbia">Lumbia</option>
                    <option value="Balangasan">Balangasan</option>
                  </select>
                </div>
              </div>

              {currentUser.position !== 'ADMIN' && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 p-2.5 rounded text-[10px] leading-tight">
                  ℹ️ Only Clinical Admins can assign or alter "System Position" role and "Home Barangay" boundaries.
                </div>
              )}

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Assign operating group</label>
                <select
                  value={editGroup || ''}
                  onChange={(e) => setEditGroup(e.target.value || null)}
                  className="bg-slate-50 border p-2 w-full rounded focus:outline-none"
                >
                  <option value="">Not Assigned To Any Group</option>
                  {groups.map((g, i) => (
                    <option key={i} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Login Status permissions</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as any)}
                  className="bg-slate-50 border p-2 w-full rounded focus:outline-none"
                >
                  <option value="Approved">Approved / Active Access</option>
                  <option value="Disabled">Disabled / Revoked</option>
                  <option value="Pending Approval">Pending Approval Queue</option>
                </select>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setEditingUser(null)}
                  className="flex-1 py-1.5 border rounded font-semibold text-slate-500 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded shadow-sm"
                >
                  Save Changes
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
