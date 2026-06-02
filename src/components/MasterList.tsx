import React, { useEffect, useState } from 'react';
import { Search, Download, Filter, User, HelpCircle, Archive, Table } from 'lucide-react';
import { User as UserType } from '../types';

interface MasterListProps {
  currentUser: UserType;
}

export default function MasterList({ currentUser }: MasterListProps) {
  const [dataList, setDataList] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [barangayFilter, setBarangayFilter] = useState('');
  const [civilFilter, setCivilFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMasterList();
  }, []);

  const fetchMasterList = async () => {
    try {
      const res = await fetch('/api/masterlist');
      if (res.ok) {
        const data = await res.json();
        setDataList(data);
      }
    } catch(e) {}
    finally {
      setLoading(false);
    }
  };

  const filtered = dataList.filter(item => {
    const matchSearch = item.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || (item.role && item.role.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchBarangay = !barangayFilter || item.barangay === barangayFilter;
    return matchSearch && matchBarangay;
  });

  // Export excel spreadsheet
  const handleCSVDownload = () => {
    if (filtered.length === 0) return;
    const header = 'Full Name,Gender,Age,Address,Barangay,Purok,Recorded By,Date Added,Hierarchy Role\n';
    const rows = filtered.map(item => 
      `"${item.fullName}","${item.gender}",${item.age},"${item.address}","${item.barangay}","${item.purok}","${item.recordedBy}","${item.dateAdded}","${item.role}"`
    ).join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Saint_Francis_Clinic_Masterlist_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const listBarangays = Array.from(new Set(dataList.map(item => item.barangay)));

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4 font-sans text-xs">
      
      {/* Search Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-1.5 leading-none">
            <Table className="h-5 w-5 text-blue-600" />
            General Citizen Masterlist Directory
          </h2>
          <p className="text-slate-400 text-[10px] mt-1">
            Aggregated grid of all Household Heads, verified Members, and registered Dependents
          </p>
        </div>

        {/* Export action download */}
        {filtered.length > 0 && (
          <button
            onClick={handleCSVDownload}
            className="flex items-center gap-1 border border-slate-200 text-slate-600 hover:text-slate-950 font-semibold px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 transition"
          >
            <Download className="h-4 w-4" /> Export CSV Spreadsheet
          </button>
        )}
      </div>

      {/* Inputs filters bar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 sm:flex-initial">
          <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 pointer-events-none">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Search citizen Name or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg text-xs py-2 pl-8 pr-2 w-full sm:w-48 focus:outline-none"
          />
        </div>

        <select
          value={barangayFilter}
          onChange={(e) => setBarangayFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-600 rounded-lg py-2 px-1 focus:outline-none"
        >
          <option value="">All Barangay Sectors</option>
          {listBarangays.map((b, i) => (
            <option key={i} value={b}>{b}</option>
          ))}
        </select>

        <span className="text-[10px] text-slate-400 font-mono">Matched results: <strong>{filtered.length} individuals</strong></span>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-solid border-blue-600 border-r-transparent mr-2"></div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          No records matching selected criteria found in the masterlist database.
        </div>
      ) : (
        <div className="overflow-x-auto rounded border border-slate-50">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 h-10 text-[10px] uppercase font-semibold text-slate-500">
                <th className="py-2 pl-4">Full Name</th>
                <th className="py-2">Structure Hierarchy Role</th>
                <th className="py-2">Gender</th>
                <th className="py-2">Age</th>
                <th className="py-2">Complete residential address</th>
                <th className="py-2">Recorded by officer</th>
                <th className="py-2 pr-4 text-right">Date added</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition">
                  <td className="py-3 pl-4 font-bold text-slate-800 text-[12px]">{item.fullName}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 text-[9px] bg-sky-50 border border-sky-100 text-sky-800 font-bold rounded">
                      {item.role || 'Member'}
                    </span>
                  </td>
                  <td className="py-3 text-slate-500 font-mono">{item.gender}</td>
                  <td className="py-3 text-slate-700 font-semibold">{item.age} yrs</td>
                  <td className="py-3 text-slate-500">{item.address}</td>
                  <td className="py-3 text-slate-400 font-medium">{item.recordedBy}</td>
                  <td className="py-3 pr-4 text-right font-mono text-slate-400">{item.dateAdded}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
