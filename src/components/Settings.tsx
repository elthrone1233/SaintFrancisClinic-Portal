import React, { useEffect, useState } from 'react';
import { Settings as SettingsIcon, Save, HeartPulse, Globe, Sparkles, CheckCircle } from 'lucide-react';
import { SiteSettings, User } from '../types';

interface SettingsProps {
  currentUser: User;
  onSettingsUpdate: (settings: SiteSettings) => void;
}

export default function Settings({ currentUser, onSettingsUpdate }: SettingsProps) {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form states
  const [webTitle, setWebTitle] = useState('');
  const [webLogo, setWebLogo] = useState('');
  const [faviconTitle, setFaviconTitle] = useState('');
  const [faviconLogo, setFaviconLogo] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [seoKeywords, setSeoKeywords] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
        setWebTitle(data.websiteTitle || '');
        setWebLogo(data.websiteLogo || '🏥');
        setFaviconTitle(data.faviconTitle || '');
        setFaviconLogo(data.faviconLogo || '');
        setSeoTitle(data.seoTitle || '');
        setSeoDescription(data.seoDescription || '');
        setSeoKeywords(data.seoKeywords || '');
      }
    } catch(e) {}
    finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.position !== 'ADMIN') {
      alert('Access Denied. Only Clinical Administrative accounts can adjust general preferences!');
      return;
    }

    const updatedData: SiteSettings = {
      websiteTitle: webTitle,
      websiteLogo: webLogo,
      faviconTitle,
      faviconLogo,
      seoTitle,
      seoDescription,
      seoKeywords
    };

    try {
      const res = await fetch('/api/settings/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify(updatedData)
      });
      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        // Call callback to adjust parent states
        onSettingsUpdate(updatedData);
      }
    } catch(e) {
      console.error(e);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans text-xs">
      
      {/* 1. Parameters form panel */}
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
        <div className="border-b pb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-1.5 leading-none">
              <SettingsIcon className="h-5 w-5 text-blue-600 animate-spin" style={{ animationDuration: '6s' }} />
              Clinic Brand Parameters
            </h2>
            <p className="text-slate-400 text-[10px] mt-1">Configure workspace logos, custom headings, and search indexing credentials</p>
          </div>
          
          {saveSuccess && (
            <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-1 rounded-full flex items-center gap-1 text-[10px] animate-bounce">
              <CheckCircle className="h-3.5 w-3.5 text-emerald-500" /> Settled!
            </span>
          )}
        </div>

        {currentUser.position !== 'ADMIN' ? (
          <div className="bg-amber-50 p-4 border border-amber-200 rounded text-amber-900 text-xs text-center font-medium leading-normal">
            ⚠️ Restricted view. System configuration sliders can only be adjusted by full ADMIN operators.
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="space-y-4">
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Website Title header</label>
                <input
                  type="text"
                  value={webTitle}
                  onChange={(e) => setWebTitle(e.target.value)}
                  className="bg-slate-50 border p-2 w-full rounded focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Website Header Emoji Logo</label>
                <input
                  type="text"
                  value={webLogo}
                  onChange={(e) => setWebLogo(e.target.value)}
                  className="bg-slate-50 border p-2 w-full rounded text-center focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pb-3 border-b">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Favicon Window title</label>
                <input
                  type="text"
                  value={faviconTitle}
                  onChange={(e) => setFaviconTitle(e.target.value)}
                  className="bg-slate-50 border p-2 w-full rounded focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Favicon Graphic Logo Address</label>
                <input
                  type="text"
                  value={faviconLogo}
                  onChange={(e) => setFaviconLogo(e.target.value)}
                  className="bg-slate-50 border p-2 w-full rounded focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-3">
              <span className="font-bold text-blue-700 block uppercase tracking-wider text-[11px]">Search Engine Optimization (SEO) parameters</span>
              
              <div>
                <label className="block text-slate-600 font-semibold mb-1">SEO Title Tag</label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  className="bg-slate-50 border p-2 w-full rounded focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">SEO Meta Description</label>
                <textarea
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  className="bg-slate-50 border p-2 h-16 w-full rounded focus:outline-none leading-normal"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">SEO Search Keywords (Comma separate)</label>
                <input
                  type="text"
                  value={seoKeywords}
                  onChange={(e) => setSeoKeywords(e.target.value)}
                  className="bg-slate-50 border p-2 w-full rounded focus:outline-none"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center justify-center gap-1 py-2 rounded-lg shadow transition"
            >
              <Save className="h-4 w-4" /> Save active Site Parameters
            </button>

          </form>
        )}
      </div>

      {/* 2. Visual card preview panel */}
      <div className="bg-slate-50 p-5 rounded-xl border ring-1 ring-slate-100 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-slate-700 flex items-center gap-1 text-xs mb-4">
            <Globe className="h-4 w-4 text-sky-600 animate-spin" style={{ animationDuration: '5s' }} /> Live Visual Card Preview
          </h3>

          <div className="space-y-4">
            {/* Browser Preview tab mock */}
            <div className="bg-white border rounded-lg shadow-sm overflow-hidden text-[11px]">
              <div className="bg-slate-100 p-2 border-b flex items-center gap-2">
                <span className="inline-block h-3 w-3 rounded-full bg-red-400"></span>
                <span className="inline-block h-3 w-3 rounded-full bg-amber-400"></span>
                <span className="inline-block h-3 w-3 rounded-full bg-emerald-400"></span>
                
                <div className="bg-white rounded px-3 py-0.5 text-[10px] text-slate-500 font-mono w-48 truncate ml-3 border">
                  {faviconLogo || 'https://domain.com'}
                </div>
              </div>

              <div className="p-3.5 flex items-center gap-2 border-b bg-slate-50/50">
                <img 
                  src={faviconLogo || 'https://cdn-icons-png.flaticon.com/512/809/809957.png'} 
                  alt="Favicon preview" 
                  className="h-5 w-5 rounded object-cover" 
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://cdn-icons-png.flaticon.com/512/809/809957.png';
                  }}
                />
                <span className="font-bold text-slate-800 font-sans truncate">{faviconTitle || 'Saint Francis Clinic'}</span>
              </div>
            </div>

            {/* Google Search Result card mock */}
            <div className="bg-white border p-4 rounded-lg shadow-sm space-y-1 text-xs">
              <span className="text-[10px] text-slate-400 block font-mono">Google search citation: https://saintfrancisclinic.gov</span>
              <strong className="text-blue-700 text-sm font-sans hover:underline cursor-pointer block">
                {seoTitle || 'Saint Francis Clinic Management System'}
              </strong>
              <p className="text-slate-600 leading-normal text-[11px]">
                {seoDescription || 'Enterprise-grade clinic information and field operation mapping system dedicated to local Puroks.'}
              </p>
              <div className="flex gap-1.5 flex-wrap pt-2">
                {seoKeywords.split(',').map((kw, i) => (
                  <span key={i} className="bg-slate-100 text-[9px] text-slate-500 px-1.5 py-0.5 rounded font-mono font-medium">
                    {kw.trim()}
                  </span>
                ))}
              </div>
            </div>
            
            {/* Website logo header visualization mock */}
            <div className="bg-blue-900 text-white rounded-lg p-3.5 flex items-center justify-between border">
              <div className="flex items-center gap-2">
                <span className="text-base">{webLogo}</span>
                <span className="font-bold text-xs tracking-wide uppercase">{webTitle}</span>
              </div>
              <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded font-mono font-bold uppercase text-amber-300">ADMIN VIEW ONLY</span>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg text-blue-900 leading-normal mt-6 text-[11px] font-medium flex items-start gap-2">
          <Sparkles className="h-4.5 w-4.5 text-blue-600 flex-shrink-0 mt-0.5 animate-pulse" />
          <span> Adjusting credentials triggers document header updates inside Google metadata registries, rendering instant logo changes at the top navigation sidebar.</span>
        </div>

      </div>
      
    </div>
  );
}
