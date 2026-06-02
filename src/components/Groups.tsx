import React, { useEffect, useState } from 'react';
import { Users, Plus, Shield, User, MapPin, DollarSign } from 'lucide-react';
import { Group, User as UserType } from '../types';

interface GroupsProps {
  currentUser: UserType;
}

export default function Groups({ currentUser }: GroupsProps) {
  const [groups, setGroups] = useState<any[]>([]);
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);

  // New Group Modal Fields
  const [showAdd, setShowAdd] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [leader, setLeader] = useState('');
  const [coLeadersChecked, setCoLeadersChecked] = useState<string[]>([]);
  const [rate, setRate] = useState('150');
  
  // Selection
  const [barangaysChecked, setBarangaysChecked] = useState<string[]>([]);

  const handleToggleCoLeader = (name: string) => {
    if (coLeadersChecked.includes(name)) {
      setCoLeadersChecked(coLeadersChecked.filter(item => item !== name));
    } else {
      setCoLeadersChecked([...coLeadersChecked, name]);
    }
  };

  const LIST_BARANGAYS = ['San Francisco', 'Santa Lucia', 'Tuburan', 'Lumbia', 'Balangasan'];

  useEffect(() => {
    fetchGroups();
    fetchUsers();
  }, []);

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
    finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/accounts', {
        headers: { 'x-user-email': currentUser.email }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.filter((u: any) => u.status === 'Approved'));
      }
    } catch(e) {}
  };

  const handleToggleBarangay = (b: string) => {
    if (barangaysChecked.includes(b)) {
      setBarangaysChecked(barangaysChecked.filter(item => item !== b));
    } else {
      setBarangaysChecked([...barangaysChecked, b]);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName || !leader) return;

    try {
      const res = await fetch('/api/groups/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({
          name: groupName,
          leader,
          coLeaders: coLeadersChecked,
          assignedBarangays: barangaysChecked,
          ratePerPerson: parseFloat(rate) || 120
        })
      });

      if (res.ok) {
        setShowAdd(false);
        // Reset states
        setGroupName('');
        setLeader('');
        setCoLeadersChecked([]);
        setBarangaysChecked([]);
        fetchGroups();
      }
    } catch(e) {
      console.error(e);
    }
  };

  const teamLeaders = users.filter(u => u.position === 'LEADER');
  const teamCoLeaders = users.filter(u => u.position === 'CO-LEADER');

  return (
    <div className="space-y-4 font-sans text-xs">
      
      {/* Top action controller */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-1.5 leading-none">
            <Users className="h-5 w-5 text-blue-600 animate-pulse" />
            Field Operational Groups
          </h2>
          <p className="text-slate-400 text-[10px] mt-1">Setup operational boundaries, allocate team rates, and track statistics</p>
        </div>
        
        {['ADMIN', 'HR', 'IT'].includes(currentUser.position) && (
          <button 
            onClick={() => setShowAdd(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 font-semibold rounded-lg shadow-sm flex items-center gap-1 transition"
          >
            <Plus className="h-4 w-4" /> Create Operation Group
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-solid border-blue-600 border-r-transparent mr-2"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((g, idx) => (
            <div key={idx} className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-slate-900 text-sm leading-tight flex items-center gap-1">
                    <Shield className="h-4 w-4 text-blue-600" />
                    {g.name}
                  </h3>
                  <span className="font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold">
                    Rate: ₱{g.ratePerPerson}/Person Enrolled
                  </span>
                </div>

                <div className="space-y-2 mt-4 bg-slate-50 p-3 rounded-lg border border-slate-100/50">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    <span>Leader: <strong>{g.leader}</strong></span>
                  </div>
                  {g.coLeaders && g.coLeaders.length > 0 && (
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      <span>Co-Leaders: <strong className="text-slate-500">{g.coLeaders.join(', ')}</strong></span>
                    </div>
                  )}
                  <div className="flex items-start gap-1.5 text-slate-600 mt-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-slate-400 text-[10px]">Assigned Barangays</span>
                      <strong className="text-slate-700">{g.assignedBarangays?.join(', ') || 'None assigned'}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Group live indicators */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs mt-6 border-t border-slate-50 pt-4">
                <div className="p-1 px-1.5 border border-slate-100 rounded">
                  <span className="text-slate-400 block text-[9px] font-medium leading-none">Households</span>
                  <strong className="text-slate-800 text-sm font-bold block mt-1">{g.approvedHouseholdsCount || 0}</strong>
                </div>
                <div className="p-1 px-1.5 border border-slate-100 rounded">
                  <span className="text-slate-400 block text-[9px] font-medium leading-none">Members</span>
                  <strong className="text-slate-800 text-sm font-bold block mt-1">{g.approvedMembersCount || 0}</strong>
                </div>
                <div className="p-1 px-1.5 border border-slate-100 rounded">
                  <span className="text-slate-400 block text-[9px] font-medium leading-none">Dependents</span>
                  <strong className="text-slate-800 text-sm font-bold block mt-1">{g.approvedDependentsCount || 0}</strong>
                </div>
                <div className="p-1 px-1.5 bg-blue-50/50 border border-blue-100 rounded">
                  <span className="text-blue-500 block text-[9px] font-bold leading-none">Total Pop</span>
                  <strong className="text-blue-700 text-sm font-bold block mt-1">{g.populationCount || 0}</strong>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* CREATE GROUP MODAL */}
      {showAdd && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[110] p-4 font-sans text-xs">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-1.5">
              <Users className="h-5 w-5 text-blue-600" />
              Create Operation Squad Profile
            </h2>
            <button 
              onClick={() => setShowAdd(false)}
              className="absolute top-6 right-6 text-slate-300 hover:text-slate-500 font-bold"
            >
              ✕
            </button>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Group Operational Name</label>
                <input
                  type="text"
                  placeholder="e.g. Team Gamma Pagadian"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="bg-slate-50 border p-2 w-full rounded focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Squad Leader</label>
                  <select
                    value={leader}
                    onChange={(e) => setLeader(e.target.value)}
                    className="bg-slate-50 border p-2 w-full rounded focus:outline-none"
                    required
                  >
                    <option value="">Select LEADER</option>
                    {teamLeaders.map((u, i) => (
                      <option key={i} value={u.fullName}>{u.fullName}</option>
                    ))}
                    {teamLeaders.length === 0 && (
                      <option value="Marc Rubio">Marc Rubio</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Squad Co-Leaders</label>
                  <div className="bg-slate-50 border p-2 w-full rounded focus:outline-none max-h-24 overflow-y-auto space-y-1">
                    {teamCoLeaders.map((u, i) => (
                      <label key={i} className="flex items-center gap-1.5 cursor-pointer hover:bg-slate-100 p-0.5 rounded">
                        <input
                          type="checkbox"
                          checked={coLeadersChecked.includes(u.fullName)}
                          onChange={() => handleToggleCoLeader(u.fullName)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-[11px] text-slate-700">{u.fullName}</span>
                      </label>
                    ))}
                    {teamCoLeaders.length === 0 && (
                      <label className="flex items-center gap-1.5 cursor-pointer hover:bg-slate-100 p-0.5 rounded">
                        <input
                          type="checkbox"
                          checked={coLeadersChecked.includes("Elisa Lopez")}
                          onChange={() => handleToggleCoLeader("Elisa Lopez")}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-[11px] text-slate-700">Elisa Lopez (Demo)</span>
                      </label>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Payment Ratio (₱ per person)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400">
                    <DollarSign className="h-4 w-4" />
                  </span>
                  <input
                    type="number"
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    className="bg-slate-50 border p-2 pl-8 w-full rounded focus:outline-none font-mono"
                    required
                  />
                </div>
              </div>

              {/* Barangay Checklist selection */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Assigned Barangay Boundaries</label>
                <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
                  {LIST_BARANGAYS.map((b, i) => (
                    <label key={i} className="flex items-center gap-1.5 text-slate-600 font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={barangaysChecked.includes(b)}
                        onChange={() => handleToggleBarangay(b)}
                        className="rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                      />
                      <span>{b}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowAdd(false)}
                  className="flex-1 py-2 border rounded font-semibold text-slate-500 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded shadow-sm"
                >
                  Save Group
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
