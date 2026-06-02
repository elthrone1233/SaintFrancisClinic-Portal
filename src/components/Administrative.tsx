import React, { useEffect, useState } from 'react';
import { Barangay, Purok, Household, User } from '../types';
import { 
  Building2, Activity, MapPin, ClipboardCheck, CheckCircle2, 
  XCircle, MessageSquare, ShieldAlert, Table, Search, RefreshCw,
  FileText, Image, AlertTriangle, Eye, ChevronDown, ChevronUp
} from 'lucide-react';

interface AdminProps {
  currentUser: User;
  tabType: 'barangays' | 'puroks' | 'approvals' | 'audit';
}

export default function Administrative({ currentUser, tabType }: AdminProps) {
  // States
  const [barangays, setBarangays] = useState<Barangay[]>([]);
  const [puroks, setPuroks] = useState<Purok[]>([]);
  const [approvalsQueue, setApprovalsQueue] = useState<Household[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // States for dynamic add panels
  const [showAddBarangay, setShowAddBarangay] = useState(false);
  const [newBarangayName, setNewBarangayName] = useState('');

  const [showAddPurok, setShowAddPurok] = useState(false);
  const [newPurokName, setNewPurokName] = useState('');
  const [newPurokBarangay, setNewPurokBarangay] = useState('');

  // Search filter inside logs
  const [logSearch, setLogSearch] = useState('');
  
  // Reviewer comment remarks mapped by ID to prevent state replication across rows
  const [remarksMap, setRemarksMap] = useState<Record<string, string>>({});
  const [expandedHHId, setExpandedHHId] = useState<string | null>(null);

  const handleAddBarangay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBarangayName.trim()) return;

    try {
      const res = await fetch('/api/barangays/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({ name: newBarangayName })
      });
      if (res.ok) {
        alert('Barangay registered successfully!');
        setNewBarangayName('');
        setShowAddBarangay(false);
        fetchRequiredData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to add barangay');
      }
    } catch (err) {
      alert('Network error adding barangay');
    }
  };

  const handleDeleteBarangay = async (id: string, name: string) => {
    if (!confirm(`Are you absolutely sure you want to delete Barangay "${name}" and all of its associated Purok subdivisions?`)) {
      return;
    }
    try {
      const res = await fetch('/api/barangays/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        alert('Barangay deleted.');
        fetchRequiredData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to delete');
      }
    } catch(e) {}
  };

  const handleAddPurok = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPurokName.trim() || !newPurokBarangay) return;

    try {
      const res = await fetch('/api/puroks/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({ name: newPurokName, barangay: newPurokBarangay })
      });
      if (res.ok) {
        alert('Purok registered successfully!');
        setNewPurokName('');
        setShowAddPurok(false);
        fetchRequiredData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to add purok');
      }
    } catch (err) {
      alert('Network error adding purok');
    }
  };

  const handleDeletePurok = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete Purok "${name}"?`)) {
      return;
    }
    try {
      const res = await fetch('/api/puroks/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        alert('Purok deleted.');
        fetchRequiredData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to delete');
      }
    } catch(e) {}
  };

  useEffect(() => {
    fetchRequiredData();
  }, [tabType]);

  const fetchRequiredData = async () => {
    setLoading(true);
    try {
      if (tabType === 'barangays') {
        const res = await fetch('/api/barangays');
        if (res.ok) {
          const data = await res.json();
          setBarangays(data.barangays);
        }
      } else if (tabType === 'puroks') {
        const res = await fetch('/api/puroks');
        if (res.ok) {
          const data = await res.json();
          setPuroks(data);
        }
        const bRes = await fetch('/api/barangays');
        if (bRes.ok) {
          const bData = await bRes.json();
          setBarangays(bData.barangays || []);
        }
      } else if (tabType === 'approvals') {
        const res = await fetch('/api/approvals/list');
        if (res.ok) {
          const data = await res.json();
          setApprovalsQueue(data);
        }
      } else if (tabType === 'audit') {
        const res = await fetch('/api/logs');
        if (res.ok) {
          const data = await res.json();
          setAuditLogs(data);
        }
      }
    } catch(e) {}
    finally {
      setLoading(false);
    }
  };

  const handleApproveAction = async (id: string, action: 'Approve' | 'Disapprove') => {
    try {
      const remarks = remarksMap[id] || '';
      const res = await fetch('/api/approvals/action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({ householdId: id, action, remarks })
      });
      if (res.ok) {
        alert(`Household file review settled as: ${action}d!`);
        setRemarksMap(prev => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
        fetchRequiredData();
      } else {
        const err = await res.json();
        alert(err.error || 'Review Failed');
      }
    } catch(e) {}
  };

  // Grid views depending on administrative activeTab type
  return (
    <div className="font-sans text-xs">
      
      {/* MODULE 1: BARANGAYS VIEW PANEL */}
      {tabType === 'barangays' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-1.5 leading-none">
                <Building2 className="h-5 w-5 text-blue-600 animate-pulse" />
                Barangay Operating Boundaries
              </h2>
              <p className="text-slate-400 text-[10px] mt-1">Review statistical progresses, purok subdivisions, and registration indexes</p>
            </div>
            <div className="flex items-center gap-2">
              {currentUser.position === 'ADMIN' && (
                <button
                  onClick={() => setShowAddBarangay(!showAddBarangay)}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition text-[11px] flex items-center gap-1 cursor-pointer shadow-xs"
                >
                  ➕ New Barangay
                </button>
              )}
              <button 
                onClick={fetchRequiredData} 
                className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition"
              >
                <RefreshCw className="h-4 w-4 text-slate-500" />
              </button>
            </div>
          </div>

          {showAddBarangay && (
            <form onSubmit={handleAddBarangay} className="bg-white p-5 rounded-xl border border-blue-100 shadow-md space-y-4 max-w-sm animate-fade-in">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 text-xs">Register New Barangay</h3>
                <button type="button" onClick={() => setShowAddBarangay(false)} className="text-slate-400 hover:text-slate-600 font-bold text-sm">✕</button>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">Barangay Name</label>
                <input 
                  type="text" 
                  value={newBarangayName}
                  onChange={(e) => setNewBarangayName(e.target.value)}
                  placeholder="e.g. Barangay San Jose"
                  className="w-full mt-1.5 border border-slate-300 rounded px-2.5 py-1.5 text-xs outline-none focus:border-blue-500 bg-slate-50/50"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 text-[10px] pt-1">
                <button 
                  type="button" 
                  onClick={() => setShowAddBarangay(false)}
                  className="px-2.5 py-1.5 border rounded hover:bg-slate-50 font-bold uppercase transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold uppercase transition shadow-xs"
                >
                  Save Barangay
                </button>
              </div>
            </form>
          )}

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-solid border-blue-600 border-r-transparent"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {barangays.map((b) => (
                <div key={b.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4 hover:shadow-md transition">
                  <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-sm">{b.name}</span>
                      {currentUser.position === 'ADMIN' && (
                        <button 
                          onClick={() => handleDeleteBarangay(b.id, b.name)} 
                          className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition"
                          title="Delete Barangay"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <span className="bg-blue-100 text-blue-800 font-bold px-1.5 py-0.5 rounded text-[9px] font-mono whitespace-nowrap">
                      {b.puroksCount || 0} Puroks Subdivided
                    </span>
                  </div>

                  <div className="space-y-3 pt-2">
                    {/* progress 1 */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-semibold text-slate-500 leading-none">
                        <span>Household Approval Progress</span>
                        <span className="text-slate-700 font-mono font-bold">{b.householdProgressBar}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div 
                          style={{ width: `${b.householdProgressBar}%` }}
                          className="bg-sky-500 h-full rounded-full transition-all duration-1000"
                        ></div>
                      </div>
                    </div>

                    {/* progress 2 */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-semibold text-slate-500 leading-none">
                        <span>Member Enrollment Rate</span>
                        <span className="text-slate-700 font-mono font-bold">{b.membersProgressBar}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div 
                          style={{ width: `${b.membersProgressBar}%` }}
                          className="bg-indigo-600 h-full rounded-full transition-all duration-1000"
                        ></div>
                      </div>
                    </div>

                    {/* progress 3 */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-semibold text-slate-500 leading-none">
                        <span>PMRF Consent Rate</span>
                        <span className="text-slate-700 font-mono font-bold">{b.pmrfProgressBar}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div 
                          style={{ width: `${b.pmrfProgressBar}%` }}
                          className="bg-teal-500 h-full rounded-full transition-all duration-1000"
                        ></div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-50 pt-3 flex justify-between items-center text-[10px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block"></span>
                      Yakap Consent Count:
                    </span>
                    <strong className="text-slate-700 font-bold">{b.yakapWillingCount || 12} heads Willing</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODULE 2: PUROKS GRIDS */}
      {tabType === 'puroks' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-1.5 leading-none">
                <MapPin className="h-5 w-5 text-blue-600" />
                Puroks Demographic Analytics
              </h2>
              <p className="text-slate-400 text-[10px] mt-1 font-mono">Metrics of household sectors in Pagadian City</p>
            </div>
            <div className="flex items-center gap-2">
              {currentUser.position === 'ADMIN' && (
                <button
                  onClick={() => setShowAddPurok(!showAddPurok)}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition text-[11px] flex items-center gap-1 cursor-pointer shadow-xs"
                >
                  ➕ New Purok
                </button>
              )}
              <button 
                onClick={fetchRequiredData} 
                className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition"
              >
                <RefreshCw className="h-4 w-4 text-slate-500" />
              </button>
            </div>
          </div>

          {showAddPurok && (
            <form onSubmit={handleAddPurok} className="bg-white p-5 rounded-xl border border-blue-100 shadow-md space-y-4 max-w-sm animate-fade-in">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 text-xs">Register New Purok</h3>
                <button type="button" onClick={() => setShowAddPurok(false)} className="text-slate-400 hover:text-slate-600 font-bold text-sm">✕</button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">Purok Name</label>
                  <input 
                    type="text" 
                    value={newPurokName}
                    onChange={(e) => setNewPurokName(e.target.value)}
                    placeholder="e.g. Purok 1"
                    className="w-full mt-1.5 border border-slate-300 rounded px-2.5 py-1.5 text-xs outline-none focus:border-blue-500 bg-slate-50/50"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">Select Barangay Location</label>
                  <select 
                    value={newPurokBarangay}
                    onChange={(e) => setNewPurokBarangay(e.target.value)}
                    className="w-full mt-1.5 border border-slate-300 rounded px-2.5 py-1.5 text-xs outline-none bg-white focus:border-blue-500"
                    required
                  >
                    <option value="">-- Choose Barangay --</option>
                    {barangays.map(brg => (
                      <option key={brg.id} value={brg.name}>{brg.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 text-[10px] pt-1">
                <button 
                  type="button" 
                  onClick={() => setShowAddPurok(false)}
                  className="px-2.5 py-1.5 border rounded hover:bg-slate-50 font-bold uppercase transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold uppercase transition shadow-xs"
                >
                  Save Purok
                </button>
              </div>
            </form>
          )}

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-solid border-blue-600 border-r-transparent"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {puroks.map((p) => (
                <div key={p.id} className="bg-white p-4.5 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between hover:shadow-md transition">
                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-slate-800 text-sm leading-none">{p.name}</h3>
                        <span className="text-[10px] text-slate-400 mt-1 block">Sector of: {p.barangay}</span>
                      </div>
                      {currentUser.position === 'ADMIN' && (
                        <button 
                          onClick={() => handleDeletePurok(p.id, p.name)} 
                          className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition -mt-1 -mr-1"
                          title="Delete Purok"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center text-xs mt-4 bg-slate-50 p-2.5 rounded border border-slate-100">
                    <div>
                      <span className="text-[9px] text-slate-400 block font-semibold">Households</span>
                      <strong className="text-slate-700 block mt-1">{p.householdCount} files</strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block font-semibold">Citizens</span>
                      <strong className="text-slate-700 block mt-1">{p.memberCount} heads</strong>
                    </div>
                  </div>

                  <div className="border-t border-slate-50 pt-2.5 mt-2.5 grid grid-cols-2 gap-1 text-[9px] text-slate-400">
                    <div>PMRF: <span className="text-slate-600 font-bold">{p.pmrfCount} Willing</span></div>
                    <div>Yakap: <span className="text-slate-600 font-bold">{p.yakapWillingCount} Willing</span></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODULE 3: HOUSEHOLDS APPROVAL QUEUE */}
      {tabType === 'approvals' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-1.5 leading-none">
                <ShieldAlert className="h-5 w-5 text-amber-600 animate-pulse" />
                Household Verification Queue
              </h2>
              <p className="text-slate-400 text-[10px] mt-1">Authorized personnel (Admin, HR, IT) evaluates and approves submissions</p>
            </div>
            <button 
              onClick={fetchRequiredData} 
              className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition"
            >
              <RefreshCw className="h-4 w-4 text-slate-500" />
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-solid border-blue-600 border-r-transparent"></div>
            </div>
          ) : approvalsQueue.length === 0 ? (
            <div className="text-center p-12 bg-white rounded-xl border border-slate-100 text-slate-400">
               Evaluation Queue completely clear! No pending households require verification at this time.
            </div>
          ) : (
            <div className="space-y-4">
              {approvalsQueue.map((h) => {
                // Safely gather PMRF fields
                const details = h.pmrfDetails || {};
                const hasAttachment = h.attachments && h.attachments.length > 0;
                const isExpanded = expandedHHId === h.id;

                return (
                  <div key={h.id} className="bg-white border-2 border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 hover:shadow-md transition">
                    
                    {/* Header bar of the card */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-3 gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono bg-blue-100 text-blue-800 text-[9px] px-1.5 py-0.5 rounded font-extrabold">{h.householdNumber}</span>
                          <span className="font-mono font-medium text-slate-400 text-[10px]">Submitted: {h.createdAt ? new Date(h.createdAt).toLocaleDateString() : 'N/A'}</span>
                        </div>
                        <h3 className="font-extrabold text-slate-900 text-base mt-1 flex items-center gap-1.5 leading-none">
                          🏠 {h.householdHead}
                        </h3>
                      </div>
                      
                      <div className="flex items-center gap-2 self-stretch md:self-auto justify-between md:justify-end">
                        {/* Attachment Warning / Success Indicator Badge */}
                        {hasAttachment ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-800 font-extrabold uppercase text-[9px] rounded-lg border border-emerald-300">
                            📎 {h.attachments.length} ID Proofs Attached
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-100 text-red-700 font-extrabold uppercase text-[9px] rounded-lg border border-red-300 animate-pulse">
                            ⚠️ MISSING ATTACHMENTS
                          </span>
                        )}

                        <span className="px-2 py-1 bg-amber-50 text-amber-700 font-extrabold font-mono uppercase tracking-wider text-[9px] border border-amber-200 rounded-full">
                          Pending review
                        </span>
                      </div>
                    </div>

                    {/* Standard details block */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-slate-500 bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                      <div>Address Sub: <strong className="text-slate-800 block text-[11px]">{h.purok}, {h.barangay}</strong></div>
                      <div>Contact Line: <strong className="text-slate-850 block text-[11px] font-mono">{h.contactNumber || 'N/A'}</strong></div>
                      <div>Created By: <strong className="text-slate-750 block text-[11px]">{h.createdBy}</strong></div>
                      <div>GPS Geotag Index: <strong className="text-slate-800 block font-mono text-[11px]">{h.latitude.toFixed(6)}, {h.longitude.toFixed(6)}</strong></div>
                    </div>

                    {/* INTERACTIVE PMRF DOSSIER EXPANSION CONTROL */}
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedHHId(isExpanded ? null : h.id)}
                        className={`w-full py-2 px-3 border rounded-xl font-bold text-[11px] flex items-center justify-between transition ${
                          isExpanded ? 'bg-slate-800 border-slate-800 text-white' : 'bg-white border-blue-200 hover:border-blue-500 text-blue-600'
                        }`}
                      >
                        <span className="flex items-center gap-1.5 uppercase tracking-wider">
                          <FileText className="h-4 w-4" />
                          {isExpanded ? 'Hide Paper-styled PMRF Form Sheet' : 'Expand & View Completed PMRF Registration Form'}
                        </span>
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>

                      {/* THE FULL PMRF DETAILED SHEET DISPLAY */}
                      {isExpanded && (
                        <div className="border border-slate-350 rounded-xl bg-slate-50 p-3 md:p-5 space-y-4 max-h-[60vh] overflow-y-auto animate-fade-in text-[11px]">
                          
                          {/* Mini twin header */}
                          <div className="border-b-2 border-slate-300 pb-2 flex justify-between items-center text-slate-800">
                            <div>
                              <h4 className="font-extrabold uppercase text-xs">PMRF Digital Record Dossier</h4>
                              <p className="text-[9px] text-slate-500">PhilHealth Member Registration Form duplicate for verification</p>
                            </div>
                            <div className="text-right">
                              <span className="font-extrabold block text-[9px] text-slate-500 uppercase">OFFICIAL PIN</span>
                              <strong className="font-mono text-xs tracking-wider bg-amber-50 px-2 py-0.5 rounded border font-bold text-slate-800">{details.pin || 'N/A (No PIN yet)'}</strong>
                            </div>
                          </div>

                          {/* Quick details banner (Purpose / Preferred Provider) */}
                          <div className="grid grid-cols-2 gap-3 bg-white p-2.5 rounded border border-slate-200">
                            <div>
                              <span className="block text-[9px] text-[#1a56db] font-extrabold uppercase tracking-wide leading-none">Purpose of Filing</span>
                              <strong className="text-slate-800 uppercase block font-bold text-[11.5px] mt-1">{details.purpose || 'REGISTRATION'}</strong>
                            </div>
                            <div>
                              <span className="block text-[9px] text-slate-500 font-extrabold uppercase tracking-wide leading-none">Preferred PhilHealth Konsulta Provider</span>
                              <strong className="text-slate-800 block text-[11.5px] mt-1 font-bold">{details.konsulta || 'SAINT FRANCIS CLINIC'}</strong>
                            </div>
                          </div>

                          {/* I. Personal Details Sheet Block */}
                          <div className="space-y-2">
                            <span className="block font-bold text-slate-700 bg-slate-200/80 px-2 py-1 rounded">I. Personal Details</span>
                            <div className="bg-white p-3 rounded-lg border grid grid-cols-1 md:grid-cols-4 gap-3">
                              <div>Last Name: <strong className="text-slate-800 block font-bold mt-0.5">{details.lastName || h.householdHead.split(',')[0]}</strong></div>
                              <div>First Name: <strong className="text-slate-800 block font-bold mt-0.5">{details.firstName || h.householdHead.split(',')[1] || h.householdHead}</strong></div>
                              <div>Middle Name: <strong className="text-slate-800 block mt-0.5">{details.middleName || 'N/A'}</strong></div>
                              <div>Extension: <strong className="text-slate-800 block mt-0.5">{details.nameExt || 'N/A'}</strong></div>
                              
                              <div className="md:col-span-2">Mother's Birth Maiden Name: <strong className="text-[#b91c1c] font-black uppercase text-xs block mt-0.5 bg-red-50 p-1 rounded font-serif border border-red-100">{details.motherMaiden || '⚠️ NOT FILLED'}</strong></div>
                              <div className="md:col-span-2">Spouse Complete Name Name: <strong className="text-slate-800 block font-semibold mt-0.5">{details.spouseName || 'N/A'}</strong></div>
                              
                              <div>Birth Date: <strong className="text-slate-800 block font-mono mt-0.5">{details.birthDate || 'N/A'}</strong></div>
                              <div>Birth Place: <strong className="text-slate-800 block mt-0.5">{details.birthPlace || 'N/A'}</strong></div>
                              <div>Sex: <strong className="text-slate-800 block mt-0.5 uppercase font-bold">{details.sex || 'N/A'}</strong></div>
                              <div>Civil Status: <strong className="text-slate-800 block font-extrabold mt-0.5 uppercase">{details.civilStatus || 'Single'}</strong></div>
                              
                              <div>Citizenship Status: <strong className="text-[#1a56db] block mt-0.5 uppercase font-bold">{details.citizenship || 'FILIPINO'}</strong></div>
                              <div>Philsys ID Number: <strong className="text-slate-800 block font-mono mt-0.5">{details.philsysNo || 'N/A'}</strong></div>
                              <div className="md:col-span-2">TIN Tax Account Number: <strong className="text-slate-800 block font-mono mt-0.5">{details.tin || 'N/A'}</strong></div>
                            </div>
                          </div>

                          {/* II. Address Check */}
                          <div className="space-y-2">
                            <span className="block font-bold text-slate-700 bg-slate-200/80 px-2 py-1 rounded">II. Address and Contact Information</span>
                            <div className="bg-white p-3 rounded-lg border space-y-3">
                              <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-slate-800">
                                <div className="md:col-span-3">Permanent Home Address:<strong className="text-slate-900 block font-semibold mt-0.5">Unit {details.addressUnit || 'N/A'}, {details.addressStreet || 'N/A'}, {details.addressSubdivision || 'N/A'}, Purok {h.purok}, Barangay {h.barangay}</strong></div>
                                <div>Zip Code:<strong className="text-slate-900 block font-mono mt-0.5">{details.addressZip || '7016'}</strong></div>
                              </div>

                              <div className="border-t pt-2.5 text-slate-500">
                                Mailing Same Address Status: <strong className="text-emerald-700 font-bold uppercase">{details.mailSame ? 'YES - IDENTICAL' : 'NO - CUSTOM'}</strong>
                                {!details.mailSame && (
                                  <div className="bg-amber-50/50 p-2 rounded border border-amber-100 text-slate-800 mt-1">
                                    Mailing Target: <strong>Unit {details.mailUnit || 'N/A'}, {details.mailStreet || 'N/A'}, {details.mailSubdivision || 'N/A'} (Zip: {details.mailZip || '7016'})</strong>
                                  </div>
                                )}
                              </div>

                              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t">
                                <div>Home Landline:<strong className="block text-slate-800 font-mono mt-0.5">{details.homePhone || 'N/A'}</strong></div>
                                <div>Mobile Number:<strong className="block text-[#b91c1c] font-mono font-extrabold text-[12px] mt-0.5">{details.mobileNo || h.contactNumber || '⚠️ MISSING'}</strong></div>
                                <div>Business Phone:<strong className="block text-slate-800 font-mono mt-0.5">{details.businessDirect || 'N/A'}</strong></div>
                                <div>Email Address:<strong className="block text-[#1a56db] font-semibold mt-0.5">{details.email || 'N/A'}</strong></div>
                              </div>
                            </div>
                          </div>

                          {/* III. Dependents declaration */}
                          <div className="space-y-2">
                            <span className="block font-bold text-slate-700 bg-slate-200/80 px-2 py-1 rounded">III. Declared Enrolled Family Dependents</span>
                            <div className="bg-white rounded-lg border overflow-hidden">
                              <table className="min-w-full text-[10px]">
                                <thead className="bg-slate-100 border-b font-extrabold text-slate-650">
                                  <tr>
                                    <th className="p-2 text-left">DEPENDENT FULL NAME</th>
                                    <th className="p-2 text-center">AGE</th>
                                    <th className="p-2 text-center">RELATIONSHIP</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y font-medium text-slate-700">
                                  {details.dependents && details.dependents.length > 0 ? (
                                    details.dependents.map((dep: any, dIdx: number) => (
                                      <tr key={dIdx} className="hover:bg-slate-50 transition">
                                        <td className="p-2 font-bold">{dep.fullName}</td>
                                        <td className="p-2 text-center font-mono">{dep.age} y/o</td>
                                        <td className="p-2 text-center">
                                          <span className="bg-amber-100 text-amber-800 border border-amber-300 px-2 py-0.5 rounded font-extrabold uppercase text-[9px]">
                                            {dep.relationship}
                                          </span>
                                        </td>
                                      </tr>
                                    ))
                                  ) : (
                                    <tr>
                                      <td colSpan={3} className="p-3 text-center text-slate-400 font-mono">
                                        No dependent dependents recorded under this PMRF submission.
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>

                          {/* IV. Contributor classification details */}
                          <div className="space-y-2">
                            <span className="block font-bold text-slate-700 bg-slate-200/80 px-2 py-1 rounded">IV. Member Classification & Financial details</span>
                            <div className="bg-white p-3 rounded-lg border grid grid-cols-1 md:grid-cols-4 gap-3">
                              <div>Category Block: <strong className="text-[#1a56db] block font-extrabold mt-0.5">{details.contributorCategory || 'INDIRECT'}</strong></div>
                              <div>Contributor Descriptor: <strong className="text-slate-850 block font-bold mt-0.5">{details.contributorType || 'Listahanan/Senior'}</strong></div>
                              <div>Profession Sector: <strong className="text-slate-800 block font-semibold mt-0.5">{details.profession || 'Self Employment/None'}</strong></div>
                              <div>Monthly Income Claimed: <strong className="text-slate-900 block font-bold font-mono mt-0.5 text-xs">PHP {parseInt(details.monthlyIncome || '15000').toLocaleString()}</strong></div>
                              
                              <div className="md:col-span-2">Income Proved Document Details: <strong className="text-emerald-700 block mt-0.5">{details.proofOfIncome || 'Barangay Indigency Clearance'}</strong></div>
                              <div>Consent Willing Status: <strong className="text-emerald-700 block font-extrabold mt-0.5">{h.pmrfStatus || 'Willing'}</strong></div>
                              <div>Yakap Willing Status: <strong className="text-blue-800 block font-extrabold mt-0.5">{h.yakapWillingStatus || 'Willing'}</strong></div>
                            </div>
                          </div>
                          
                        </div>
                      )}
                    </div>

                    {/* PHYSICAL ATTACHMENTS VIEW AREA FOR ADMIN REVIEW */}
                    <div className="p-4 bg-slate-50 border rounded-xl space-y-3">
                      <span className="font-extrabold text-slate-700 text-[10px] uppercase block tracking-wider flex items-center gap-1.5">
                        <Image className="h-4 w-4 text-emerald-600" />
                        Attached ID & Signed PDF Document Proof Scans:
                      </span>

                      {hasAttachment ? (
                        <div className="space-y-2">
                          <p className="text-[10px] text-slate-500 font-serif">
                            The following real document scans are loaded to prove eligibility. Hover or click preview to evaluate details at full resolution:
                          </p>
                          <div className="flex gap-4 flex-wrap">
                            {h.attachments.map((img, i) => (
                              <a 
                                key={i} 
                                href={img} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="relative border-2 border-emerald-500 rounded-lg overflow-hidden h-24 w-24 block hover:scale-105 active:scale-95 transition group"
                                title="Click to view file in new window"
                              >
                                <img src={img} alt="PMRF credential" className="h-full w-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 text-white font-extrabold opacity-0 group-hover:opacity-100 flex items-center justify-center text-[9px] transition">
                                  <Eye className="h-4 w-4" /> Full View
                                </div>
                              </a>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="bg-red-50 border border-red-150 p-3 rounded-lg flex items-center gap-3 text-red-800 font-semibold font-serif text-[11px]">
                          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
                          <div>
                            <strong className="block text-red-950">WARNING: No Attached Credentials Found!</strong>
                            Please review if there is an offline verification proof documented prior to approving this registration request.
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Comment formulation and Evaluation controls */}
                    <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col md:flex-row gap-3 items-end">
                      <div className="w-full">
                        <label className="text-[10px] text-slate-500 font-extrabold flex items-center gap-1.5 mb-1 uppercase tracking-wide">
                          <MessageSquare className="h-3.5 w-3.5 text-blue-600" /> Evaluator Remarks & Audit trail message
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Cleared health cards and coordinate references..."
                          value={remarksMap[h.id] || ''}
                          onChange={(e) => setRemarksMap({ ...remarksMap, [h.id]: e.target.value })}
                          className="bg-white border-2 border-slate-200 p-2.5 w-full rounded focus:outline-none focus:ring-2 focus:ring-[#1a56db] text-xs font-semibold text-slate-800"
                        />
                      </div>

                      <div className="flex gap-2.5 self-stretch md:self-auto shrink-0 font-bold text-xs text-white">
                        <button
                          onClick={() => handleApproveAction(h.id, 'Disapprove')}
                          className="flex-1 bg-red-600 hover:bg-red-700 px-4 py-3 rounded-xl flex items-center justify-center gap-1 shadow-md hover:shadow-xl transition cursor-pointer font-bold"
                        >
                          <XCircle className="h-4 w-4" /> Disapprove
                        </button>
                        <button
                          onClick={() => handleApproveAction(h.id, 'Approve')}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 px-5 py-3 rounded-xl flex items-center justify-center gap-1 shadow-md hover:shadow-xl transition cursor-pointer font-bold"
                        >
                          <CheckCircle2 className="h-4 w-4" /> Approve File
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODULE 4: AUDIT TRAIL LOGS */}
      {tabType === 'audit' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-1.5 leading-none">
                <Table className="h-5 w-5 text-blue-600 animate-pulse" />
                Clinical Action Audit Logs
              </h2>
              <p className="text-slate-400 text-[10px] mt-1">A complete real-time tracking audit of all database registrations, deletions and reviews</p>
            </div>
            
            <button 
              onClick={fetchRequiredData} 
              className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition anim"
            >
              <RefreshCw className="h-4 w-4 text-slate-500" />
            </button>
          </div>

          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 pointer-events-none">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Filter audit trail events..."
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              className="bg-white text-slate-705 border rounded-lg py-2 pl-8 pr-2 w-full sm:w-64 focus:outline-none"
            />
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-solid border-blue-600 border-r-transparent"></div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-100 overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse text-[11px] leading-tight">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 h-10 text-[9px] uppercase font-semibold text-slate-500 pl-4">
                    <th className="py-2 pl-4">Audit ID</th>
                    <th className="py-2">System Module</th>
                    <th className="py-2">Active Field Personnel</th>
                    <th className="py-2 text-left">Trigger Action Log</th>
                    <th className="py-2">Calendar Date</th>
                    <th className="py-2 pr-4 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 font-sans text-slate-600">
                  {auditLogs.filter(log => 
                    log.user.toLowerCase().includes(logSearch.toLowerCase()) || 
                    log.action.toLowerCase().includes(logSearch.toLowerCase()) ||
                    log.module.toLowerCase().includes(logSearch.toLowerCase())
                  ).map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50 transition">
                      <td className="py-3 pl-4 font-mono font-medium text-slate-400 text-[10px]">{log.id}</td>
                      <td className="py-3 font-semibold text-blue-750">
                        <span className="bg-blue-50 px-1.5 py-0.5 rounded text-[9.5px]">
                          {log.module}
                        </span>
                      </td>
                      <td className="py-3 font-extrabold text-slate-800">{log.user}</td>
                      <td className="py-3 font-medium text-slate-600 text-left">{log.action}</td>
                      <td className="py-3 font-mono text-slate-400">{log.date}</td>
                      <td className="py-3 pr-4 text-right font-mono text-slate-400">{log.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
