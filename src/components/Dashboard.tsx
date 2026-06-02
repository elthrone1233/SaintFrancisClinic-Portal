import React, { useEffect, useState } from 'react';
import { Home, Users, MapPin, ClipboardCheck, Heart, Sparkles, Calendar, TrendingUp, ChevronRight } from 'lucide-react';

interface DashboardProps {
  userEmail: string;
}

export default function Dashboard({ userEmail }: DashboardProps) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/dashboard/stats', {
        headers: {
          'x-user-email': userEmail
        }
      });
      const data = await res.json();
      setStats(data);
    } catch (e) {
      console.error("Failed fetching dashboard status metrics", e);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-200 rounded-xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 bg-slate-200 rounded-xl"></div>
          <div className="h-64 bg-slate-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  // Pure SVG Line Graph details for Last 7 days movement
  const maxMove = Math.max(...stats.dailyMovement.map((m: any) => m.count), 1);
  const points = stats.dailyMovement.map((m: any, idx: number) => {
    const x = 50 + idx * 75;
    const y = 140 - (m.count / maxMove) * 100;
    return { x, y, ...m };
  });

  const linePath = points.map((p: any, i: number) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  // Pure SVG Bar Graph for Barangay households
  const maxBrgVal = Math.max(...stats.activityByBarangay.map((b: any) => b.households), 1);

  return (
    <div className="space-y-6 font-sans">
      {/* Top Welcome Title Grid */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-6 rounded-2xl shadow-xl shadow-blue-900/10">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            Clinical General Command Board <Sparkles className="h-6 w-6 text-amber-300 animate-spin" style={{ animationDuration: '4s' }} />
          </h1>
          <p className="text-blue-100 text-sm mt-1">
            Real-time data aggregation, geotagging indexing, and healthcare operation monitoring
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm shadow border border-white/10 px-3 py-1.5 rounded-lg text-xs self-start md:self-auto font-mono">
          <Calendar className="h-4 w-4 text-blue-200" />
          <span>UTC: {new Date().toISOString().split('T')[0]}</span>
        </div>
      </div>

      {/* CORE STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Card 1 */}
        <div id="stat-puroks" className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm transition hover:shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Puroks Listed</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <MapPin className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-800">{stats.puroksCount}</span>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
              <span className="text-emerald-500 font-bold font-mono">✦ Active</span>
              <span>Barangay Subdivisions</span>
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div id="stat-households" className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm transition hover:shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Households</span>
            <div className="p-2 bg-sky-50 text-sky-600 rounded-lg">
              <Home className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-800">{stats.totalHouseholds}</span>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
              <span className="text-green-600 font-bold font-mono">+{stats.dailyHouseholds}</span>
              <span>uploaded today</span>
            </div>
          </div>
        </div>

        {/* Card 3 */}
        <div id="stat-members" className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm transition hover:shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Members</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-800">{stats.totalMembers}</span>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
              <span className="text-green-600 font-bold font-mono">+{stats.dailyMembers}</span>
              <span>enrolled today</span>
            </div>
          </div>
        </div>

        {/* Card 4 */}
        <div id="stat-geotagged" className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm transition hover:shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Geotagged</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <MapPin className="h-5 w-5 fill-emerald-100" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-800">{stats.geotaggedHouseholds}</span>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
              <span className="text-green-600 font-bold font-mono">+{stats.dailyGeotagged}</span>
              <span>with coordinates</span>
            </div>
          </div>
        </div>

        {/* Card 5 */}
        <div id="stat-pmrf" className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm transition hover:shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">PMRF Status</span>
            <div className="p-2 bg-teal-50 text-teal-600 rounded-lg">
              <ClipboardCheck className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-800">{stats.pmrfWilling}</span>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
              <span className="text-green-600 font-bold font-mono">+{stats.dailyPmrf}</span>
              <span>marked "Willing"</span>
            </div>
          </div>
        </div>

        {/* Card 6 */}
        <div id="stat-yakap" className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm transition hover:shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Yakap Willing</span>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
              <Heart className="h-5 w-5 fill-rose-100" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-800">{stats.yakapWilling}</span>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
              <span className="text-green-600 font-bold font-mono">+{stats.dailyYakap}</span>
              <span>marked "Willing"</span>
            </div>
          </div>
        </div>
      </div>

      {/* GRAPH CHANNELS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LINE GRAPH: Daily Movement last 7 days */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                Daily Field Movement (Last 7 Days)
              </h3>
              <p className="text-xs text-slate-400">Trend scale of new households added daily to the database</p>
            </div>
          </div>
          
          <div className="flex justify-center items-center h-48 w-full border-b border-l border-slate-100 relative mt-2">
            <svg viewBox="0 0 540 160" className="w-full h-full">
              {/* Gridlines */}
              <line x1="50" y1="40" x2="500" y2="40" stroke="#f1f5f9" strokeDasharray="3" />
              <line x1="50" y1="90" x2="500" y2="90" stroke="#f1f5f9" strokeDasharray="3" />
              <line x1="50" y1="140" x2="500" y2="140" stroke="#e2e8f0" />

              {/* Area filled */}
              <path
                d={`${linePath} L ${points[points.length - 1].x} 140 L ${points[0].x} 140 Z`}
                fill="url(#blue-gradient-fill)"
                opacity="0.15"
              />

              {/* Curve Line */}
              <path
                d={linePath}
                fill="none"
                stroke="#2563eb"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Gradients definition */}
              <defs>
                <linearGradient id="blue-gradient-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Dot Points */}
              {points.map((p: any, idx: number) => (
                <g key={idx} className="group cursor-pointer">
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="5"
                    className="fill-blue-600 stroke-white stroke-[2.5px] shadow-sm hover:scale-150 transition-transform duration-100"
                  />
                  <text
                    x={p.x}
                    y={p.y - 12}
                    textAnchor="middle"
                    className="text-[10px] font-bold fill-blue-700 bg-white"
                  >
                    {p.count}
                  </text>
                  <text
                    x={p.x}
                    y="155"
                    textAnchor="middle"
                    className="text-[10px] fill-slate-400 font-mono"
                  >
                    {p.name}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* BAR CHART: Activity by Barangay */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <Users className="h-4 w-4 text-sky-600" />
                Households registered per Barangay
              </h3>
              <p className="text-xs text-slate-400">Total metrics allocated by the local operational boundaries</p>
            </div>
          </div>

          <div className="space-y-4">
            {stats.activityByBarangay.map((b: any, idx: number) => {
              const percentage = (b.households / maxBrgVal) * 100;
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-700">{b.name}</span>
                    <span className="text-slate-900 font-mono">{b.households} ({Math.round(percentage)}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden flex">
                    <div
                      style={{ width: `${percentage}%` }}
                      className="bg-sky-500 h-full rounded-full transition-all duration-1000 ease-out flex items-center justify-end pr-1.5"
                    >
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* RECENT ADDITIONS BY ACCOUNT */}
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
        <h3 className="font-semibold text-slate-800 mb-3 flex items-center justify-between">
          <span>Recently Added Households Overview</span>
          <span className="text-xs font-mono font-normal text-slate-400 bg-slate-50 px-2 py-0.5 rounded">Latest 5 uploads</span>
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-semibold h-10 uppercase tracking-wider">
                <th className="py-2">Household Head</th>
                <th className="py-2">Barangay Location</th>
                <th className="py-2">Assigned Field Encoder</th>
                <th className="py-2">Timestamp Added</th>
                <th className="py-2 text-right">Preview</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {stats.recentAdded.map((h: any, idx: number) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition">
                  <td className="py-3 font-semibold text-slate-800">{h.householdHead}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 bg-slate-100 rounded-full text-[10px] text-slate-600 font-mono font-medium">
                      {h.barangay}
                    </span>
                  </td>
                  <td className="py-3 text-slate-500 font-medium">{h.addedBy}</td>
                  <td className="py-3 text-slate-400 font-mono">{h.dateAdded}</td>
                  <td className="py-3 text-right">
                    <button className="text-blue-600 hover:text-blue-800 flex items-center gap-0.5 ml-auto font-semibold">
                      Details <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
