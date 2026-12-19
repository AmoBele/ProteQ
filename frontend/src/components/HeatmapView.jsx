import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { apiUrl } from '../utils/api';

const DEFAULT_CENTER = [-22.98, 30.4688]; // Thohoyandou, Venda
const COLOR = { caution: '#ffca28', danger: '#ff5252' };

const DESTINATIONS = [
  { value: '-22.9800,30.4700', label: 'Tshilidzi' },
  { value: '-22.9677,30.4845', label: 'Thavhani Mall' },
  { value: '-22.9700,30.4820', label: 'MGB Hotel' },
  { value: '-22.9981,30.4514', label: 'University of Venda' },
  { value: '-22.9828,30.4631', label: 'Vembe TVET College' },
  { value: '-22.9747,30.4836', label: 'Thohoyandou Police Station' },
  { value: '-22.9815,30.4790', label: 'Donald Fraser Hospital' }
];

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pointsToClusterSeeds(points) {
  const radiusM = 140;
  const visited = new Array(points.length).fill(false);
  const seeds = [];

  for (let i = 0; i < points.length; i++) {
    if (visited[i]) continue;
    visited[i] = true;
    const queue = [points[i]];
    const group = [];

    while (queue.length) {
      const cur = queue.shift();
      group.push(cur);
      for (let j = 0; j < points.length; j++) {
        if (visited[j]) continue;
        if (haversineMeters(cur.lat, cur.lon, points[j].lat, points[j].lon) <= radiusM) {
          visited[j] = true;
          queue.push(points[j]);
        }
      }
    }

    const avgLat = group.reduce((s, p) => s + p.lat, 0) / group.length;
    const avgLon = group.reduce((s, p) => s + p.lon, 0) / group.length;
    const count = group.length;
    const level = count >= 2 ? 'danger' : 'caution';
    const types = [...new Set(group.map((p) => p.type).filter(Boolean))];
    seeds.push({
      lat: avgLat,
      lon: avgLon,
      count,
      level,
      color: COLOR[level],
      radiusM: level === 'danger' ? 160 : 110,
      types
    });
  }
  return seeds;
}

export default function HeatmapView({ height = '600px' }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const userMarkerRef = useRef(null);
  const userPosRef = useRef(DEFAULT_CENTER);
  const [status, setStatus] = useState('Loading map...');
  const [destination, setDestination] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: DEFAULT_CENTER,
      zoom: 14,
      zoomControl: false
    });
    mapInstanceRef.current = map;
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const osmTiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    });
    const cartoTiles = L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      { maxZoom: 19, attribution: '&copy; OpenStreetMap &copy; CARTO' }
    );

    let switched = false;
    osmTiles.on('tileerror', () => {
      if (!switched) {
        switched = true;
        map.removeLayer(osmTiles);
        cartoTiles.addTo(map);
      }
    });
    osmTiles.addTo(map);

    const clusterLayer = L.layerGroup().addTo(map);

    const userIcon = L.divIcon({
      className: '',
      html: '<div class="hm-user-dot"></div>',
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });
    userMarkerRef.current = L.marker(DEFAULT_CENTER, { icon: userIcon })
      .bindPopup('<strong>Your Location</strong><br>Live tracking active')
      .addTo(map);

    let active = true;

    async function refreshReports() {
      try {
        const res = await fetch(apiUrl('/api/reports/map'), {
          headers: { Accept: 'application/json' }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!active) return;

        const pts = Array.isArray(data.points) ? data.points : [];
        const seeds = pointsToClusterSeeds(pts);
        clusterLayer.clearLayers();

        seeds.forEach((s) => {
          L.circle([s.lat, s.lon], {
            radius: s.radiusM * 1.45,
            color: s.color,
            weight: 1.5,
            opacity: 0.45,
            fillColor: s.color,
            fillOpacity: 0.08
          }).addTo(clusterLayer);

          const core = L.circle([s.lat, s.lon], {
            radius: s.radiusM,
            color: s.color,
            weight: 2.2,
            opacity: 0.9,
            fillColor: s.color,
            fillOpacity: 0.25
          }).addTo(clusterLayer);

          const summary =
            `<strong>${s.level === 'danger' ? 'Danger Zone' : 'Caution Area'}</strong><br>` +
            `Reports: ${s.count}` +
            (s.types.length ? `<br>Types: ${s.types.map(escapeHtml).join(', ')}` : '');
          core.bindPopup(summary);

          const badge = L.divIcon({
            className: '',
            html: `<div class="hm-cluster-badge" style="background:${s.color}; color:${
              s.level === 'caution' ? '#111827' : '#ffffff'
            };">${s.count}</div>`,
            iconSize: [26, 26],
            iconAnchor: [13, 13]
          });
          L.marker([s.lat, s.lon], { icon: badge }).bindPopup(summary).addTo(clusterLayer);
        });

        const caution = seeds.filter((s) => s.count === 1).length;
        const danger = seeds.filter((s) => s.count >= 2).length;
        setStatus(`Reports on map: ${pts.length} • Caution spots: ${caution} • Danger spots: ${danger}`);
      } catch {
        if (active) setStatus('Map ready — could not load report points from backend.');
      }
    }

    refreshReports();
    const timer = setInterval(refreshReports, 15000);
    goToLocation();

    return () => {
      active = false;
      clearInterval(timer);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  function goToLocation() {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const pos = [p.coords.latitude, p.coords.longitude];
        userPosRef.current = pos;
        if (userMarkerRef.current) userMarkerRef.current.setLatLng(pos);
        if (mapInstanceRef.current) mapInstanceRef.current.flyTo(pos, 14.5, { duration: 1.2 });
      },
      () => {},
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function handleOpenDirections() {
    if (!destination) {
      setToast('Please choose a destination first.');
      setTimeout(() => setToast(''), 3000);
      return;
    }
    const [toLat, toLon] = destination.split(',').map(Number);
    const [fromLat, fromLon] = userPosRef.current;
    window.open(
      `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${fromLat},${fromLon};${toLat},${toLon}#map=14/${toLat}/${toLon}`,
      '_blank'
    );
  }

  return (
    <div className="hm-root" style={{ height }}>
      <div className="hm-header-overlay">
        <div className="hm-header-title">Safety Heat Map</div>
        <div className="hm-live-badge">
          <span className="hm-live-dot" /> LIVE
        </div>
      </div>

      <div className="hm-legend">
        <div className="hm-legend-item">
          <div className="hm-dot hm-dot-caution" />
          Caution
        </div>
        <div className="hm-legend-item">
          <div className="hm-dot hm-dot-danger" />
          Danger
        </div>
      </div>

      <div className="hm-dir-panel">
        <h5>&#8599; Get Directions</h5>
        <select value={destination} onChange={(e) => setDestination(e.target.value)}>
          <option value="">— Choose destination —</option>
          {DESTINATIONS.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
        <button type="button" onClick={handleOpenDirections}>
          Open in Maps &#8599;
        </button>
      </div>

      {toast && <div className="hm-toast">{toast}</div>}

      <div ref={mapContainerRef} className="hm-canvas" />

      <button type="button" className="hm-locate-btn" title="Go to my location" onClick={goToLocation}>
        <svg viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <line x1="12" y1="2" x2="12" y2="6" />
          <line x1="12" y1="18" x2="12" y2="22" />
          <line x1="2" y1="12" x2="6" y2="12" />
          <line x1="18" y1="12" x2="22" y2="12" />
        </svg>
      </button>

      <div className="hm-footer-bar">{status}</div>
    </div>
  );
}
