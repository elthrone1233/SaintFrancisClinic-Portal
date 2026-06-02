import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Search, Filter, Layers, Navigation, Home, Landmark } from 'lucide-react';
import { Household, Barangay, Purok } from '../types';

interface GeoMapProps {
  userEmail: string;
}

declare let L: any; // Leaflet global

// Predefined center coordinates for realistic Pagadian City coordinates projection
const BARANGAY_COORDS: { [key: string]: [number, number] } = {
  'San Francisco': [7.8284, 123.4332],
  'Santa Lucia': [7.8320, 123.4410],
  'Tuburan': [7.8150, 123.4280],
  'Lumbia': [7.8420, 123.4250],
  'Balangasan': [7.8240, 123.4450]
};

const PUROK_COORDS: { [key: string]: [number, number] } = {
  'Purok Avocado': [7.8290, 123.4310],
  'Purok Durian': [7.8275, 123.4350],
  'Purok Santol': [7.8300, 123.4340],
  'Purok Sampaguita': [7.8330, 123.4420],
  'Purok Rosal': [7.8310, 123.4390],
  'Purok Bougainvillea': [7.8160, 123.4290],
  'Purok Mahogany': [7.8440, 123.4240],
  'Purok Narra': [7.8400, 123.4260]
};

export default function GeoMap({ userEmail }: GeoMapProps) {
  const [households, setHouseholds] = useState<Household[]>([]);
  const [barangays, setBarangays] = useState<Barangay[]>([]);
  const [puroks, setPuroks] = useState<Purok[]>([]);
  
  const [barangayFilter, setBarangayFilter] = useState('');
  const [purokFilter, setPurokFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeLayer, setActiveLayer] = useState<'all' | 'households' | 'barangays' | 'puroks'>('all');
  
  const [loading, setLoading] = useState(true);
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const mapRef = useRef<any>(null);
  const markersGroupRef = useRef<any>(null);

  // Pagadian City center coordinates
  const PAGADIAN_LAT = 7.8284;
  const PAGADIAN_LNG = 123.4332;

  // Dynamically load Leaflet CDN assets
  useEffect(() => {
    let cssLink = document.getElementById('leaflet-css-link');
    if (!cssLink) {
      cssLink = document.createElement('link');
      cssLink.id = 'leaflet-css-link';
      cssLink.setAttribute('rel', 'stylesheet');
      cssLink.setAttribute('href', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css');
      document.head.appendChild(cssLink);
    }

    let scriptTag = document.getElementById('leaflet-js-script');
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'leaflet-js-script';
      scriptTag.setAttribute('src', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js');
      scriptTag.onload = () => {
        setLeafletLoaded(true);
      };
      document.body.appendChild(scriptTag);
    } else {
      if ((window as any).L) {
        setLeafletLoaded(true);
      } else {
        scriptTag.addEventListener('load', () => setLeafletLoaded(true));
      }
    }

    // Fetch all required data in parallel
    fetchAllMapData();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  const fetchAllMapData = async () => {
    setLoading(true);
    try {
      const [hRes, bRes, pRes] = await Promise.all([
        fetch('/api/households', { headers: { 'x-user-email': userEmail } }),
        fetch('/api/barangays'),
        fetch('/api/puroks')
      ]);

      if (hRes.ok) {
        const hData = await hRes.json();
        // Keep approved ones for display on the map
        setHouseholds(hData.filter((h: any) => !h.deletedAt));
      }
      if (bRes.ok) {
        const bData = await bRes.json();
        setBarangays(bData.barangays || []);
      }
      if (pRes.ok) {
        const pData = await pRes.json();
        setPuroks(pData || []);
      }
    } catch (e) {
      console.error('Error fetching map data:', e);
    } finally {
      setLoading(false);
    }
  };

  // Centroid calculations for safety backup
  const getBarangayCoords = (name: string): [number, number] => {
    if (BARANGAY_COORDS[name]) return BARANGAY_COORDS[name];
    const geotagged = households.filter(h => h.barangay === name && h.latitude && h.longitude);
    if (geotagged.length > 0) {
      const avgLat = geotagged.reduce((sum, h) => sum + h.latitude, 0) / geotagged.length;
      const avgLng = geotagged.reduce((sum, h) => sum + h.longitude, 0) / geotagged.length;
      return [avgLat, avgLng];
    }
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return [PAGADIAN_LAT + ((hash % 10) - 5) * 0.005, PAGADIAN_LNG + ((hash % 7) - 3) * 0.005];
  };

  const getPurokCoords = (name: string, bName: string): [number, number] => {
    if (PUROK_COORDS[name]) return PUROK_COORDS[name];
    const geotagged = households.filter(h => h.purok === name && h.latitude && h.longitude);
    if (geotagged.length > 0) {
      const avgLat = geotagged.reduce((sum, h) => sum + h.latitude, 0) / geotagged.length;
      const avgLng = geotagged.reduce((sum, h) => sum + h.longitude, 0) / geotagged.length;
      return [avgLat, avgLng];
    }
    const bCoords = BARANGAY_COORDS[bName] || [PAGADIAN_LAT, PAGADIAN_LNG];
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return [bCoords[0] + ((hash % 8) - 4) * 0.003, bCoords[1] + ((hash % 6) - 3) * 0.002];
  };

  // Plot and update active map markers
  useEffect(() => {
    if (!leafletLoaded || !window.hasOwnProperty('L') || !document.getElementById('leaflet-map-div')) return;

    if (!mapRef.current) {
      mapRef.current = L.map('leaflet-map-div', {
        center: [PAGADIAN_LAT, PAGADIAN_LNG],
        zoom: 13,
        zoomControl: true
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapRef.current);

      markersGroupRef.current = L.layerGroup().addTo(mapRef.current);
    }

    plotMarkers();

    // Invalidate size immediately and with small timeouts to secure the container dimension scanning
    if (mapRef.current) {
      mapRef.current.invalidateSize();
      const timer = setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.invalidateSize();
        }
      }, 200);
      return () => clearTimeout(timer);
    }

  }, [leafletLoaded, households, barangays, puroks, barangayFilter, purokFilter, searchTerm, activeLayer, loading]);

  const plotMarkers = () => {
    if (!markersGroupRef.current || !mapRef.current) return;

    // Clear previous elements
    markersGroupRef.current.clearLayers();

    const allPositions: [number, number][] = [];

    // 1. HOUSEHOLDS LAYER PLOTTING
    if (activeLayer === 'all' || activeLayer === 'households') {
      const filteredHH = households.filter(h => {
        if (!h.latitude || !h.longitude) return false;
        const matchBarangay = !barangayFilter || h.barangay === barangayFilter;
        const matchPurok = !purokFilter || h.purok === purokFilter;
        const matchSearch = !searchTerm || h.householdHead.toLowerCase().includes(searchTerm.toLowerCase());
        return matchBarangay && matchPurok && matchSearch;
      });

      const blueIcon = L.icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      });

      filteredHH.forEach(h => {
        const popupHtml = `
          <div style="font-family: Arial, sans-serif; font-size: 11px; padding: 2px;">
            <p style="margin:0; font-size:10px; text-transform:uppercase; font-weight:700; color:#475569;">${h.householdNumber}</p>
            <h4 style="margin: 0 0 6px 0; color: #1e3a8a; font-size:13px; font-weight:bold;">${h.householdHead}</h4>
            <p style="margin: 2px 0;"><strong>Barangay:</strong> ${h.barangay}</p>
            <p style="margin: 2px 0;"><strong>Purok:</strong> ${h.purok || 'N/A'}</p>
            <p style="margin: 2px 0;"><strong>Coordinates:</strong> ${h.latitude.toFixed(5)}, ${h.longitude.toFixed(5)}</p>
            <p style="margin: 2px 0;"><strong>Contact:</strong> ${h.contactNumber || 'N/A'}</p>
            <p style="margin: 2px 0;"><strong>PhilHealth PIN:</strong> <span style="font-family:monospace; font-weight:bold;">${h.pmrfDetails?.philhealthId || 'N/A'}</span></p>
            <p style="margin: 2px 0;"><strong>PMRF Status:</strong> <span style="color: ${h.pmrfStatus === 'Willing' ? '#10b981' : '#ef4444'}; font-weight:700;">${h.pmrfStatus}</span></p>
            <p style="margin: 2px 0;"><strong>Verification:</strong> <span style="font-weight:700; color:${h.approvalStatus === 'Approved' ? '#10b981' : '#f59e0b'}">${h.approvalStatus}</span></p>
            <div style="border-top:1px solid #e1e8f0; margin-top:6px; padding-top:4px; font-size:9x; color:#64748b;">
              Logged by: ${h.createdBy}
            </div>
          </div>
        `;

        L.marker([h.latitude, h.longitude], { icon: blueIcon })
          .bindPopup(popupHtml)
          .addTo(markersGroupRef.current);

        allPositions.push([h.latitude, h.longitude]);
      });
    }

    // 2. BARANGAYS LAYER PLOTTING
    if (activeLayer === 'all' || activeLayer === 'barangays') {
      const filteredB = barangays.filter(b => {
        return !barangayFilter || b.name === barangayFilter;
      });

      filteredB.forEach(b => {
        const coords = getBarangayCoords(b.name);
        
        // Dynamic HTML icon representing central Barangay office
        const barangayIcon = L.divIcon({
          html: `<div style="background-color: #fca5a5; border: 2.5px solid #b91c1c; border-radius: 50%; padding: 4px; width:34px; height:34px; display:flex; align-items:center; justify-content:center; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.15); font-size:16px;" title="${b.name}">🏛️</div>`,
          className: 'custom-brg-divicon',
          iconSize: [34, 34],
          iconAnchor: [17, 17],
          popupAnchor: [0, -17]
        });

        const popupHtml = `
          <div style="font-family: Arial, sans-serif; font-size: 11px; padding: 2px; width: 180px;">
            <p style="margin:0; font-size:9px; text-transform:uppercase; font-weight:700; text-color:#dc2626;">HEALTH JURISDICTION</p>
            <h4 style="margin: 0 0 6px 0; color: #b91c1c; font-size:13px; font-weight:bold;">🏛️ Brgy. ${b.name}</h4>
            <p style="margin: 2px 0;"><strong>Central Coordinates:</strong> ${coords[0].toFixed(5)}, ${coords[1].toFixed(5)}</p>
            <p style="margin: 2px 0;"><strong>Operational Puroks:</strong> ${b.puroksCount}</p>
            <p style="margin: 2px 0;"><strong>Yakap Willing:</strong> ${b.yakapWillingCount} families</p>
            
            <div style="margin-top: 6px; padding-top: 4px; border-top: 1px solid #e1e8f0;">
              <div style="display:flex; justify-content:space-between; margin-bottom:2px; font-[10px];">
                <span><strong>PMRF Completion Rate:</strong></span>
                <span>${b.pmrfProgressBar}%</span>
              </div>
              <div style="background-color:#e2e8f0; height:6px; border-radius:3px; overflow:hidden;">
                <div style="background-color: #10b981; width: ${b.pmrfProgressBar}%; height:100%;"></div>
              </div>
            </div>
            
            <div style="margin-top: 6px;">
              <div style="display:flex; justify-content:space-between; margin-bottom:2px; font-[10px];">
                <span><strong>Aesthetic Coverage Rate:</strong></span>
                <span>${b.householdProgressBar}%</span>
              </div>
              <div style="background-color:#e2e8f0; height:6px; border-radius:3px; overflow:hidden;">
                <div style="background-color: #3b82f6; width: ${b.householdProgressBar}%; height:100%;"></div>
              </div>
            </div>
          </div>
        `;

        L.marker(coords, { icon: barangayIcon })
          .bindPopup(popupHtml)
          .addTo(markersGroupRef.current);

        allPositions.push(coords);
      });
    }

    // 3. PUROKS LAYER PLOTTING
    if (activeLayer === 'all' || activeLayer === 'puroks') {
      const filteredP = puroks.filter(p => {
        const matchBarangay = !barangayFilter || p.barangay === barangayFilter;
        const matchPurok = !purokFilter || p.name === purokFilter;
        return matchBarangay && matchPurok;
      });

      filteredP.forEach(p => {
        const coords = getPurokCoords(p.name, p.barangay);

        const purokIcon = L.divIcon({
          html: `<div style="background-color: #6ee7b7; border: 2.5px solid #047857; border-radius: 50%; padding: 4px; width:30px; height:30px; display:flex; align-items:center; justify-content:center; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.15); font-size:14px;" title="${p.name}">🏡</div>`,
          className: 'custom-prk-divicon',
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          popupAnchor: [0, -15]
        });

        const popupHtml = `
          <div style="font-family: Arial, sans-serif; font-size: 11px; padding: 2px; width: 170px;">
            <p style="margin:0; font-size:9px; text-transform:uppercase; font-weight:700; color:#047857;">MUNICIPAL DIVISION</p>
            <h4 style="margin: 0 0 6px 0; color: #047857; font-size:13px; font-weight:bold;">🏡 ${p.name}</h4>
            <p style="margin: 2px 0;"><strong>Barangay Jurisdiction:</strong> ${p.barangay}</p>
            <p style="margin: 2px 0;"><strong>Approximate Coordinates:</strong> ${coords[0].toFixed(5)}, ${coords[1].toFixed(5)}</p>
            
            <div style="margin-top: 6px; padding-top: 5px; border-top: 1px solid #e1e8f0; font-size:10px; space-y:1px;">
              <p style="margin: 1px 0;">📊 <strong>Logistics Index:</strong></p>
              <div style="display:flex; justify-content:space-between; margin-top:2px;">
                <span>Registered Households:</span>
                <span style="font-weight:bold; color:#1e293b;">${p.householdCount}</span>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span>Total Population:</span>
                <span style="font-weight:bold; color:#1e293b;">${p.memberCount} members</span>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span>PMRF Willing Families:</span>
                <span style="font-weight:bold; color:#10b981;">${p.pmrfCount} Willing</span>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span>Yakap Willing:</span>
                <span style="font-weight:bold; color:#2563eb;">${p.yakapWillingCount} Willing</span>
              </div>
            </div>
          </div>
        `;

        L.marker(coords, { icon: purokIcon })
          .bindPopup(popupHtml)
          .addTo(markersGroupRef.current);

        allPositions.push(coords);
      });
    }

    // Set bounds automatically to accommodate all mapped items
    if (allPositions.length > 0 && mapRef.current) {
      try {
        const bounds = L.latLngBounds(allPositions);
        mapRef.current.fitBounds(bounds, { maxZoom: 15, padding: [40, 40] });
      } catch (err) {
        console.error('Fit bounds error:', err);
      }
    }
  };

  const getFilteredPuroksList = () => {
    if (!barangayFilter) return puroks;
    return puroks.filter(p => p.barangay === barangayFilter);
  };

  const uniqueBarangays = Array.from(new Set(barangays.map(b => b.name)));

  return (
    <div className="space-y-4 font-sans bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Navigation className="h-4.5 w-4.5 text-blue-600 animate-bounce" />
            Pagadian Geo-Spatial Population Mapping Portal
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Real time coordinates overlaying Households, central Barangay indicators, and Purok subdivisions
          </p>
        </div>

        {/* Dynamic Filters Bar */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Active Layer View Selector */}
          <div className="flex bg-slate-100 p-0.5 rounded-lg border mr-2">
            <button
              onClick={() => setActiveLayer('all')}
              className={`px-2 py-1 text-[10px] font-bold rounded-md transition ${
                activeLayer === 'all' ? 'bg-white shadow-xs text-blue-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🌐 All Layers
            </button>
            <button
              onClick={() => setActiveLayer('households')}
              className={`px-2 py-1 text-[10px] font-bold rounded-md transition ${
                activeLayer === 'households' ? 'bg-white shadow-xs text-blue-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              📍 Households
            </button>
            <button
              onClick={() => setActiveLayer('barangays')}
              className={`px-2 py-1 text-[10px] font-bold rounded-md transition ${
                activeLayer === 'barangays' ? 'bg-white shadow-xs text-red-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🏛️ Barangays
            </button>
            <button
              onClick={() => setActiveLayer('puroks')}
              className={`px-2 py-1 text-[10px] font-bold rounded-md transition ${
                activeLayer === 'puroks' ? 'bg-white shadow-xs text-green-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🏡 Puroks
            </button>
          </div>

          {/* Search (only relevant for households profile search) */}
          {(activeLayer === 'all' || activeLayer === 'households') && (
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-slate-400">
                <Search className="h-3.5 w-3.5" />
              </span>
              <input
                type="text"
                placeholder="Search head name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-[11px] px-2 py-1.5 pl-6.5 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 w-36"
              />
            </div>
          )}

          {/* Barangay filter dropdown */}
          <select
            value={barangayFilter}
            onChange={(e) => { setBarangayFilter(e.target.value); setPurokFilter(''); }}
            className="bg-slate-50 border border-slate-200 text-[11px] px-2 py-1 rounded-lg text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Barangays</option>
            {uniqueBarangays.map((b, i) => (
              <option key={i} value={b}>{b}</option>
            ))}
          </select>

          {/* Purok filter dropdown */}
          {activeLayer !== 'barangays' && (
            <select
              value={purokFilter}
              onChange={(e) => setPurokFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-[11px] px-2 py-1 rounded-lg text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Puroks</option>
              {getFilteredPuroksList().map((p, i) => (
                <option key={i} value={p.name}>{p.name}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="relative w-full h-[520px] rounded-xl border border-slate-200 shadow-inner overflow-hidden">
        <div
          id="leaflet-map-div"
          className="w-full h-full"
        ></div>

        {loading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex justify-center items-center z-20">
            <div className="text-center">
              <div className="inline-block h-6 w-6 animate-spin rounded-full border-3 border-solid border-blue-600 border-r-transparent mr-2"></div>
              <p className="text-xs font-semibold text-slate-600 mt-2 animate-pulse">Loading all Geographic elements...</p>
            </div>
          </div>
        )}

        {!loading && !leafletLoaded && (
          <div className="absolute inset-0 bg-slate-50 flex justify-center items-center z-20 border border-dashed border-red-200">
            <p className="text-sm font-semibold text-slate-600 animate-pulse">Connecting Leaflet map layers...</p>
          </div>
        )}
      </div>

      {/* Aesthetic Map Legend Footer */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between text-[11px] text-slate-500 bg-slate-50 p-3 rounded-lg gap-2 border">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="h-3 w-3 rounded-full bg-blue-500 inline-block"></span>
            Household Record Pins ({households.length})
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <span className="h-3.5 w-3.5 rounded-full bg-red-100 border border-red-600 inline-block text-center text-[8px] leading-3">🏛️</span>
            Barangay Center Offices ({barangays.length})
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <span className="h-3.5 w-3.5 rounded-full bg-emerald-100 border border-emerald-600 inline-block text-center text-[8px] leading-3">🏡</span>
            Purok Subdivisions ({puroks.length})
          </span>
        </div>
        <span className="font-mono text-[9px] text-slate-400">ACTIVE BASIN: Pagadian City Boundaries (Lat: 7.8284°, Lng: 123.4332°)</span>
      </div>
    </div>
  );
}
