import React, { useEffect, useState } from 'react';
import { DollarSign, ClipboardCheck, ArrowUpRight, Download, Calendar, Archive, FileText, CheckCircle2 } from 'lucide-react';
import { User, PaidPayroll } from '../types';

interface PayrollProps {
  currentUser: User;
}

export default function Payroll({ currentUser }: PayrollProps) {
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [paidList, setPaidList] = useState<PaidPayroll[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSegment, setActiveSegment] = useState<'calc' | 'archive'>('calc');

  // Settle modal states
  const [selectedPay, setSelectedPay] = useState<any>(null);
  const [dateFrom, setDateFrom] = useState('2026-05-01');
  const [dateTo, setDateTo] = useState('2026-05-31');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    fetchPayrollData();
    fetchPaidArchive();
  }, []);

  const fetchPayrollData = async () => {
    try {
      const res = await fetch('/api/payroll', {
        headers: { 'x-user-email': currentUser.email }
      });
      if (res.ok) {
        const data = await res.json();
        setPayrolls(data);
      }
    } catch(e) {}
    finally {
      setLoading(false);
    }
  };

  const fetchPaidArchive = async () => {
    try {
      const res = await fetch('/api/payroll/paid');
      if (res.ok) {
        const data = await res.json();
        setPaidList(data);
      }
    } catch(e){}
  };

  const handleOpenSettle = (pay: any) => {
    setSelectedPay(pay);
    setDateFrom(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setDateTo(new Date().toISOString().split('T')[0]);
    setRemarks(`Operating payouts settled by ${currentUser.fullName}`);
  };

  const handleSettleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPay) return;

    try {
      const res = await fetch('/api/payroll/settle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({
          groupId: selectedPay.groupId,
          dateFrom,
          dateTo,
          remarks
        })
      });

      if (res.ok) {
        alert('Payroll ledger settled successfully!');
        setSelectedPay(null);
        fetchPayrollData();
        fetchPaidArchive();
      }
    } catch(e) {
      console.error(e);
    }
  };

  // CSV/Excel Export function trigger inside client
  const handleExportCSV = (list: PaidPayroll[]) => {
    if (list.length === 0) return;
    const header = 'ID,Group Name,Date Range,Population Count,Rate,Total Paid,Paid Date,Settled By,Remarks\n';
    const rows = list.map(item => 
      `"${item.id}","${item.groupName}","${item.dateRange}",${item.populationCount},${item.ratePerPerson},${item.totalAmountPaid},"${item.paidDate}","${item.settledBy}","${item.remarks || ''}"`
    ).join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `SFC_Settled_Payrolls_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4 font-sans text-xs">
      
      {/* Tab Switcher and Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-1.5 leading-none">
            <DollarSign className="h-5 w-5 text-blue-600 animate-pulse" />
            Field Operations Payroll ledger
          </h2>
          <p className="text-slate-400 text-[10px] mt-1">Calculate and disburse team payouts based on approved citizen records</p>
        </div>

        <div className="flex border border-slate-200 bg-slate-50 rounded-lg p-0.5 self-stretch sm:self-auto">
          <button
            onClick={() => setActiveSegment('calc')}
            className={`flex-1 sm:flex-none text-center px-4 py-1.5 rounded-md font-semibold font-sans transition ${
              activeSegment === 'calc' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <ClipboardCheck className="h-3.5 w-3.5 inline mr-1.5" /> calculation
          </button>
          <button
            onClick={() => setActiveSegment('archive')}
            className={`flex-1 sm:flex-none text-center px-4 py-1.5 rounded-md font-semibold font-sans transition ${
              activeSegment === 'archive' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Archive className="h-3.5 w-3.5 inline mr-1.5" /> Settled Archives
          </button>
        </div>
      </div>

      {activeSegment === 'calc' ? (
        loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-solid border-blue-600 border-r-transparent mr-2"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {payrolls.map((p, idx) => (
              <div key={idx} className="bg-white border rounded-xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm leading-none">{p.groupName}</h3>
                      <span className="text-[10px] text-slate-400 mt-1 block">Leader: {p.leaderName}</span>
                    </div>
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full font-bold font-mono text-[10px]">
                      ₱{p.ratePerPerson} per head
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center my-4 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold leading-none">Total Pop</span>
                      <strong className="text-slate-700 font-bold block mt-1.5 text-xs">{p.populationCount}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold leading-none">Target Rate</span>
                      <strong className="text-slate-700 text-xs font-mono block mt-1.5">₱{p.ratePerPerson}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-blue-500 block font-bold leading-none">Sub Total Payout</span>
                      <strong className="text-blue-700 font-bold font-mono hover:scale-105 block mt-1.5 text-xs">
                        ₱{p.totalPayout.toLocaleString()}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-50 pt-3 mt-3 flex justify-between items-center text-[10px]">
                  <span className="text-slate-400 font-mono text-[9px]">Strict Approved Formula Applied</span>
                  <button
                    onClick={() => handleOpenSettle(p)}
                    className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-2.5 py-1.5 rounded transition shadow-sm"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Settle & Pay
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* ARCHIVE SECTION LIST */
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm">Settled Receipts Database</h3>
            {paidList.length > 0 && (
              <button
                onClick={() => handleExportCSV(paidList)}
                className="flex items-center gap-1 border border-slate-200 text-slate-600 hover:text-slate-950 font-semibold px-3 py-1.5 rounded bg-slate-50 hover:bg-slate-100 transition"
              >
                <Download className="h-3.5 w-3.5 text-slate-500" /> Export CSV Ledger
              </button>
            )}
          </div>

          {paidList.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              No payroll accounts settled yet.
            </div>
          ) : (
            <div className="overflow-x-auto rounded border border-slate-50">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 h-10 uppercase text-[10px] font-semibold text-slate-500">
                    <th className="py-2 pl-4">Payout ID</th>
                    <th className="py-2">Team Group</th>
                    <th className="py-2">Invoice Range</th>
                    <th className="py-2">Pop count</th>
                    <th className="py-2">Individual Rate</th>
                    <th className="py-2">Total amount Paid</th>
                    <th className="py-2">Settlement Date</th>
                    <th className="py-2 pr-4 text-right">Approving officer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {paidList.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition">
                      <td className="py-3 pl-4 font-mono font-medium text-slate-400">{item.id}</td>
                      <td className="py-3 font-semibold text-slate-800">{item.groupName}</td>
                      <td className="py-3 font-medium text-slate-500">{item.dateRange}</td>
                      <td className="py-3 font-mono">{item.populationCount} heads</td>
                      <td className="py-3 font-mono">₱{item.ratePerPerson}</td>
                      <td className="py-3 font-bold text-emerald-600 font-mono">₱{item.totalAmountPaid.toLocaleString()}</td>
                      <td className="py-3 text-slate-400 font-mono">{item.paidDate}</td>
                      <td className="py-3 pr-4 text-right font-medium text-slate-600">{item.settledBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* CONFIRM PAYROLL SETTLEMENT SCREEN DIALOG */}
      {selectedPay && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[110] p-4 text-xs font-sans">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative border">
            <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-1.5">
              <DollarSign className="h-5 w-5 text-emerald-600" />
              Settle Field Squad Payroll
            </h2>
            <p className="text-slate-400 text-[10px] mb-4">Complete operating details to stamp the payment voucher persistently.</p>
            <button 
              onClick={() => setSelectedPay(null)}
              className="absolute top-6 right-6 text-slate-300 hover:text-slate-500 font-bold"
            >
              ✕
            </button>

            <form onSubmit={handleSettleSubmit} className="space-y-4">
              <div className="bg-slate-50 p-3 rounded-lg space-y-1.5 text-slate-700 border">
                <p>Team: <strong className="text-slate-900">{selectedPay.groupName}</strong></p>
                <p>Registered Approved Count: <strong className="text-slate-900">{selectedPay.populationCount}</strong></p>
                <p>Subtotal Cost: <strong className="text-emerald-700 text-sm">₱{selectedPay.totalPayout.toLocaleString()} PHP</strong></p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Invoice Start Date</label>
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="bg-slate-50 border p-2 w-full rounded focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Invoice Close Date</label>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="bg-slate-50 border p-2 w-full rounded focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Settlement remarks</label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="bg-slate-50 border p-2 h-14 w-full rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setSelectedPay(null)}
                  className="flex-1 py-2 border rounded font-semibold text-slate-500 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded shadow-sm"
                >
                  Confirm Paid Stamp
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
