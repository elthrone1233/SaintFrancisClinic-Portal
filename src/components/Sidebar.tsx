import React, { useEffect, useState } from 'react';
import { 
  Home, MapPin, Users, Settings, LogOut, Bell, User, Map, Mail, 
  ChevronRight, Sparkles, HeartPulse, ShieldAlert, KeyRound, ClipboardCheck, DollarSign, Clock
} from 'lucide-react';
import { User as UserType, SiteSettings } from '../types';

interface SidebarProps {
  currentUser: UserType;
  currentTab: string;
  onChangeTab: (tab: string) => void;
  onLogout: () => void;
  siteSettings: SiteSettings;
}

export default function Sidebar({ currentUser, currentTab, onChangeTab, onLogout, siteSettings }: SidebarProps) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [mongoConnected, setMongoConnected] = useState(false);

  // Profile fields editing
  const [editName, setEditName] = useState(currentUser.fullName);
  const [editAddress, setEditAddress] = useState(currentUser.address);
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [passErr, setPassErr] = useState('');

  useEffect(() => {
    fetchNotifications();
    
    // Auto refetch every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchDbStatus = async () => {
      try {
        const res = await fetch('/api/db-status');
        if (res.ok) {
          const data = await res.json();
          setMongoConnected(data.connected);
        }
      } catch (err) {}
    };
    fetchDbStatus();
    const dbInterval = setInterval(fetchDbStatus, 30000);
    return () => clearInterval(dbInterval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch(e) {}
  };

  const markNotifRead = async (id: string) => {
    try {
      const res = await fetch('/api/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        fetchNotifications();
      }
    } catch(e) {}
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg('');
    setPassErr('');

    try {
      const res = await fetch('/api/auth/update-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({
          fullName: editName,
          address: editAddress
        })
      });
      if (res.ok) {
        setPassMsg('Profile data updated successfully!');
        // Update localStorage
        const stored = localStorage.getItem('sfc_user');
        if (stored) {
          const userObj = JSON.parse(stored);
          userObj.fullName = editName;
          userObj.address = editAddress;
          localStorage.setItem('sfc_user', JSON.stringify(userObj));
        }
      }
    } catch(e) {}
  };

  const handlePassChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassErr('');
    setPassMsg('');

    if (!oldPass || !newPass) {
      setPassErr('Please fill in password fields');
      return;
    }

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({ oldPassword: oldPass, newPassword: newPass })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setPassMsg('Security password updated successfully!');
      setOldPass('');
      setNewPass('');
    } catch(err: any) {
      setPassErr(err.message || 'Error updating password.');
    }
  };

  const activeNotifs = notifications.filter(n => !n.read);

  // Role Access Control boundaries mapping
  // Admin -> all. IT -> all except settings, paid payroll. HR -> all except settings, paid payroll, approvals? 
  // Leader / Co-Leader -> Dashboard, GeoMap, Barangays, Puroks, Households.
  const checkAccess = (tab: string) => {
    const role = currentUser.position;
    
    if (tab === 'disapproved-submitted') {
      return ['LEADER', 'CO-LEADER'].includes(role);
    }

    if (role === 'ADMIN') return true;
    
    const generalMap = ['dashboard', 'geomap', 'barangays', 'puroks', 'households'];
    if (generalMap.includes(tab)) return true;

    if (['HR', 'IT'].includes(role)) {
      if (tab === 'settings') return false; // Settings is Admin Only
      return true;
    }

    return false;
  };

  const menuItems = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: Home },
    { id: 'geomap', label: 'Geographic Map Page', icon: Map },
    { id: 'barangays', label: 'Barangays', icon: MapPin },
    { id: 'puroks', label: 'Puroks', icon: MapPin },
    { id: 'households', label: 'Households', icon: ClipboardCheck },
    { id: 'disapproved-submitted', label: 'Disapproved Submissions', icon: ShieldAlert },
    { id: 'approvals', label: 'Household Approval', icon: ShieldAlert },
    { id: 'groups', label: 'Group Management', icon: Users },
    { id: 'masterlist', label: 'Citizen Masterlist', icon: ClipboardCheck },
    { id: 'health', label: 'Health Records', icon: HeartPulse },
    { id: 'accounts', label: 'Account Management', icon: User },
    { id: 'payroll', label: 'Payroll', icon: DollarSign },
    { id: 'audit', label: 'Audit Trail Logs', icon: Clock },
    { id: 'settings', label: 'System Settings', icon: Settings }
  ].filter(item => checkAccess(item.id));

  return (
    <div className="w-64 bg-slate-900 text-slate-300 h-screen flex flex-col justify-between font-sans text-xs border-r border-slate-800 z-50">
      
      {/* Branding and Alerts Header */}
      <div>
        <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl animate-bounce">{siteSettings.websiteLogo || '🏥'}</span>
            <span className="font-extrabold text-white tracking-widest text-xs uppercase">{siteSettings.websiteTitle || 'SAINT FRANCIS CLINIC'}</span>
          </div>

          {/* Alarm Notifications component */}
          <div className="relative">
            <button
               onClick={() => setShowNotifDropdown(!showNotifDropdown)}
               className="relative p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-705 cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {activeNotifs.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 h-4.5 w-4.5 bg-red-600 text-white font-bold rounded-full text-[9px] flex items-center justify-center animate-pulse">
                  {activeNotifs.length}
                </span>
              )}
            </button>

            {/* Float notification alerts dropdown box */}
            {showNotifDropdown && (
              <div className="absolute top-8 -right-5 bg-white text-slate-800 rounded-xl overflow-hidden shadow-2xl border border-slate-100 w-64 z-[90] animate-fade-in text-[11px]">
                <div className="p-3 border-b bg-slate-50 flex justify-between items-center bg-gradient-to-r from-blue-900 to-slate-900 text-white">
                  <strong className="font-bold">System Alerts</strong>
                  <button 
                    onClick={() => markNotifRead('all')}
                    className="text-[10px] text-blue-200 hover:text-white underline font-semibold"
                  >
                    Mark read
                  </button>
                </div>
                <div className="max-h-48 overflow-y-auto divide-y divide-slate-50">
                  {notifications.length === 0 ? (
                    <p className="text-center text-slate-400 py-6">No recent alarms on file.</p>
                  ) : (
                    notifications.map((n, i) => (
                      <div 
                        key={i} 
                        onClick={() => markNotifRead(n.id)}
                        className={`p-3 hover:bg-slate-50 cursor-pointer transition flex flex-col gap-0.5 leading-tight ${
                          !n.read ? 'bg-blue-50/50 font-medium' : ''
                        }`}
                      >
                        <span className="font-bold text-slate-800">{n.title}</span>
                        <span className="text-slate-500 font-normal">{n.message}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar menu items navigation rail */}
        <nav className="p-4 space-y-1 overflow-y-auto max-h-[70vh]">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { onChangeTab(item.id); setShowNotifDropdown(false); }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition font-semibold ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow shadow-blue-500/20' 
                    : 'hover:bg-slate-800/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight className="h-3 w-3 text-white" />}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Logged user profile cards triggers */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-900/50">
        {/* MongoDB cloud connection indicator */}
        <div className="mb-3 px-2.5 py-1.5 bg-slate-950/40 rounded-lg flex items-center justify-between text-[10px] text-slate-400 font-medium">
          <span className="flex items-center gap-1.5 font-mono">
            🗄️ SFCData Mongo
          </span>
          {mongoConnected ? (
            <span className="flex items-center gap-1 text-emerald-500 font-extrabold font-mono text-[9px] uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              Live Sync
            </span>
          ) : (
            <span className="flex items-center gap-1 text-amber-500 font-extrabold font-mono text-[9px] uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500 inline-block animate-pulse"></span>
              Local Cache
            </span>
          )}
        </div>

        <div 
          onClick={() => setShowProfile(true)}
          className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800/80 cursor-pointer transition"
        >
          <div className="h-8 w-8 rounded-full bg-blue-600 text-white font-extrabold flex items-center justify-center border border-slate-700">
            {currentUser.fullName.charAt(0).toUpperCase()}
          </div>
          <div className="truncate flex-1">
            <h4 className="font-bold text-white text-xs truncate leading-none mb-1">{currentUser.fullName}</h4>
            <span className="text-[10px] text-amber-500 font-bold tracking-wider font-mono">{currentUser.position} Badge</span>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="w-full mt-3 flex items-center justify-center gap-1.5 p-2 rounded-lg border border-slate-800 text-slate-400 hover:text-white bg-slate-800/20 hover:bg-red-900/30 hover:border-red-800/50 transition duration-150 font-bold"
        >
          <LogOut className="h-3.5 w-3.5" /> Close session
        </button>
      </div>

      {/* USER PROFILE & SETTINGS MODAL */}
      {showProfile && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[120] p-4 text-xs font-sans text-slate-800">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl relative border">
            <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-1.5 border-b pb-2">
              <User className="h-5 w-5 text-blue-600" />
              Field Officer profile settings
            </h2>
            <button 
              onClick={() => setShowProfile(false)}
              className="absolute top-6 right-6 text-slate-300 hover:text-slate-500 font-bold"
            >
              ✕
            </button>

            {/* Error notifications and outputs */}
            {passMsg && <div className="mb-3 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-700 p-2.5 rounded font-medium">{passMsg}</div>}
            {passErr && <div className="mb-3 bg-red-50 border-l-4 border-red-500 text-red-700 p-2.5 rounded font-medium">{passErr}</div>}

            <div className="space-y-4">
              
              {/* Box 1: Update name/address */}
              <form onSubmit={handleProfileSubmit} className="space-y-3.5 pb-4 border-b">
                <div>
                  <label className="block text-slate-500 font-semibold mb-1">Operating Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="bg-slate-50 border p-2 w-full rounded focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold mb-1">Home address Barangay</label>
                  <select
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className="bg-slate-50 border p-2 w-full rounded focus:outline-none"
                  >
                    <option value="San Francisco">San Francisco</option>
                    <option value="Santa Lucia">Santa Lucia</option>
                    <option value="Tuburan">Tuburan</option>
                    <option value="Lumbia">Lumbia</option>
                    <option value="Balangasan">Balangasan</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="bg-slate-900 text-white hover:bg-slate-950 font-semibold flex items-center justify-center p-1.5 rounded transition w-full"
                >
                  Adjust Profile Name
                </button>
              </form>

              {/* Box 2: Password adjustments */}
              <form onSubmit={handlePassChange} className="space-y-3.5">
                <span className="font-bold text-red-700 block uppercase tracking-wider text-[10px]">Alter Password Credentials</span>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">Old Password</label>
                    <input
                      type="password"
                      placeholder="••••"
                      value={oldPass}
                      onChange={(e) => setOldPass(e.target.value)}
                      className="bg-slate-50 border p-2 w-full rounded focus:outline-none placeholder-slate-400 font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">New Password</label>
                    <input
                      type="password"
                      placeholder="•••••"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      className="bg-slate-50 border p-2 w-full rounded focus:outline-none placeholder-slate-400 font-mono"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="bg-red-600 hover:bg-red-700 text-white font-semibold flex items-center justify-center p-1.5 rounded transition w-full"
                >
                  Confirm password Update
                </button>
              </form>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
