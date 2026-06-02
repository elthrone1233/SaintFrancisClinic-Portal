import React, { useState, useEffect } from 'react';
import { User, SiteSettings } from './types';
import Sidebar from './components/Sidebar';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import GeoMap from './components/GeoMap';
import Households from './components/Households';
import Groups from './components/Groups';
import Payroll from './components/Payroll';
import Accounts from './components/Accounts';
import MasterList from './components/MasterList';
import HealthRecords from './components/HealthRecords';
import Settings from './components/Settings';
import Administrative from './components/Administrative';
import DisapprovedSubmitted from './components/DisapprovedSubmitted';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    websiteTitle: 'SAINT FRANCIS CLINIC',
    websiteLogo: '🏥',
    faviconTitle: 'Saint Francis Clinic Management System',
    faviconLogo: 'https://cdn-icons-png.flaticon.com/512/809/809957.png',
    seoTitle: 'Saint Francis Clinic - Pagadian City Portal',
    seoDescription: 'Enterprise Health and Household Management System.',
    seoKeywords: 'clinic, health, household, pagadian, philsys'
  });
  const [loading, setLoading] = useState(true);

  // Load session & custom settings on startup
  useEffect(() => {
    const storedUser = localStorage.getItem('sfc_user');
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (err) {
        localStorage.removeItem('sfc_user');
      }
    }
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        setSiteSettings(data);
        if (data.websiteTitle) {
          document.title = data.websiteTitle;
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('sfc_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('sfc_user');
  };

  const handleSettingsUpdate = (updatedSettings: SiteSettings) => {
    setSiteSettings(updatedSettings);
    if (updatedSettings.websiteTitle) {
      document.title = updatedSettings.websiteTitle;
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col justify-center items-center bg-slate-900 font-sans text-xs text-slate-400">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-solid border-blue-600 border-r-transparent mb-3"></div>
        <p className="font-semibold text-slate-200">Initializing Saint Francis Clinic Portal...</p>
      </div>
    );
  }

  // Auth Guard
  if (!currentUser) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  // Enforce Access Control boundaries on current tab
  const activeComponent = () => {
    switch (currentTab) {
      case 'dashboard':
        return <Dashboard userEmail={currentUser.email} />;
      case 'geomap':
        return <GeoMap userEmail={currentUser.email} />;
      case 'households':
        return <Households currentUser={currentUser} />;
      case 'disapproved-submitted':
        return <DisapprovedSubmitted currentUser={currentUser} />;
      case 'groups':
        return <Groups currentUser={currentUser} />;
      case 'masterlist':
        return <MasterList currentUser={currentUser} />;
      case 'health':
        return <HealthRecords currentUser={currentUser} />;
      case 'accounts':
        return <Accounts currentUser={currentUser} />;
      case 'payroll':
        return <Payroll currentUser={currentUser} />;
      case 'settings':
        return <Settings currentUser={currentUser} onSettingsUpdate={handleSettingsUpdate} />;
      // Administrative routes
      case 'barangays':
        return <Administrative tabType="barangays" currentUser={currentUser} />;
      case 'puroks':
        return <Administrative tabType="puroks" currentUser={currentUser} />;
      case 'approvals':
        return <Administrative tabType="approvals" currentUser={currentUser} />;
      case 'audit':
        return <Administrative tabType="audit" currentUser={currentUser} />;
      default:
        return <Dashboard userEmail={currentUser.email} />;
    }
  };

  return (
    <div className="flex h-screen w-screen bg-slate-50/50 overflow-hidden text-xs">
      {/* Structural Sidebar Drawer */}
      <Sidebar 
        currentUser={currentUser} 
        currentTab={currentTab} 
        onChangeTab={setCurrentTab} 
        onLogout={handleLogout}
        siteSettings={siteSettings}
      />

      {/* Main panel scroll container wrapper */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Header toolbar */}
        <header className="h-14 bg-white border-b border-slate-100 flex items-center justify-between px-6 shrink-0 z-10">
          <div className="flex items-center gap-1.5 font-sans font-extrabold text-xs text-slate-800 uppercase tracking-widest leading-none">
            {siteSettings.websiteLogo} {currentTab.replace('-', ' ')} Summary
          </div>
          <div className="bg-slate-100 text-slate-600 font-mono text-[10px] uppercase font-bold py-1 px-2.5 rounded border">
            STRICT SHIELD: {currentUser.position} Clearance Active
          </div>
        </header>

        {/* View container */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/40">
          {activeComponent()}
        </div>
      </main>
    </div>
  );
}
