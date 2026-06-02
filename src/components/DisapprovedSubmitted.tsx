import React, { useEffect, useState } from 'react';
import { User, Household } from '../types';
import { 
  ShieldAlert, Edit3, CheckCircle2, MessageSquare, AlertTriangle, 
  RefreshCw, MapPin, Phone, User as UserIcon, Calendar, Check, X, ClipboardList
} from 'lucide-react';

interface DisapprovedProps {
  currentUser: User;
}

export default function DisapprovedSubmitted({ currentUser }: DisapprovedProps) {
  const [items, setItems] = useState<Household[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Edit form states
  const [editingItem, setEditingItem] = useState<Household | null>(null);
  const [editHeadName, setEditHeadName] = useState('');
  const [editContact, setEditContact] = useState('');
  const [editBarangay, setEditBarangay] = useState('');
  const [editPurok, setEditPurok] = useState('');
  const [editLat, setEditLat] = useState('');
  const [editLng, setEditLng] = useState('');
  const [editPmrf, setEditPmrf] = useState<'Willing' | 'Not Willing' | 'Pending'>('Willing');
  const [editYakap, setEditYakap] = useState<'Willing' | 'Not Willing' | 'Pending'>('Willing');
  
  // PMRF details nested edit
  const [editPurpose, setEditPurpose] = useState<'REGISTRATION' | 'UPDATING'>('REGISTRATION');
  const [editPin, setEditPin] = useState('');
  const [editMotherMaiden, setEditMotherMaiden] = useState('');
  const [editSpouseName, setEditSpouseName] = useState('');
  const [editBirthDate, setEditBirthDate] = useState('');
  const [editBirthPlace, setEditBirthPlace] = useState('');
  const [editSex, setEditSex] = useState<'Male' | 'Female'>('Male');
  const [editCivilStatus, setEditCivilStatus] = useState<'Single' | 'Married' | 'Annulled' | 'Widowed' | 'Legally Separated'>('Single');
  const [editCitizenship, setEditCitizenship] = useState<'FILIPINO' | 'FOREIGN' | 'DUAL'>('FILIPINO');
  
  const LIST_BARANGAYS = ['San Francisco', 'Santa Lucia', 'Tuburan', 'Lumbia', 'Balangasan'];
  const LIST_PUROKS = ['Purok Avocado', 'Purok Mangga', 'Purok Saging', 'Purok Durian', 'Purok Rambutan', 'Purok 1', 'Purok 2', 'Purok 3', 'Purok 4', 'Purok 5'];

  const fetchDisapproved = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/households/disapproved', {
        headers: {
          'x-user-email': currentUser.email
        }
      });
      if (res.ok) {
        const data = await res.json();
        setItems(data);
      } else {
        const err = await res.json();
        setErrorMsg(err.error || 'Failed to fetch disapproved submissions.');
      }
    } catch (e) {
      setErrorMsg('Network error checking disapproved logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDisapproved();
  }, [currentUser]);

  const handleRandomCoordinates = () => {
    const lat = 7.82 + Math.random() * 0.02;
    const lng = 123.42 + Math.random() * 0.02;
    setEditLat(lat.toFixed(5));
    setEditLng(lng.toFixed(5));
  };

  const handleOpenEdit = (h: Household) => {
    setEditingItem(h);
    setEditHeadName(h.householdHead);
    setEditContact(h.contactNumber);
    setEditBarangay(h.barangay);
    setEditPurok(h.purok);
    setEditLat(h.latitude.toString());
    setEditLng(h.longitude.toString());
    setEditPmrf(h.pmrfStatus);
    setEditYakap(h.yakapWillingStatus);

    // Load nested details
    const det = h.pmrfDetails || {};
    setEditPurpose(det.purpose || 'REGISTRATION');
    setEditPin(det.pin || '');
    setEditMotherMaiden(det.motherMaiden || '');
    setEditSpouseName(det.spouseName || '');
    setEditBirthDate(det.birthDate || '');
    setEditBirthPlace(det.birthPlace || 'Pagadian City');
    setEditSex(det.sex || 'Male');
    setEditCivilStatus(det.civilStatus || 'Single');
    setEditCitizenship(det.citizenship || 'FILIPINO');
  };

  const handleSaveAndResubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      const updatedData = {
        householdHead: editHeadName,
        contactNumber: editContact,
        barangay: editBarangay,
        purok: editPurok,
        latitude: parseFloat(editLat) || editingItem.latitude,
        longitude: parseFloat(editLng) || editingItem.longitude,
        pmrfStatus: editPmrf,
        yakapWillingStatus: editYakap,
        pmrfDetails: {
          ...(editingItem.pmrfDetails || {}),
          purpose: editPurpose,
          pin: editPin,
          motherMaiden: editMotherMaiden,
          spouseName: editSpouseName,
          birthDate: editBirthDate,
          birthPlace: editBirthPlace,
          sex: editSex,
          civilStatus: editCivilStatus,
          citizenship: editCitizenship
        }
      };

      const res = await fetch('/api/households/edit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({
          id: editingItem.id,
          householdData: updatedData,
          // keep existing members & dependents
          membersData: null,
          dependentsData: null
        })
      });

      if (res.ok) {
        alert('Household data modified and successfully resubmitted to Verification Queue!');
        setEditingItem(null);
        fetchDisapproved();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to resubmit changes.');
      }
    } catch (err) {
      alert('Network error saving changes.');
    }
  };

  return (
    <div className="space-y-6 font-sans text-xs">
      {/* Dynamic Header banner */}
      <div className="bg-gradient-to-r from-red-900 to-slate-900 p-6 rounded-2xl text-white shadow-md border border-red-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-red-500 animate-pulse" />
            Disapproved Submissions Portal
          </h2>
          <p className="text-slate-350 text-[10px] mt-1 font-medium">
            Active view of submitted household profiles sent back by evaluators due to missing data, incorrect attachments, or invalid formats.
          </p>
        </div>
        <button 
          onClick={fetchDisapproved}
          className="bg-white/10 hover:bg-white/20 text-white font-bold py-2 p-3 rounded-lg flex items-center gap-1.5 transition active:scale-95 text-[10px] uppercase cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Force Sync
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-solid border-red-650 border-r-transparent mb-1.5"></div>
          <p className="text-slate-400 font-medium">Scanning disapproved files and synchronizing records...</p>
        </div>
      ) : errorMsg ? (
        <div className="bg-red-50 text-red-700 border-l-4 border-red-500 p-4 rounded-xl font-medium shadow-xs">
          {errorMsg}
        </div>
      ) : items.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border-2 border-dashed border-slate-200 text-slate-400">
          <ClipboardList className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-slate-700 text-sm">Perfect Record Integrity!</h3>
          <p className="text-[10px] text-slate-500 mt-1 max-w-sm mx-auto">
            You do not have any disapproved household files. All submissions are either pending validation or successfully verified inside Saint Francis Database.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {items.map((h) => {
            const hasAttachment = h.attachments && h.attachments.length > 0;
            return (
              <div 
                key={h.id} 
                className="bg-white border-2 border-red-100 rounded-2xl p-5 shadow-sm space-y-4 hover:shadow-md transition relative overflow-hidden"
              >
                {/* Visual red tag in top corners */}
                <div className="absolute top-0 right-0 bg-red-600 text-white font-extrabold uppercase text-[8px] font-mono tracking-widest px-3 py-1 rounded-bl-xl shadow-xs">
                  DISAPPROVED
                </div>

                <div className="flex items-start gap-3.5 border-b pb-3">
                  <div className="h-11 w-11 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center font-bold text-sm shrink-0">
                    🏠
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono bg-red-100 text-red-800 text-[10px] px-1.5 py-0.5 rounded font-extrabold">
                        {h.householdNumber}
                      </span>
                      <span className="text-slate-400 font-mono text-[9.5px]">
                        Created: {h.createdAt ? new Date(h.createdAt).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-slate-900 text-base mt-1">
                      {h.householdHead}
                    </h3>
                  </div>
                </div>

                {/* CRITICAL REASON DISAPPROVED INSIDE HIGH VISIBILITY CARD */}
                <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-3.5 space-y-1">
                  <span className="text-red-550 font-bold uppercase tracking-wider text-[9px] flex items-center gap-1">
                    <MessageSquare className="h-3.5 w-3.5" /> Feedbacks on Lacking / Missing items:
                  </span>
                  <p className="text-red-900 font-extrabold text-[11px] leading-snug">
                    {h.remarks || 'No detailed review log provided yet.'}
                  </p>
                </div>

                {/* Key metadata */}
                <div className="bg-slate-50/70 border rounded-xl p-3 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" /> Loc: <strong>{h.purok}, {h.barangay}</strong>
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-slate-400" /> Phone: <strong className="font-mono">{h.contactNumber || 'N/A'}</strong>
                  </span>
                  <span className="flex items-center gap-1">
                    <UserIcon className="h-3.5 w-3.5 text-slate-400" /> Field Personnel: <strong>{h.createdBy}</strong>
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" /> Submitter: <strong className="text-slate-700">{h.createdBy}</strong>
                  </span>
                </div>

                {/* Action buttons */}
                <div className="pt-2 border-t flex justify-between items-center gap-3">
                  <div className="text-[10px]">
                    {hasAttachment ? (
                      <span className="text-emerald-600 font-bold">📎 ID Scans Attached</span>
                    ) : (
                      <span className="text-red-600 font-bold animate-pulse">⚠️ Missing Scanned ID Attachments</span>
                    )}
                  </div>
                  <button
                    onClick={() => handleOpenEdit(h)}
                    className="bg-blue-600 hover:bg-blue-750 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-1 shadow-sm transition hover:shadow-md cursor-pointer text-[10px] uppercase"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Correct details & Resubmit
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* QUICK CORRECT MODAL DIALOG */}
      {editingItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[110] p-4 text-xs font-sans text-slate-800">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative border overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Edit3 className="h-5 w-5 text-blue-600" />
                  Revise Submission Details
                </h2>
                <p className="text-slate-400 text-[10px] mt-0.5">Solve discrepancies to stamp record clear of gaps and resubmit.</p>
              </div>
              <button 
                onClick={() => setEditingItem(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            {/* Prominent remarks notification at top of form */}
            <div className="bg-amber-50 border-l-4 border-amber-500 rounded-lg p-3 mb-4 text-amber-900 text-[10.5px]">
              <strong className="block font-bold">Lacking / Incomplete Feedback:</strong>
              <p className="font-semibold">{editingItem.remarks || 'No detailed review log provided yet.'}</p>
            </div>

            <form onSubmit={handleSaveAndResubmit} className="space-y-4">
              <span className="font-bold text-blue-800 block uppercase tracking-wider text-[10px] border-b pb-1">1. Demographics & Geotag</span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">Household Head Name</label>
                  <input
                    type="text"
                    value={editHeadName}
                    onChange={(e) => setEditHeadName(e.target.value)}
                    className="w-full mt-1.5 border border-slate-300 rounded px-2.5 py-1.5 outline-none focus:border-blue-500 bg-slate-50"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">Contact Phone Number</label>
                  <input
                    type="text"
                    value={editContact}
                    onChange={(e) => setEditContact(e.target.value)}
                    className="w-full mt-1.5 border border-slate-300 rounded px-2.5 py-1.5 outline-none focus:border-blue-500 bg-slate-50 font-mono"
                    placeholder="e.g. 09123456789"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">Select Barangay Position</label>
                  <select
                    value={editBarangay}
                    onChange={(e) => setEditBarangay(e.target.value)}
                    className="w-full mt-1.5 border border-slate-300 rounded px-2.5 py-1.5 outline-none bg-white focus:border-blue-500"
                    required
                  >
                    {LIST_BARANGAYS.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">Assign Purok Sector</label>
                  <select
                    value={editPurok}
                    onChange={(e) => setEditPurok(e.target.value)}
                    className="w-full mt-1.5 border border-slate-300 rounded px-2.5 py-1.5 outline-none bg-white focus:border-blue-500"
                    required
                  >
                    {LIST_PUROKS.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none mb-1.5">Geotag Coordinates (Lat & Lng Index)</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={editLat} 
                      onChange={(e) => setEditLat(e.target.value)} 
                      placeholder="Latitude"
                      className="flex-1 bg-white border p-1 border-slate-300 rounded text-center text-[10px] font-mono outline-none"
                    />
                    <input 
                      type="text" 
                      value={editLng} 
                      onChange={(e) => setEditLng(e.target.value)} 
                      placeholder="Longitude"
                      className="flex-1 bg-white border p-1 border-slate-300 rounded text-center text-[10px] font-mono outline-none font-semibold"
                    />
                    <button 
                      type="button" 
                      onClick={handleRandomCoordinates}
                      title="Auto Tag Coordinates"
                      className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] uppercase rounded shadow-xs shrink-0 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      📍 Tag Coords
                    </button>
                  </div>
                </div>
              </div>

              <span className="font-bold text-blue-800 block uppercase tracking-wider text-[10px] border-b pb-1 pt-2">2. PhilHealth PMRF Duplicate Form fields</span>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase">Filing Purpose</label>
                  <select
                    value={editPurpose}
                    onChange={(e: any) => setEditPurpose(e.target.value)}
                    className="w-full mt-1 border border-slate-300 rounded px-2 py-1 outline-none font-semibold bg-white"
                  >
                    <option value="REGISTRATION">REGISTRATION</option>
                    <option value="UPDATING">UPDATING</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase">PIN Identification No.</label>
                  <input
                    type="text"
                    value={editPin}
                    onChange={(e) => setEditPin(e.target.value)}
                    placeholder="PhilHealth PIN"
                    className="w-full mt-1 border border-slate-300 rounded px-2 py-1 outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase">Spouse Full Name</label>
                  <input
                    type="text"
                    value={editSpouseName}
                    onChange={(e) => setEditSpouseName(e.target.value)}
                    placeholder="Spouse Name"
                    className="w-full mt-1 border border-slate-300 rounded px-2 py-1 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase">Mother's Maiden Name</label>
                  <input
                    type="text"
                    value={editMotherMaiden}
                    onChange={(e) => setEditMotherMaiden(e.target.value)}
                    placeholder="Mother's Maiden"
                    className="w-full mt-1 border border-slate-300 rounded px-2 py-1 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase">Date of Birth</label>
                  <input
                    type="date"
                    value={editBirthDate}
                    onChange={(e) => setEditBirthDate(e.target.value)}
                    className="w-full mt-1 border border-slate-300 rounded px-2 py-1 outline-none font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase">Sex</label>
                  <select
                    value={editSex}
                    onChange={(e: any) => setEditSex(e.target.value)}
                    className="w-full mt-1 border border-slate-300 rounded px-2 py-1 bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase">Civil Status</label>
                  <select
                    value={editCivilStatus}
                    onChange={(e: any) => setEditCivilStatus(e.target.value)}
                    className="w-full mt-1 border border-slate-300 rounded px-2 py-1 bg-white font-semibold"
                  >
                    <option value="Single">Single</option>
                    <option value="Married">Married</option>
                    <option value="Annulled">Annulled</option>
                    <option value="Widowed">Widowed</option>
                    <option value="Legally Separated">Legally Separated</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase">Citizenship</label>
                  <select
                    value={editCitizenship}
                    onChange={(e: any) => setEditCitizenship(e.target.value)}
                    className="w-full mt-1 border border-slate-300 rounded px-2 py-1 bg-white font-semibold"
                  >
                    <option value="FILIPINO">FILIPINO</option>
                    <option value="FOREIGN">FOREIGN</option>
                    <option value="DUAL">DUAL CITIZEN</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase">Birth Place</label>
                  <input
                    type="text"
                    value={editBirthPlace}
                    onChange={(e) => setEditBirthPlace(e.target.value)}
                    placeholder="City or Municipality"
                    className="w-full mt-1 border border-slate-300 rounded px-2 py-1 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 pt-2 border-t">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">PhilHealth Program Willingness</label>
                  <div className="flex gap-4 mt-2">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="editPmrfVal" 
                        checked={editPmrf === 'Willing'} 
                        onChange={() => setEditPmrf('Willing')} 
                      />
                      <span className="font-bold text-emerald-600">Willing</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="editPmrfVal" 
                        checked={editPmrf === 'Not Willing'} 
                        onChange={() => setEditPmrf('Not Willing')} 
                      />
                      <span className="font-bold text-red-600">Not Willing</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="editPmrfVal" 
                        checked={editPmrf === 'Pending'} 
                        onChange={() => setEditPmrf('Pending')} 
                      />
                      <span className="font-bold text-slate-500">Pending</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">Yakap Willingness Status</label>
                  <div className="flex gap-4 mt-2">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="editYakapVal" 
                        checked={editYakap === 'Willing'} 
                        onChange={() => setEditYakap('Willing')} 
                      />
                      <span className="font-bold text-emerald-600">Willing</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="editYakapVal" 
                        checked={editYakap === 'Not Willing'} 
                        onChange={() => setEditYakap('Not Willing')} 
                      />
                      <span className="font-bold text-red-600">Not Willing</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="editYakapVal" 
                        checked={editYakap === 'Pending'} 
                        onChange={() => setEditYakap('Pending')} 
                      />
                      <span className="font-bold text-slate-500">Pending</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3.5 border-t border-slate-100 text-[10.5px]">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 border font-bold uppercase rounded-xl hover:bg-slate-50 transition"
                >
                  Discard Changes
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold uppercase rounded-xl transition flex items-center gap-1 shadow-md"
                >
                  <Check className="h-4 w-4" /> Save Variations & Resubmit File
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
