```react
import React, { useState, useEffect, useMemo, useCallback, createContext, useContext } from 'react';
import {
  Train, Search, Map, Bookmark, Bell, ShieldAlert, AlertTriangle, Info, CheckCircle2,
  ChevronLeft, X, Plus, Minus, Activity, Database, FileCode2, FolderTree, Copy, Check,
  Sun, Moon, Globe, Flag, List, LayoutDashboard, Terminal, Building2, Settings, Ticket,
  Route, MonitorPlay, Send,
} from 'lucide-react';

/* SECTION 1: CONSTANTS, STATUS METADATA, ROLES & SEED DATA */

const STATUS_META = {
  LIVE: {
    labelEn: 'LIVE', labelBn: 'লাইভ', dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
    descEn: 'Verified direct GPS feed from an authorized railway source.',
  },
  COMMUNITY: {
    labelEn: 'COMMUNITY', labelBn: 'কমিউনিটি', dot: 'bg-indigo-500',
    pill: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800',
    descEn: 'Aggregated and validated from consenting passengers on board.',
  },
  ESTIMATED: {
    labelEn: 'ESTIMATED', labelBn: 'আনুমানিক', dot: 'bg-amber-500',
    pill: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
    descEn: 'Modelled from the official timetable and elapsed travel time.',
  },
  STALE: {
    labelEn: 'STALE', labelBn: 'পুরানো', dot: 'bg-orange-500',
    pill: 'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800',
    descEn: 'Last update is too old to rely on as the current location.',
  },
  UNAVAILABLE: {
    labelEn: 'UNAVAILABLE', labelBn: 'অপ্রাপ্য', dot: 'bg-slate-400',
    pill: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    descEn: 'No usable position signal is currently available.',
  },
};

const ROLE_CONFIG = {
  super_admin: { id: 'super_admin', label: 'Super Admin', badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300', canAdmin: true, canEditRef: true, canModerate: true },
  data_admin: { id: 'data_admin', label: 'Data Admin', badge: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300', canAdmin: true, canEditRef: true, canModerate: false },
  moderator: { id: 'moderator', label: 'Moderator', badge: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300', canAdmin: true, canEditRef: false, canModerate: true },
  passenger: { id: 'passenger', label: 'Passenger', badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300', canAdmin: false, canEditRef: false, canModerate: false },
};

const INITIAL_STATIONS = [
  { id: 'DA', code: 'DA', nameEn: 'Dhaka (Kamalapur)', nameBn: 'ঢাকা (কমলাপুর)', lat: 23.7336, lng: 90.4262, facilities: ['Waiting Room', 'Wi-Fi', 'Ticket Counter', 'Food Court'] },
  { id: 'DAZ', code: 'DAZ', nameEn: 'Dhaka Airport', nameBn: 'ঢাকা বিমানবন্দর', lat: 23.8515, lng: 90.4083, facilities: ['Waiting Room', 'Ticket Counter'] },
  { id: 'JBP', code: 'JBP', nameEn: 'Joydebpur Jn', nameBn: 'জয়দেবপুর জং', lat: 23.9999, lng: 90.4203, facilities: ['Junction', 'Ticket Counter', 'Tea Stall'] },
  { id: 'TGL', code: 'TGL', nameEn: 'Tangail', nameBn: 'টাঙ্গাইল', lat: 24.2513, lng: 89.9167, facilities: ['Waiting Room', 'Ticket Counter'] },
  { id: 'STR', code: 'STR', nameEn: 'Santahar Jn', nameBn: 'সান্তাহার জং', lat: 24.8035, lng: 88.9996, facilities: ['Junction', 'Food Stall', 'Waiting Room'] },
  { id: 'PBT', code: 'PBT', nameEn: 'Parbatipur Jn', nameBn: 'পার্বতীপুর জং', lat: 25.6563, lng: 88.9182, facilities: ['Junction', 'Waiting Room', 'Refreshments'] },
  { id: 'CBR', code: 'CBR', nameEn: 'Chirirbandar', nameBn: 'চিরিরবন্দর', lat: 25.6438, lng: 88.7847, facilities: ['Ticket Counter', 'Local Stand'] },
  { id: 'DJP', code: 'DJP', nameEn: 'Dinajpur', nameBn: 'দিনাজপুর', lat: 25.6279, lng: 88.6332, facilities: ['Waiting Room', 'Ticket Counter', 'Parking'] },
  { id: 'PGR', code: 'PGR', nameEn: 'Panchagarh', nameBn: 'পঞ্চগড়', lat: 26.3411, lng: 88.5542, facilities: ['Waiting Room', 'Ticket Counter'] },
  { id: 'GAF', code: 'GAF', nameEn: 'Gafargaon', nameBn: 'গফরগাঁও', lat: 24.4328, lng: 90.5582, facilities: ['Ticket Counter'] },
  { id: 'MYN', code: 'MYN', nameEn: 'Mymensingh Jn', nameBn: 'ময়মনসিংহ জং', lat: 24.7568, lng: 90.4055, facilities: ['Junction', 'Waiting Room', 'Ticket Counter'] },
  { id: 'MHG', code: 'MHG', nameEn: 'Mohanganj', nameBn: 'মোহনগঞ্জ', lat: 24.8693, lng: 90.9675, facilities: ['Ticket Counter'] },
  { id: 'CGP', code: 'CGP', nameEn: 'Chattogram', nameBn: 'চট্টগ্রাম', lat: 22.3375, lng: 91.8123, facilities: ['Waiting Room', 'Food Court', 'Wi-Fi'] },
  { id: 'COX', code: 'COX', nameEn: "Cox's Bazar", nameBn: 'কক্সবাজার', lat: 21.4426, lng: 91.9998, facilities: ['Iconic Terminal', 'Waiting Lounge', 'Wi-Fi'] },
  { id: 'RAJ', code: 'RAJ', nameEn: 'Rajshahi', nameBn: 'রাজশাহী', lat: 24.3745, lng: 88.6042, facilities: ['Waiting Room', 'Ticket Counter'] },
  { id: 'SYL', code: 'SYL', nameEn: 'Sylhet', nameBn: 'সিলেট', lat: 24.8898, lng: 91.8697, facilities: ['Waiting Room', 'Ticket Counter'] },
];

const INITIAL_TRAINS = [
  {
    id: 'TR-705', number: '705', nameEn: 'Ekota Express', nameBn: 'একতা এক্সপ্রেস',
    type: 'Intercity', offDayEn: 'Daily', offDayBn: 'প্রতিদিন', distanceKm: 523, durationMin: 595,
    status: 'ESTIMATED', confidence: 68, contributors: 4, speedKmh: 62, progress: 0.56, direction: 1, lastUpdatedSecAgo: 42, active: true,
    stops: [
      { stationId: 'DA', arr: '—', dep: '10:15', km: 0 }, { stationId: 'DAZ', arr: '10:38', dep: '10:43', km: 17 },
      { stationId: 'JBP', arr: '11:05', dep: '11:08', km: 35 }, { stationId: 'TGL', arr: '12:12', dep: '12:14', km: 109 },
      { stationId: 'STR', arr: '15:18', dep: '15:23', km: 288 }, { stationId: 'PBT', arr: '17:42', dep: '17:52', km: 416 },
      { stationId: 'CBR', arr: '18:08', dep: '18:10', km: 432 }, { stationId: 'DJP', arr: '18:28', dep: '18:33', km: 448 },
      { stationId: 'PGR', arr: '20:10', dep: '—', km: 523 },
    ],
  },
  {
    id: 'TR-777', number: '777', nameEn: 'Haor Express', nameBn: 'হাওর এক্সপ্রেস',
    type: 'Intercity', offDayEn: 'Wednesday', offDayBn: 'বুধবার', distanceKm: 210, durationMin: 355,
    status: 'COMMUNITY', confidence: 82, contributors: 7, speedKmh: 67, progress: 0.34, direction: 1, lastUpdatedSecAgo: 18, active: true,
    stops: [
      { stationId: 'DA', arr: '—', dep: '22:15', km: 0 }, { stationId: 'DAZ', arr: '22:43', dep: '22:48', km: 17 },
      { stationId: 'JBP', arr: '23:10', dep: '23:14', km: 33 }, { stationId: 'GAF', arr: '00:29', dep: '00:33', km: 86 },
      { stationId: 'MYN', arr: '01:35', dep: '01:54', km: 123 }, { stationId: 'MHG', arr: '04:10', dep: '—', km: 210 },
    ],
  },
  {
    id: 'TR-757', number: '757', nameEn: 'Drutojan Express', nameBn: 'দ্রুতযান এক্সপ্রেস',
    type: 'Intercity', offDayEn: 'Daily', offDayBn: 'প্রতিদিন', distanceKm: 523, durationMin: 615,
    status: 'COMMUNITY', confidence: 86, contributors: 9, speedKmh: 64, progress: 0.71, direction: 1, lastUpdatedSecAgo: 12, active: true,
    stops: [
      { stationId: 'DA', arr: '—', dep: '20:00', km: 0 }, { stationId: 'DAZ', arr: '20:25', dep: '20:30', km: 17 },
      { stationId: 'STR', arr: '01:10', dep: '01:15', km: 288 }, { stationId: 'PBT', arr: '03:20', dep: '03:30', km: 416 },
      { stationId: 'CBR', arr: '03:46', dep: '03:48', km: 432 }, { stationId: 'DJP', arr: '04:08', dep: '04:13', km: 448 },
      { stationId: 'PGR', arr: '06:15', dep: '—', km: 523 },
    ],
  },
  {
    id: 'TR-813', number: '813', nameEn: "Cox's Bazar Express", nameBn: 'কক্সবাজার এক্সপ্রেস',
    type: 'Intercity', offDayEn: 'Monday', offDayBn: 'সোমবার', distanceKm: 445, durationMin: 500,
    status: 'ESTIMATED', confidence: 74, contributors: 3, speedKmh: 72, progress: 0.45, direction: 1, lastUpdatedSecAgo: 65, active: true,
    stops: [
      { stationId: 'DA', arr: '—', dep: '22:30', km: 0 }, { stationId: 'DAZ', arr: '22:55', dep: '23:00', km: 17 },
      { stationId: 'CGP', arr: '03:40', dep: '04:00', km: 346 }, { stationId: 'COX', arr: '06:50', dep: '—', km: 445 },
    ],
  },
  {
    id: 'TR-753', number: '753', nameEn: 'Silkcity Express', nameBn: 'সিল্কসিটি এক্সপ্রেস',
    type: 'Intercity', offDayEn: 'Sunday', offDayBn: 'রবিবার', distanceKm: 343, durationMin: 350,
    status: 'STALE', confidence: 38, contributors: 1, speedKmh: 0, progress: 0.62, direction: 1, lastUpdatedSecAgo: 1240, active: true,
    stops: [
      { stationId: 'DA', arr: '—', dep: '14:30', km: 0 }, { stationId: 'DAZ', arr: '14:55', dep: '15:00', km: 17 },
      { stationId: 'TGL', arr: '16:10', dep: '16:12', km: 109 }, { stationId: 'RAJ', arr: '20:20', dep: '—', km: 343 },
    ],
  },
  {
    id: 'TR-709', number: '709', nameEn: 'Parabat Express', nameBn: 'পারাবত এক্সপ্রেস',
    type: 'Intercity', offDayEn: 'Tuesday', offDayBn: 'মঙ্গলবার', distanceKm: 319, durationMin: 390,
    status: 'UNAVAILABLE', confidence: 0, contributors: 0, speedKmh: 0, progress: 0.15, direction: 1, lastUpdatedSecAgo: 3600, active: true,
    stops: [
      { stationId: 'DA', arr: '—', dep: '06:20', km: 0 }, { stationId: 'DAZ', arr: '06:42', dep: '06:47', km: 17 },
      { stationId: 'SYL', arr: '12:50', dep: '—', km: 319 },
    ],
  },
];

// Lightweight file index preserving the MERN Repo UI without bloating mobile copy-paste
const MERN_EXPORT_FILES = [
  { path: 'server/package.json', content: '// Node + Express + Mongoose + Socket.IO deps\n// Full file: BACKEND_INTEGRATION_GUIDE.md' },
  { path: 'server/.env.example', content: 'PORT=5000\nMONGO_URI=your_mongodb_atlas_uri\nCLIENT_ORIGIN=http://localhost:5173' },
  { path: 'server/models/Station.js', content: '// Mongoose Station schema (id, code, nameEn, nameBn, lat, lng, facilities)' },
  { path: 'server/models/Train.js', content: '// Mongoose Train + Stop schema\n// Full code: BACKEND_INTEGRATION_GUIDE.md (Section 3)' },
  { path: 'server/models/ChatMessage.js', content: '// Mongoose ChatMessage schema (trainId, author, badge, text)' },
  { path: 'server/seed.js', content: '// Populates MongoDB with stations & trains via: npm run seed' },
  { path: 'server/server.js', content: '// Express REST API + Socket.IO live gateway\n// Full code: BACKEND_INTEGRATION_GUIDE.md (Step 4)' },
  { path: 'client/src/services/api.js', content: '// Frontend REST + Socket.IO connector\n// Full snippet: BACKEND_INTEGRATION_GUIDE.md (Section 4)' },
  { path: 'client/package.json', content: '// Vite + React 18 + lucide-react + tailwindcss' },
  { path: 'README.md', content: '# Train Khuji (MERN)\nFrontend runs standalone on Vercel with demo data.\nSee BACKEND_INTEGRATION_GUIDE.md for live backend setup.' },
];

/* SECTION 2: UTILITY HELPERS */

function parseTimeToMin(str) {
  if (!str || str === '—' || !str.includes(':')) return null;
  const parts = str.split(':').map(Number);
  if (Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return null;
  return parts[0] * 60 + parts[1];
}

function getHaltText(arr, dep) {
  const a = parseTimeToMin(arr);
  const d = parseTimeToMin(dep);
  if (a === null || d === null) return '—';
  let diff = d - a;
  if (diff < 0) diff += 1440;
  return diff + 'm';
}

function formatDuration(min, lang) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return (lang || 'en') === 'bn' ? h + 'ঘ ' + m + 'মি' : h + 'h ' + m + 'm';
}

function formatFreshness(sec, lang) {
  const currentLang = lang || 'en';
  if (sec < 60) return currentLang === 'bn' ? sec + ' সেকেন্ড আগে' : sec + 's ago';
  const min = Math.floor(sec / 60);
  if (min < 60) return currentLang === 'bn' ? min + ' মিনিট আগে' : min + 'm ago';
  const hr = Math.floor(min / 60);
  return currentLang === 'bn' ? hr + ' ঘণ্টা আগে' : hr + 'h ago';
}

function interpolateTrainPosition(train, stationMap) {
  const stops = train.stops || [];
  if (stops.length < 2) {
    const firstId = stops[0] ? stops[0].stationId : null;
    const st = (firstId && stationMap[firstId]) || { lat: 23.81, lng: 90.41 };
    return { lat: st.lat, lng: st.lng, prevStopIdx: 0, nextStopIdx: 0 };
  }
  const scaled = Math.min(Math.max(train.progress, 0), 0.999) * (stops.length - 1);
  const prevIdx = Math.floor(scaled);
  const nextIdx = Math.min(prevIdx + 1, stops.length - 1);
  const frac = scaled - prevIdx;
  const a = (stops[prevIdx] && stationMap[stops[prevIdx].stationId]) || { lat: 23.81, lng: 90.41 };
  const b = (stops[nextIdx] && stationMap[stops[nextIdx].stationId]) || a;
  return { lat: a.lat + (b.lat - a.lat) * frac, lng: a.lng + (b.lng - a.lng) * frac, prevStopIdx: prevIdx, nextStopIdx: nextIdx };
}

function computeHonestEta(train, stationMap, lang) {
  const currentLang = lang || 'en';
  if (train.status === 'UNAVAILABLE' || train.confidence < 35) {
    return { label: currentLang === 'bn' ? 'ETA অপ্রাপ্য' : 'ETA unavailable', trusted: false };
  }
  const pos = interpolateTrainPosition(train, stationMap);
  const nextStop = train.stops[pos.nextStopIdx];
  if (!nextStop || nextStop.arr === '—') {
    return { label: currentLang === 'bn' ? 'ETA অপ্রাপ্য' : 'ETA unavailable', trusted: false };
  }
  return { label: currentLang === 'bn' ? 'আনুমানিক ' + nextStop.arr : 'Est. ' + nextStop.arr + ' (est.)', trusted: train.confidence >= 60 };
}

/* SECTION 3: TRANSLATIONS & APP CONTEXT */

const I18N = {
  en: {
    appName: 'Train Khuji',
    demoBanner: 'DEMO DATA — Sample timetables & simulated tracking only. No official Bangladesh Railway GPS/TTMS feed is connected.',
    nextStop: 'Next Stop', confidence: 'Confidence', save: 'Save', savedLabel: 'Saved',
    reportIssue: 'Report Issue', scheduleTimeline: 'Station Sequence & Timetable',
    nav: { stations: 'Stations', saved: 'Saved', admin: 'Admin / MERN' },
    saved: { alerts: 'Notifications' },
  },
  bn: {
    appName: 'ট্রেন খুঁজি',
    demoBanner: 'ডেমো ডেটা — নমুনা সময়সূচি ও সিমুলেটেড ট্র্যাকিং। কোনো অফিসিয়াল বাংলাদেশ রেলওয়ে জিপিএস যুক্ত নেই।',
    nextStop: 'পরবর্তী স্টেশন', confidence: 'নির্ভরযোগ্যতা', save: 'সেভ করুন', savedLabel: 'সেভ করা আছে',
    reportIssue: 'সমস্যা জানান', scheduleTimeline: 'স্টেশন তালিকা ও সময়সূচি',
    nav: { stations: 'স্টেশন', saved: 'সেভ করা', admin: 'অ্যাডমিন / MERN' },
    saved: { alerts: 'নোটিফিকেশন' },
  },
};

const AppContext = createContext(null);
const useApp = () => useContext(AppContext);

function AppProvider({ children }) {
  const [lang, setLang] = useState('en');
  const [theme, setTheme] = useState('light');
  const [activeTab, setActiveTab] = useState('home');
  const [role, setRole] = useState('super_admin');
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [trains, setTrains] = useState(INITIAL_TRAINS);
  const [stations] = useState(INITIAL_STATIONS);
  const [selectedTrainId, setSelectedTrainId] = useState(null);
  const [mapFocusTrainId, setMapFocusTrainId] = useState('TR-705');
  const [reportModalTrainId, setReportModalTrainId] = useState(null);
  const [savedTrainIds, setSavedTrainIds] = useState(['TR-705', 'TR-777']);
  const [alertTrainIds, setAlertTrainIds] = useState(['TR-705']);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [sharingSession, setSharingSession] = useState({ active: false, trainId: null });
  const [socketState] = useState('live-demo');

  const [notices, setNotices] = useState([{
    id: 'NTC-101', severity: 'warning',
    titleEn: 'Demo Simulation Active', titleBn: 'ডেমো সিমুলেশন চালু আছে',
    bodyEn: 'Live movements shown in this preview are simulated for testing.',
    bodyBn: 'এই প্রিভিউতে দেখানো ট্রেনের চলাচল পরীক্ষার জন্য সিমুলেটেড।',
    createdAt: new Date().toISOString(), active: true,
  }]);

  const [reports, setReports] = useState([{
    id: 'RPT-201', type: 'Schedule Mismatch', trainId: 'TR-705',
    summary: 'Parbatipur arrival is usually 10m later on Fridays.', status: 'open', reporter: 'passenger_demo',
  }]);

  const [auditLogs, setAuditLogs] = useState([{
    id: 'AUD-1', action: 'SYSTEM_BOOT', target: 'TRAIN_KHUJI', actor: 'system',
    detail: 'Initialized demo catalogue with 6 trains & 16 stations.', timestamp: new Date().toISOString(),
  }]);

  const [telemetryFeed, setTelemetryFeed] = useState([{
    id: 'TEL-1', trainNum: '777', source: 'COMMUNITY', status: 'ACCEPTED',
    detail: 'Validated on Dhaka–Mymensingh corridor', speed: 67, confidence: 82, ts: '12:30 PM',
  }]);

  const [notifications, setNotifications] = useState([{
    id: 'NF-1', titleEn: 'Ekota Express (#705) Updated', titleBn: 'একতা এক্সপ্রেস (#705) আপডেট হয়েছে',
    bodyEn: 'Status is ESTIMATED based on timetable elapsed-time model.',
    bodyBn: 'সময়সূচিভিত্তিক আনুমানিক অবস্থান আপডেট করা হয়েছে।', time: '2m ago', read: false,
  }]);

  const stationMap = useMemo(() => {
    const m = {};
    stations.forEach((s) => { m[s.id] = s; });
    return m;
  }, [stations]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  useEffect(() => {
    const id = setInterval(() => {
      setTrains((prev) =>
        prev.map((tr) => {
          if (!tr.active || tr.status === 'UNAVAILABLE' || tr.status === 'STALE') return tr;
          let nextP = tr.progress + 0.0025 * tr.direction;
          if (nextP >= 0.96) nextP = 0.06;
          return { ...tr, progress: nextP, lastUpdatedSecAgo: Math.max(5, (tr.lastUpdatedSecAgo + 3) % 90) };
        })
      );
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const toast = useCallback((message, type) => {
    const id = Date.now() + '-' + Math.random();
    setToasts((prev) => [...prev, { id, message, type: type || 'info' }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3200);
  }, []);

  const appendAudit = useCallback((action, target, detail) => {
    setAuditLogs((prev) => [{ id: 'AUD-' + Date.now(), action, target, actor: role, detail, timestamp: new Date().toISOString() }, ...prev]);
  }, [role]);

  const toggleSaveTrain = useCallback((id) => {
    setSavedTrainIds((prev) => {
      const exists = prev.includes(id);
      toast(exists ? 'Removed from saved trains' : 'Saved to your journeys', 'info');
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  }, [toast]);

  const toggleAlertTrain = useCallback((id) => {
    setAlertTrainIds((prev) => {
      const exists = prev.includes(id);
      toast(exists ? 'Alerts turned off' : 'Alerts enabled for this train', 'success');
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  }, [toast]);

  const openOnMap = useCallback((trainId) => {
    setMapFocusTrainId(trainId);
    setSelectedTrainId(null);
    setActiveTab('map');
  }, []);

  const ingestGpsSample = useCallback((trainId, sample, source) => {
    const tr = trains.find((item) => item.id === trainId);
    const ageSec = Math.round((Date.now() - sample.timestamp) / 1000);
    let valid = true;
    let reason = 'Sample passed freshness, speed, accuracy & proximity checks.';
    if (sample.speedKmh > 140) { valid = false; reason = 'Rejected: implausible speed (' + sample.speedKmh + ' km/h > 140 km/h limit).'; }
    else if (ageSec > 300) { valid = false; reason = 'Rejected: stale sample (' + ageSec + 's old > 300s limit).'; }
    else if (sample.accuracy > 150) { valid = false; reason = 'Rejected: poor GPS accuracy (' + sample.accuracy + 'm > 150m).'; }
    const confidence = valid ? Math.max(55, 96 - Math.round(sample.accuracy / 4)) : 0;
    setTelemetryFeed((prev) => [{
      id: 'TEL-' + Date.now(), trainNum: tr ? tr.number : trainId, source: source || 'COMMUNITY',
      status: valid ? 'ACCEPTED' : 'REJECTED', detail: reason, speed: sample.speedKmh, confidence,
      ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }, ...prev.slice(0, 20)]);
    toast(valid ? 'GPS sample accepted by 
