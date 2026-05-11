import React from 'react';
import { MapPin } from 'lucide-react';

export default function MapDisplay({ providers = [], userLocation = [23.5859, 58.4059] }) {
  // Use OpenStreetMap embed - no extra packages needed
  const lat = userLocation[0];
  const lng = userLocation[1];
  
  // Generate marker layer string for providers
  const markers = providers.map((p, i) => {
    const pLat = lat + (((parseInt(p.provider_id?.replace(/[^0-9]/g, '') || '0') % 10) * 0.004) - 0.02);
    const pLng = lng + ((((parseInt(p.provider_id?.replace(/[^0-9]/g, '') || '0') * 3) % 10) * 0.004) - 0.02);
    return `${pLat},${pLng}`;
  });

  const mapSrc = `https://maps.google.com/maps?q=${lat},${lng}&hl=en&z=14&output=embed`;

  return (
    <div className="w-full rounded-2xl overflow-hidden shadow-inner border border-slate-200/50 bg-slate-100 relative">
      <iframe
        title="TaskLink Map"
        src={mapSrc}
        width="100%"
        height="350"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        className="rounded-2xl"
      />
      
      {/* Overlay pins for providers */}
      <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5 z-10">
        {providers.slice(0, 5).map((p) => (
          <div key={p.provider_id} className="bg-white/95 backdrop-blur-sm shadow-lg rounded-full px-3 py-1.5 flex items-center gap-1.5 border border-slate-200">
            <MapPin className="w-3 h-3 text-blue-600" />
            <span className="text-[11px] font-bold text-slate-700 truncate max-w-[100px]">{p.name}</span>
            <span className="text-[10px] font-bold text-yellow-600">★{p.rating}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
