import React, { useState, useEffect, useMemo, useCallback, createContext, useContext } from 'react';
import {
Train, Search, Map, Bookmark, Bell, ShieldAlert, AlertTriangle, Info, CheckCircle2,
ChevronLeft, X, Plus, Minus, Activity, Database, FileCode2, FolderTree, Copy, Check,
Sun, Moon, Globe, Flag, List, LayoutDashboard, Terminal, Building2, Settings, Ticket,
Route, MonitorPlay, Send,
} from 'lucide-react';
​const STATUS_META = {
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
​const ROLE_CONFIG = {
super_admin: { id: 'super_admin', label: 'Super Admin', badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300', canAdmin: true, canEditRef: true, canModerate: true },
data_admin: { id: 'data_admin', label: 'Data Admin', badge: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300', canAdmin: true, canEditRef: true, canModerate: false },
moderator: { id: 'moderator', label: 'Moderator', badge: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300', canAdmin: true, canEditRef: false, canModerate: true },
passenger: { id: 'passenger', label: 'Passenger', badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300', canAdmin: false, canEditRef: false, canModerate: false },
};
​const INITIAL_STATIONS = [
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
];const INITIAL_TRAINS = [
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
​const MERN_EXPORT_FILES = [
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
];function parseTimeToMin(str) {
if (!str || str === '—' || !str.includes(':')) return null;
const parts = str.split(':').map(Number);
if (Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return null;
return parts[0] * 60 + parts[1];
}
​function getHaltText(arr, dep) {
const a = parseTimeToMin(arr);
const d = parseTimeToMin(dep);
if (a === null || d === null) return '—';
let diff = d - a;
if (diff < 0) diff += 1440;
return diff + 'm';
}
​function formatDuration(min, lang) {
const h = Math.floor(min / 60);
const m = min % 60;
return (lang || 'en') === 'bn' ? h + 'ঘ ' + m + 'মি' : h + 'h ' + m + 'm';
}
​function formatFreshness(sec, lang) {
const currentLang = lang || 'en';
if (sec < 60) return currentLang === 'bn' ? sec + ' সেকেন্ড আগে' : sec + 's ago';
const min = Math.floor(sec / 60);
if (min < 60) return currentLang === 'bn' ? min + ' মিনিট আগে' : min + 'm ago';
const hr = Math.floor(min / 60);
return currentLang === 'bn' ? hr + ' ঘণ্টা আগে' : hr + 'h ago';
}
​function interpolateTrainPosition(train, stationMap) {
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
​function computeHonestEta(train, stationMap, lang) {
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
​const I18N = {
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
​const AppContext = createContext(null);
const useApp = () => useContext(AppContext);
​function AppProvider({ children }) {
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
​const [notices] = useState([{
id: 'NTC-101', severity: 'warning',
titleEn: 'Demo Simulation Active', titleBn: 'ডেমো সিমুলেশন চালু আছে',
bodyEn: 'Live movements shown in this preview are simulated for testing.',
bodyBn: 'এই প্রিভিউতে দেখানো ট্রেনের চলাচল পরীক্ষার জন্য সিমুলেটেড।',
}]);
​const [reports, setReports] = useState([{
id: 'RPT-201', type: 'Schedule Mismatch', trainId: 'TR-705',
summary: 'Parbatipur arrival is usually 10m later on Fridays.', status: 'open', reporter: 'passenger_demo',
}]);
​const [auditLogs, setAuditLogs] = useState([{
id: 'AUD-1', action: 'SYSTEM_BOOT', target: 'TRAIN_KHUJI', actor: 'system',
detail: 'Initialized demo catalogue with 6 trains & 16 stations.', timestamp: new Date().toISOString(),
}]);
​const [notifications, setNotifications] = useState([{
id: 'NF-1', titleEn: 'Ekota Express (#705) Updated', titleBn: 'একতা এক্সপ্রেস (#705) আপডেট হয়েছে',
bodyEn: 'Status is ESTIMATED based on timetable elapsed-time model.',
bodyBn: 'সময়সূচিভিত্তিক আনুমানিক অবস্থান আপডেট করা হয়েছে।', time: '2m ago', read: false,
}]);
​const stationMap = useMemo(() => {
const m = {};
stations.forEach((s) => { m[s.id] = s; });
return m;
}, [stations]);
​useEffect(() => {
const root = document.documentElement;
if (theme === 'dark') root.classList.add('dark');
else root.classList.remove('dark');
}, [theme]);
​useEffect(() => {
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
​const toast = useCallback((message, type) => {
const id = Date.now() + '-' + Math.random();
setToasts((prev) => [...prev, { id, message, type: type || 'info' }]);
setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3200);
}, []);
​const appendAudit = useCallback((action, target, detail) => {
setAuditLogs((prev) => [{ id: 'AUD-' + Date.now(), action, target, actor: role, detail, timestamp: new Date().toISOString() }, ...prev]);
}, [role]);
​const toggleSaveTrain = useCallback((id) => {
setSavedTrainIds((prev) => {
const exists = prev.includes(id);
toast(exists ? 'Removed from saved trains' : 'Saved to your journeys', 'info');
return exists ? prev.filter((x) => x !== id) : [...prev, id];
});
}, [toast]);
​const toggleAlertTrain = useCallback((id) => {
setAlertTrainIds((prev) => {
const exists = prev.includes(id);
toast(exists ? 'Alerts turned off' : 'Alerts enabled for this train', 'success');
return exists ? prev.filter((x) => x !== id) : [...prev, id];
});
}, [toast]);
​const openOnMap = useCallback((trainId) => {
setMapFocusTrainId(trainId);
setSelectedTrainId(null);
setActiveTab('map');
}, []);
​const t = I18N[lang] || I18N.en;
​return (
<AppContext.Provider value={{
lang, setLang, t, theme, setTheme, activeTab, setActiveTab, role, setRole,
bannerDismissed, setBannerDismissed, trains, stations, stationMap,
selectedTrainId, setSelectedTrainId, mapFocusTrainId, setMapFocusTrainId,
reportModalTrainId, setReportModalTrainId, savedTrainIds, toggleSaveTrain,
alertTrainIds, toggleAlertTrain, notices, reports, setReports,
auditLogs, appendAudit, notifications, setNotifications,
notifOpen, setNotifOpen, openOnMap, toast, toasts, sharingSession, setSharingSession,
}}>
{children}
</AppContext.Provider>
);
}function StatusBadge({ status, lang, size }) {
const meta = STATUS_META[status || 'ESTIMATED'] || STATUS_META.ESTIMATED;
const sizeClass = size === 'xs' ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-1 text-[10px]';
return (
<span className={'inline-flex items-center gap-1.5 rounded-full border font-extrabold uppercase tracking-wide ' + meta.pill + ' ' + sizeClass}>
<span className={'h-1.5 w-1.5 rounded-full ' + meta.dot} />
{(lang || 'en') === 'bn' ? meta.labelBn : meta.labelEn}
</span>
);
}
​function MiniBarChart({ data }) {
const items = data || [];
const max = Math.max(1, ...items.map((d) => d.value));
return (
<div className="flex items-end gap-3 h-32 pt-3">
{items.map((d) => (
<div key={d.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
<span className="text-[11px] font-bold tabular-nums text-slate-700 dark:text-slate-200">{d.value}</span>
<div className="w-full max-w-[44px] rounded-t-lg transition-all" style={{ height: Math.max(8, (d.value / max) * 100) + '%', backgroundColor: d.color }} />
<span className="text-[10px] font-semibold text-slate-400">{d.label}</span>
</div>
))}
</div>
);
}
​function ToastStack() {
const { toasts } = useApp();
if (!toasts.length) return null;
return (
<div className="fixed top-20 right-4 z-[90] flex flex-col gap-2 max-w-xs w-full pointer-events-none">
{toasts.map((item) => {
const tone = item.type === 'success' ? 'bg-emerald-600 text-white border-emerald-500'
: item.type === 'error' ? 'bg-rose-600 text-white border-rose-500' : 'bg-slate-900 text-white border-slate-700';
return <div key={item.id} className={'pointer-events-auto rounded-xl border px-3.5 py-2.5 text-xs font-bold shadow-lg ' + tone}>{item.message}</div>;
})}
</div>
);
}
​const BD_BORDER_COORDS = [
[26.63, 88.41], [26.44, 88.75], [26.28, 89.08], [26.22, 89.52], [25.95, 89.84], [25.60, 89.85],
[25.25, 89.85], [25.18, 90.25], [25.17, 90.80], [25.17, 91.35], [25.18, 91.95], [25.00, 92.35],
[24.65, 92.22], [24.20, 91.95], [24.15, 91.50], [23.80, 91.22], [23.38, 91.25], [23.05, 91.55],
[22.90, 91.85], [23.70, 92.20], [23.15, 92.35], [22.55, 92.55], [21.95, 92.65], [21.35, 92.35],
[20.74, 92.32], [21.05, 92.12], [21.44, 91.95], [21.85, 91.85], [22.30, 91.75], [22.65, 91.50],
[22.80, 91.15], [22.45, 90.95], [22.05, 90.65], [21.85, 90.15], [21.68, 89.55], [21.85, 89.08],
[22.45, 88.95], [22.95, 88.88], [23.45, 88.65], [23.95, 88.60], [24.42, 88.25], [24.75, 88.08],
[25.25, 88.35], [25.75, 88.45], [26.15, 88.18], [26.45, 88.28], [26.63, 88.41],
];
​const BD_RIVERS = [
[[26.10, 89.82], [25.45, 89.70], [24.80, 89.75], [24.30, 89.78], [23.82, 89.78]],
[[24.55, 88.25], [24.20, 88.75], [23.95, 89.30], [23.82, 89.78], [23.38, 90.35], [23.18, 90.65]],
[[24.95, 91.85], [24.55, 91.15], [24.05, 90.95], [23.55, 90.65], [23.18, 90.65], [22.55, 90.75]],
];
​function BangladeshRailMap({ focusTrainId, onSelectTrain }) {
const { trains, stations, stationMap, lang } = useApp();
const [zoom, setZoom] = useState(1);
const [is3D, setIs3D] = useState(true);
const [mapStyle, setMapStyle] = useState('geo');
​const project = (lat, lng) => ({
x: ((lng - 87.85) / (92.95 - 87.85)) * 540 + 30,
y: ((26.85 - lat) / (26.85 - 20.55)) * 620 + 30,
});
​const borderPath = useMemo(() => BD_BORDER_COORDS.map((c, i) => {
const p = project(c[0], c[1]);
return (i === 0 ? 'M' : 'L') + ' ' + p.x.toFixed(1) + ' ' + p.y.toFixed(1);
}).join(' ') + ' Z', []);
​const riverPaths = useMemo(() => BD_RIVERS.map((pts) => pts.map((c, i) => {
const p = project(c[0], c[1]);
return (i === 0 ? 'M' : 'L') + ' ' + p.x.toFixed(1) + ' ' + p.y.toFixed(1);
}).join(' ')), []);
​const activeTrain = trains.find((t) => t.id === focusTrainId);
const wrapperClass = 'relative h-full min-h-[360px] w-full rounded-3xl border overflow-hidden transition-colors duration-300 ' +
(mapStyle === 'geo'
? 'border-emerald-900/40 bg-gradient-to-b from-[#0b2a34] via-[#0d3b46] to-[#082633]'
: 'border-slate-200 dark:border-slate-800 bg-gradient-to-b from-emerald-50 via-teal-50/40 to-sky-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950');
​return (
<div className={wrapperClass}>
<div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1.5">
<div className="inline-flex rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-700 p-0.5 shadow-md">
<button type="button" onClick={() => setIs3D(false)} className={'px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all ' + (!is3D ? 'bg-emerald-700 text-white' : 'text-slate-600 dark:text-slate-300')}>2D</button>
<button type="button" onClick={() => setIs3D(true)} className={'px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all ' + (is3D ? 'bg-emerald-700 text-white' : 'text-slate-600 dark:text-slate-300')}>3D</button>
</div>
<div className="inline-flex rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-700 p-0.5 shadow-md">
<button type="button" onClick={() => setMapStyle('normal')} className={'px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all ' + (mapStyle === 'normal' ? 'bg-emerald-700 text-white' : 'text-slate-600 dark:text-slate-300')}>{lang === 'bn' ? 'নরমাল' : 'Normal'}</button>
<button type="button" onClick={() => setMapStyle('geo')} className={'px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all ' + (mapStyle === 'geo' ? 'bg-emerald-700 text-white' : 'text-slate-600 dark:text-slate-300')}>{lang === 'bn' ? 'ভৌগোলিক' : 'Geo'}</button>
</div>
</div>
​<div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
<button type="button" onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.25).toFixed(2))))} className="h-9 w-9 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 shadow flex items-center justify-center"><Plus className="h-4 w-4 text-slate-800 dark:text-slate-100" /></button>
<button type="button" onClick={() => setZoom((z) => Math.max(0.9, Number((z - 0.25).toFixed(2))))} className="h-9 w-9 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 shadow flex items-center justify-center"><Minus className="h-4 w-4 text-slate-800 dark:text-slate-100" /></button>
</div>
​<div className="w-full h-full flex items-center justify-center" style={{ perspective: '1000px' }}>
<div className="w-full h-full transition-transform duration-500 ease-out" style={{ transform: is3D ? 'rotateX(36deg) rotateZ(-4deg) scale(0.92) translateY(-14px)' : 'rotateX(0deg) rotateZ(0deg) scale(1)', transformStyle: 'preserve-3d' }}>
<svg viewBox="0 0 600 680" className="w-full h-full select-none">
<defs>
<linearGradient id="bdGeoFill" x1="0%" y1="0%" x2="100%" y2="100%">
<stop offset="0%" stopColor="#1f5f3b" /><stop offset="45%" stopColor="#2d7a47" /><stop offset="78%" stopColor="#4c8c4a" /><stop offset="100%" stopColor="#1d563c" />
</linearGradient>
<linearGradient id="bdNormalFill" x1="0%" y1="0%" x2="0%" y2="100%">
<stop offset="0%" stopColor="#ecfdf5" /><stop offset="100%" stopColor="#d1fae5" />
</linearGradient>
<filter id="bd3dShadow" x="-15%" y="-15%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#020617" floodOpacity="0.45" /></filter>
</defs>
​<g transform={'translate(' + 300 * (1 - zoom) + ', ' + 340 * (1 - zoom) + ') scale(' + zoom + ')'}>
{is3D && <path d={borderPath} transform="translate(0, 14)" fill={mapStyle === 'geo' ? '#0f2f21' : '#64748b'} opacity={mapStyle === 'geo' ? 0.95 : 0.28} />}
{is3D && <path d={borderPath} transform="translate(0, 7)" fill={mapStyle === 'geo' ? '#164530' : '#94a3b8'} opacity={mapStyle === 'geo' ? 0.9 : 0.35} />}
<path d={borderPath} filter={is3D ? 'url(#bd3dShadow)' : undefined} fill={mapStyle === 'geo' ? 'url(#bdGeoFill)' : 'url(#bdNormalFill)'} stroke={mapStyle === 'geo' ? '#6ee7b7' : '#10b981'} strokeWidth="2.2" />
​{mapStyle === 'geo' && (
<g opacity="0.28">
<ellipse cx="478" cy="435" rx="34" ry="70" fill="#a37a47" transform="rotate(-12 478 435)" />
<ellipse cx="418" cy="210" rx="42" ry="22" fill="#8b7344" />
<ellipse cx="165" cy="520" rx="46" ry="30" fill="#0f3d2e" />
</g>
)}
​{riverPaths.map((d, i) => (
<path key={'rv-' + i} d={d} fill="none" stroke={mapStyle === 'geo' ? '#38bdf8' : '#7dd3fc'} strokeWidth={i === 1 ? 3.2 : 2.4} strokeLinecap="round" opacity={mapStyle === 'geo' ? 0.75 : 0.65} />
))}
​<text x="305" y="618" textAnchor="middle" className={'text-[11px] font-bold tracking-[0.2em] uppercase ' + (mapStyle === 'geo' ? 'fill-sky-300/70' : 'fill-sky-700/50')}>
{lang === 'bn' ? 'বঙ্গোপসাগর' : 'Bay of Bengal'}
</text>
​{trains.map((tr) => {
const pts = tr.stops.map((s) => stationMap[s.stationId]).filter(Boolean).map((st) => project(st.lat, st.lng)).map((p) => p.x + ',' + p.y).join(' ');
const isFocus = tr.id === focusTrainId;
return <polyline key={tr.id} points={pts} fill="none" stroke={isFocus ? '#fbbf24' : mapStyle === 'geo' ? '#e2e8f0' : '#64748b'} strokeWidth={isFocus ? 4.2 : 1.6} strokeDasharray={isFocus ? '' : '4 4'} opacity={isFocus ? 0.98 : mapStyle === 'geo' ? 0.5 : 0.45} />;
})}
​{stations.map((st) => {
const p = project(st.lat, st.lng);
return (
<g key={st.id} transform={'translate(' + p.x + ', ' + p.y + ')'}>
<circle r="3.8" className={mapStyle === 'geo' ? 'fill-white stroke-emerald-950' : 'fill-slate-800 stroke-white'} strokeWidth="1.5" />
<text x="6.5" y="3" className={'text-[8.5px] font-bold ' + (mapStyle === 'geo' ? 'fill-white' : 'fill-slate-800')} style={mapStyle === 'geo' ? { paintOrder: 'stroke', stroke: '#022c22', strokeWidth: '2.5px' } : undefined}>
{lang === 'bn' ? st.nameBn : st.nameEn.split(' ')[0]}
</text>
</g>
);
})}
​{trains.map((tr) => {
const pos = interpolateTrainPosition(tr, stationMap);
const p = project(pos.lat, pos.lng);
const isFocus = tr.id === focusTrainId;
return (
<g key={'mk-' + tr.id} transform={'translate(' + p.x + ', ' + p.y + ')'} onClick={() => onSelectTrain && onSelectTrain(tr.id)} className="cursor-pointer">
{isFocus && <circle r="16" className="fill-amber-400/30 animate-ping" />}
<circle r={isFocus ? 9.5 : 6.5} className={isFocus ? 'fill-emerald-500 stroke-white' : 'fill-amber-500 stroke-white'} strokeWidth="2.4" />
<text y="-13" textAnchor="middle" className={'text-[9.5px] font-extrabold ' + (mapStyle === 'geo' ? 'fill-amber-200' : 'fill-slate-900')} style={mapStyle === 'geo' ? { paintOrder: 'stroke', stroke: '#020617', strokeWidth: '2.5px' } : undefined}>
{'#' + tr.number}
</text>
</g>
);
})}
</g>
</svg>
</div>
</div>
​{activeTrain && (
<div className="absolute bottom-3 inset-x-3 z-20 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 p-3 shadow-lg flex items-center justify-between gap-2 text-xs">
<div>
<div className="font-extrabold text-slate-900 dark:text-white">{'#' + activeTrain.number + ' ' + (lang === 'bn' ? activeTrain.nameBn : activeTrain.nameEn)}</div>
<div className="text-[11px] text-slate-500">{(activeTrain.speedKmh > 0 ? activeTrain.speedKmh + ' km/h' : 'Stationary') + ' • ' + formatFreshness(activeTrain.lastUpdatedSecAgo, lang)}</div>
</div>
<StatusBadge status={activeTrain.status} lang={lang} size="xs" />
</div>
)}
</div>
);
}function TrainCard({ train }) {
const { lang, stationMap, setSelectedTrainId, savedTrainIds, toggleSaveTrain } = useApp();
const origin = stationMap[train.stops[0] ? train.stops[0].stationId : ''];
const lastStop = train.stops[train.stops.length - 1];
const dest = stationMap[lastStop ? lastStop.stationId : ''];
const eta = computeHonestEta(train, stationMap, lang);
const isSaved = savedTrainIds.includes(train.id);
const pct = Math.round(train.progress * 100);
​return (
<div onClick={() => setSelectedTrainId(train.id)} className="cursor-pointer rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:border-emerald-400 dark:hover:border-emerald-600 transition-all space-y-3">
<div className="flex items-start justify-between gap-2">
<div>
<div className="flex items-center gap-2">
<span className="rounded-lg bg-emerald-800 text-white font-mono text-[11px] font-bold px-2 py-0.5">{'#' + train.number}</span>
<StatusBadge status={train.status} lang={lang} size="xs" />
</div>
<h3 className="font-extrabold text-base text-slate-900 dark:text-white mt-1.5">{lang === 'bn' ? train.nameBn : train.nameEn}</h3>
<p className="text-xs text-slate-500 dark:text-slate-400">
{(origin ? (lang === 'bn' ? origin.nameBn : origin.nameEn.split(' ')[0]) : '—') + ' → ' + (dest ? (lang === 'bn' ? dest.nameBn : dest.nameEn.split(' ')[0]) : '—')}
</p>
</div>
<button type="button" onClick={(e) => { e.stopPropagation(); toggleSaveTrain(train.id); }} className={'p-2 rounded-xl border ' + (isSaved ? 'border-amber-300 bg-amber-50 text-amber-600 dark:border-amber-500/40 dark:bg-amber-950/30' : 'border-slate-200 dark:border-slate-700 text-slate-400')}>
<Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
</button>
</div>
<div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
<div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: pct + '%' }} />
</div>
<div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
<span className="font-semibold text-emerald-700 dark:text-emerald-400">{eta.label}</span>
<span>{pct + '% • ' + formatFreshness(train.lastUpdatedSecAgo, lang)}</span>
</div>
</div>
);
}
​function HomePage() {
const { lang, trains, stations, notices, setActiveTab } = useApp();
const [quickQ, setQuickQ] = useState('');
const [fromSt, setFromSt] = useState('');
const [toSt, setToSt] = useState('');
​const popularRoutes = [
{ from: 'DJP', to: 'DA', labelEn: 'Dinajpur → Dhaka', labelBn: 'দিনাজপুর → ঢাকা' },
{ from: 'DA', to: 'DJP', labelEn: 'Dhaka → Dinajpur', labelBn: 'ঢাকা → দিনাজপুর' },
{ from: 'DA', to: 'SYL', labelEn: 'Dhaka → Sylhet', labelBn: 'ঢাকা → সিলেট' },
{ from: 'DA', to: 'CGP', labelEn: 'Dhaka → Chattogram', labelBn: 'ঢাকা → চট্টগ্রাম' },
{ from: 'DA', to: 'COX', labelEn: "Dhaka → Cox's Bazar", labelBn: 'ঢাকা → কক্সবাজার' },
];
​const filtered = useMemo(() => {
const q = quickQ.trim().toLowerCase();
return trains.filter((tr) => {
const matchText = !q || tr.nameEn.toLowerCase().includes(q) || tr.nameBn.toLowerCase().includes(q) || tr.number.includes(q);
const stopIds = tr.stops.map((s) => s.stationId);
return matchText && (!fromSt || stopIds.includes(fromSt)) && (!toSt || stopIds.includes(toSt));
});
}, [trains, quickQ, fromSt, toSt]);
​const hasFilters = Boolean(quickQ || fromSt || toSt);
​return (
<div className="space-y-6">
<div className="rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 text-white p-5 sm:p-6 shadow-lg space-y-4">
<div>
<h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{lang === 'bn' ? 'আপনার ট্রেন. আপনার যাত্রা.' : 'Your train. Your journey.'}</h1>
<p className="text-emerald-100 text-xs sm:text-sm mt-1">{lang === 'bn' ? 'রুট অনুযায়ী অথবা ট্রেনের নাম/কোড দিয়ে দ্রুত খুঁজুন ও ট্র্যাক করুন।' : 'Search by route (From → To) or directly type a train name or code to track it.'}</p>
</div>
​<div className="flex items-center gap-2 bg-white text-slate-900 rounded-2xl px-3.5 py-2.5 shadow-sm">
<Search className="h-4 w-4 text-slate-400 shrink-0" />
<input type="text" value={quickQ} onChange={(e) => setQuickQ(e.target.value)} placeholder={lang === 'bn' ? 'ট্রেনের নাম বা কোড লিখুন (যেমন: 705, একতা)...' : 'Type train name or code (e.g. 705, Ekota)...'} className="flex-1 bg-transparent text-xs sm:text-sm focus:outline-none" />
{quickQ && <button type="button" onClick={() => setQuickQ('')} className="text-slate-400 hover:text-slate-600 p-1"><X className="h-4 w-4" /></button>}
<button type="button" onClick={() => setActiveTab('map')} className="rounded-xl bg-emerald-800 text-white text-xs font-bold px-3 py-1.5 shrink-0">{lang === 'bn' ? 'ম্যাপ' : 'Live Map'}</button>
</div>
​<div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
<select value={fromSt} onChange={(e) => setFromSt(e.target.value)} className="w-full rounded-2xl bg-white/95 text-slate-900 px-3.5 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none shadow-sm">
<option value="">{lang === 'bn' ? 'কোথা থেকে (From — সব স্টেশন)' : 'From (All Stations)'}</option>
{stations.map((s) => <option key={'from-' + s.id} value={s.id}>{(lang === 'bn' ? s.nameBn : s.nameEn) + ' (' + s.code + ')'}</option>)}
</select>
<select value={toSt} onChange={(e) => setToSt(e.target.value)} className="w-full rounded-2xl bg-white/95 text-slate-900 px-3.5 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none shadow-sm">
<option value="">{lang === 'bn' ? 'কোথায় যাবেন (To — সব স্টেশন)' : 'To (All Stations)'}</option>
{stations.map((s) => <option key={'to-' + s.id} value={s.id}>{(lang === 'bn' ? s.nameBn : s.nameEn) + ' (' + s.code + ')'}</option>)}
</select>
</div>
​<div className="flex flex-wrap items-center gap-1.5 pt-0.5">
<span className="text-[11px] font-bold text-emerald-100 mr-1">{lang === 'bn' ? 'জনপ্রিয় রুট:' : 'Popular:'}</span>
{popularRoutes.map((rt) => {
const active = fromSt === rt.from && toSt === rt.to;
return (
<button key={rt.from + '-' + rt.to} type="button" onClick={() => { setFromSt(rt.from); setToSt(rt.to); }} className={'rounded-full px-3 py-1 text-[11px] font-bold transition-all ' + (active ? 'bg-amber-300 text-slate-900 shadow-sm' : 'bg-white/15 hover:bg-white/25 text-white border border-white/20')}>
{lang === 'bn' ? rt.labelBn : rt.labelEn}
</button>
);
})}
{hasFilters && <button type="button" onClick={() => { setQuickQ(''); setFromSt(''); setToSt(''); }} className="rounded-full px-2.5 py-1 text-[11px] font-bold bg-rose-500/80 hover:bg-rose-500 text-white">{lang === 'bn' ? 'রিসেট' : 'Clear'}</button>}
</div>
</div>
​{notices[0] && (
<div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
<Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
<div><strong>{(lang === 'bn' ? notices[0].titleBn : notices[0].titleEn) + ': '}</strong>{lang === 'bn' ? notices[0].bodyBn : notices[0].bodyEn}</div>
</div>
)}
​<div>
<div className="flex items-center justify-between mb-3">
<h2 className="font-extrabold text-base text-slate-900 dark:text-white">
{hasFilters ? (lang === 'bn' ? 'ম্যাচিং ট্রেন (' + filtered.length + ')' : 'Matching Trains (' + filtered.length + ')') : (lang === 'bn' ? 'জনপ্রিয় ট্রেনসমূহ' : 'Featured Trains')}
</h2>
<button type="button" onClick={() => setActiveTab('search')} className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{lang === 'bn' ? 'সব দেখুন →' : 'View all →'}</button>
</div>
{filtered.length === 0 ? (
<div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center text-sm text-slate-500">{lang === 'bn' ? 'এই রুটে কোনো ট্রেন পাওয়া যায়নি। অন্য স্টেশন নির্বাচন করুন।' : 'No trains found for this route/search. Try clearing filters.'}</div>
) : (
<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">{filtered.map((tr) => <TrainCard key={tr.id} train={tr} />)}</div>
)}
</div>
</div>
);
}
​function SearchPage() {
const { lang, trains } = useApp();
const [query, setQuery] = useState('');
const [statusFilter, setStatusFilter] = useState('ALL');
​const results = useMemo(() => {
const q = query.trim().toLowerCase();
return trains.filter((tr) => (statusFilter === 'ALL' || tr.status === statusFilter) && (!q || tr.nameEn.toLowerCase().includes(q) || tr.nameBn.toLowerCase().includes(q) || tr.number.includes(q)));
}, [trains, query, statusFilter]);
​return (
<div className="space-y-4">
<h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{lang === 'bn' ? 'ট্রেন ট্র্যাকিং ও সার্চ' : 'Train Tracking & Search'}</h1>
<div className="flex flex-col sm:flex-row gap-2.5">
<div className="flex-1 flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5">
<Search className="h-4 w-4 text-slate-400" />
<input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={lang === 'bn' ? 'নাম বা নম্বর দিয়ে খুঁজুন...' : 'Search by name or number...'} className="flex-1 bg-transparent text-sm focus:outline-none" />
</div>
<select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-bold">
<option value="ALL">All Status</option><option value="COMMUNITY">COMMUNITY</option><option value="ESTIMATED">ESTIMATED</option><option value="STALE">STALE</option><option value="UNAVAILABLE">UNAVAILABLE</option>
</select>
</div>
<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">{results.map((tr) => <TrainCard key={tr.id} train={tr} />)}</div>
</div>
);
}
​function LiveMapPage() {
const { trains, lang, mapFocusTrainId, setMapFocusTrainId, setSelectedTrainId } = useApp();
const [viewMode, setViewMode] = useState('map');
​return (
<div className="space-y-4">
<div className="flex items-center justify-between gap-2">
<h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{lang === 'bn' ? 'লাইভ বোর্ড ও ম্যাপ' : 'Live Board & Corridor Map'}</h1>
<div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
<button type="button" onClick={() => setViewMode('map')} className={'rounded-lg px-3 py-1 text-xs font-bold ' + (viewMode === 'map' ? 'bg-emerald-700 text-white' : 'text-slate-500')}>Map</button>
<button type="button" onClick={() => setViewMode('list')} className={'rounded-lg px-3 py-1 text-xs font-bold ' + (viewMode === 'list' ? 'bg-emerald-700 text-white' : 'text-slate-500')}>List</button>
</div>
</div>
​{viewMode === 'map' ? (
<div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
<div className="h-[460px] lg:h-[560px]">
<BangladeshRailMap focusTrainId={mapFocusTrainId} onSelectTrain={(id) => { setMapFocusTrainId(id); setSelectedTrainId(id); }} />
</div>
<div className="space-y-2.5 max-h-[560px] overflow-y-auto">
{trains.map((tr) => (
<div key={tr.id} onClick={() => setMapFocusTrainId(tr.id)} className={'cursor-pointer rounded-2xl border p-3 transition-colors ' + (tr.id === mapFocusTrainId ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900')}>
<div className="flex items-center justify-between">
<span className="font-bold text-xs text-slate-900 dark:text-white">{'#' + tr.number + ' ' + (lang === 'bn' ? tr.nameBn : tr.nameEn)}</span>
<StatusBadge status={tr.status} lang={lang} size="xs" />
</div>
<button type="button" onClick={(e) => { e.stopPropagation(); setSelectedTrainId(tr.id); }} className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 mt-1.5">Open Details & Chat →</button>
</div>
))}
</div>
</div>
) : (
<div className="grid grid-cols-1 md:grid-cols-2 gap-4">{trains.map((tr) => <TrainCard key={tr.id} train={tr} />)}</div>
)}
</div>
);
}
​function StationDirectoryPage() {
const { stations, lang } = useApp();
return (
<div className="space-y-4">
<h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{lang === 'bn' ? 'স্টেশন ডিরেক্টরি' : 'Station Directory'}</h1>
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
{stations.map((st) => (
<div key={st.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
<div className="flex items-center justify-between">
<h3 className="font-bold text-slate-900 dark:text-white">{lang === 'bn' ? st.nameBn : st.nameEn}</h3>
<span className="font-mono text-[11px] font-bold rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5">{st.code}</span>
</div>
<div className="flex flex-wrap gap-1.5 mt-2">
{st.facilities.map((f) => <span key={f} className="text-[10px] rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 font-semibold">{f}</span>)}
</div>
</div>
))}
</div>
</div>
);
}
​function SavedJourneysPage() {
const { trains, savedTrainIds, lang } = useApp();
const saved = trains.filter((t) => savedTrainIds.includes(t.id));
return (
<div className="space-y-4">
<h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{lang === 'bn' ? 'সেভ করা যাত্রা' : 'Saved Journeys'}</h1>
{saved.length === 0 ? <p className="text-sm text-slate-500">No saved trains yet. Tap the bookmark icon on any train.</p> : (
<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">{saved.map((tr) => <TrainCard key={tr.id} train={tr} />)}</div>
)}
</div>
);
}
function ProfilePrivacyPage() {
const { lang, setLang, theme, setTheme, setActiveTab, sharingSession, setSharingSession, toast } = useApp();
const [timeFormat, setTimeFormat] = useState('12H');
const [backgroundTracking, setBackgroundTracking] = useState(true);
const [tripAlertsLeft, setTripAlertsLeft] = useState(0);
​return (
<div className="space-y-5 max-w-2xl mx-auto pb-8">
<h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">{lang === 'bn' ? 'সেটিংস' : 'Settings'}</h1>
​<div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm flex items-center gap-4">
<div className="h-16 w-16 rounded-full bg-gradient-to-br from-emerald-700 to-teal-500 text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-inner">TK</div>
<div className="min-w-0 flex-1">
<div className="font-extrabold text-lg text-slate-900 dark:text-white truncate">{lang === 'bn' ? 'রেল যাত্রী' : 'Train Khuji User'}</div>
<div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">passenger@trainkhuji.demo</div>
<span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
<span className="font-extrabold text-emerald-600">G</span>
{lang === 'bn' ? 'গুগল অ্যাকাউন্ট (ডেমো)' : 'Google account (demo)'}
</span>
</div>
</div>
​<div className="rounded-3xl bg-emerald-100/80 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 p-4 flex items-center justify-between gap-3">
<div className="flex items-center gap-3 min-w-0">
<div className="h-11 w-11 rounded-full bg-white dark:bg-slate-900 flex items-center justify-center shrink-0 shadow-sm text-emerald-800 dark:text-emerald-400"><CheckCircle2 className="h-5 w-5" /></div>
<div className="min-w-0">
<div className="font-extrabold text-sm sm:text-base text-emerald-950 dark:text-emerald-200 truncate">{lang === 'bn' ? 'ট্রেন খুঁজিকে সাপোর্ট করুন' : 'Support Train Khuji'}</div>
<div className="text-[11px] sm:text-xs text-emerald-800/80 dark:text-emerald-300/80 truncate">No ads · Faster updates · Badge</div>
</div>
</div>
<button type="button" onClick={() => toast('Support subscription is disabled in demo mode.', 'info')} className="rounded-full bg-white dark:bg-slate-900 px-4 py-2 text-xs font-extrabold text-emerald-900 dark:text-emerald-300 shadow-sm shrink-0">৳49/mo</button>
</div>
​<button type="button" onClick={() => setActiveTab('map')} className="w-full text-left rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm relative overflow-hidden group">
<div className="relative z-10 flex items-end justify-between gap-4 min-h-[104px]">
<div className="flex flex-col justify-between h-full gap-6">
<div className="font-extrabold text-base text-slate-900 dark:text-white">{lang === 'bn' ? 'আমার রেল ভ্রমণ' : 'My Rail Travels'}</div>
<div className="text-xs text-slate-500 dark:text-slate-400 max-w-[200px]">{lang === 'bn' ? 'আপনি যেসব লাইনে ভ্রমণ করেছেন তা এক ম্যাপে দেখুন।' : 'See every line you have ridden on one map.'}</div>
</div>
<span className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 group-hover:bg-emerald-700 group-hover:text-white transition-colors"><ChevronLeft className="h-4 w-4 rotate-180" /></span>
</div>
<svg viewBox="0 0 220 120" className="pointer-events-none absolute right-0 bottom-0 h-full w-48 opacity-20 dark:opacity-15">
<path d="M 10 90 Q 60 20 120 60 T 210 30" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="5 5" />
<path d="M 40 110 Q 100 70 150 95 T 210 80" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
</svg>
</button>
​<div className="space-y-2">
<div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">{lang === 'bn' ? 'সিট অ্যালার্ট' : 'Seat Alert'}</div>
<div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm flex items-center justify-between gap-3">
<div className="flex items-center gap-3.5">
<span className="text-3xl font-extrabold tabular-nums text-slate-400 dark:text-slate-500">{tripAlertsLeft}</span>
<div>
<div className="font-bold text-sm text-slate-900 dark:text-white">{lang === 'bn' ? 'ট্রিপ অ্যালার্ট বাকি' : 'trip alerts left'}</div>
<div className="text-xs text-slate-500 dark:text-slate-400">{lang === 'bn' ? 'ট্রেন নজরে রাখতে কিনুন' : 'Buy one to watch a train'}</div>
</div>
</div>
<button type="button" onClick={() => { setTripAlertsLeft((n) => n + 1); toast('Added 1 demo trip alert credit!', 'success'); }} className="rounded-full bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 shrink-0">{lang === 'bn' ? 'কিনুন' : 'Buy'}</button>
</div>
</div>
​<div className="space-y-2">
<div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">{lang === 'bn' ? 'পছন্দসমূহ' : 'Preferences'}</div>
<div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 shadow-sm overflow-hidden">
<button type="button" onClick={() => setLang((l) => (l === 'en' ? 'bn' : 'en'))} className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
<div className="flex items-center gap-3">
<span className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center"><Globe className="h-4 w-4" /></span>
<span className="font-semibold text-sm text-slate-900 dark:text-white">{lang === 'bn' ? 'ভাষা' : 'Language'}</span>
</div>
<span className="text-xs font-semibold text-slate-500">{lang === 'en' ? 'English ›' : 'বাংলা ›'}</span>
</button>
​<button type="button" onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))} className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
<div className="flex items-center gap-3">
<span className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">{theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}</span>
<span className="font-semibold text-sm text-slate-900 dark:text-white">{lang === 'bn' ? 'অ্যাপিয়ারেন্স' : 'Appearance'}</span>
</div>
<span className="text-xs font-semibold text-slate-500">{theme === 'dark' ? 'Dark ›' : 'Light ›'}</span>
</button>
​<div className="px-4 py-3.5 flex items-center justify-between gap-3">
<div className="flex items-center gap-3">
<span className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center"><Activity className="h-4 w-4" /></span>
<span className="font-semibold text-sm text-slate-900 dark:text-white">{lang === 'bn' ? 'সময়ের ফরম্যাট' : 'Time format'}</span>
</div>
<div className="inline-flex rounded-full bg-slate-100 dark:bg-slate-800 p-0.5">
{['24H', '12H'].map((fmt) => (
<button key={fmt} type="button" onClick={() => setTimeFormat(fmt)} className={'rounded-full px-3 py-1 text-[11px] font-bold transition-colors ' + (timeFormat === fmt ? 'bg-emerald-800 text-white' : 'text-slate-500 dark:text-slate-400')}>{fmt}</button>
))}
</div>
</div>
​<div className="px-4 py-3.5 flex items-center justify-between gap-3">
<div className="flex items-center gap-3">
<span className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center"><Route className="h-4 w-4" /></span>
<div>
<div className="font-semibold text-sm text-slate-900 dark:text-white">{lang === 'bn' ? 'ব্যাকগ্রাউন্ড ট্র্যাকিং' : 'Background tracking'}</div>
<div className="text-[11px] text-slate-500">Keeps working when the screen is off</div>
</div>
</div>
<button type="button" role="switch" aria-checked={backgroundTracking} onClick={() => { setBackgroundTracking((v) => !v); toast('Background tracking ' + (!backgroundTracking ? 'enabled' : 'disabled'), 'info'); }} className={'relative inline-flex h-6 w-11 items-center rounded-full transition-colors ' + (backgroundTracking ? 'bg-emerald-800' : 'bg-slate-300 dark:bg-slate-700')}>
<span className={'inline-block h-4 w-4 transform rounded-full bg-white transition-transform ' + (backgroundTracking ? 'translate-x-6' : 'translate-x-1')} />
</button>
</div>
</div>
</div>
​<div className="space-y-2">
<div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">{lang === 'bn' ? 'সাপোর্ট' : 'Support'}</div>
<div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 shadow-sm overflow-hidden">
{[
{ icon: Bookmark, tint: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40', title: 'Rate Train Khuji', sub: 'Two taps, big help' },
{ icon: Send, tint: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40', title: 'Share the app', sub: 'Help a friend catch their train' },
{ icon: Flag, tint: 'bg-sky-50 text-sky-700 dark:bg-sky-950/40', title: 'Send feedback', sub: 'Report a problem or suggest something' },
].map((item) => (
<button key={item.title} type="button" onClick={() => toast(item.title + ' (demo action)', 'info')} className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left">
<div className="flex items-center gap-3">
<span className={'h-9 w-9 rounded-xl flex items-center justify-center ' + item.tint}><item.icon className="h-4 w-4" /></span>
<div><div className="font-semibold text-sm text-slate-900 dark:text-white">{item.title}</div><div className="text-[11px] text-slate-500">{item.sub}</div></div>
</div>
<span className="text-slate-400 text-sm">›</span>
</button>
))}
</div>
</div>
​<div className="space-y-2">
<div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">{lang === 'bn' ? 'অ্যাপ সম্পর্কে' : 'About'}</div>
<div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 shadow-sm overflow-hidden">
<button type="button" onClick={() => setActiveTab('admin')} className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50">
<div className="flex items-center gap-3"><span className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center"><Train className="h-4 w-4" /></span><span className="font-semibold text-sm">About Train Khuji & MERN Repo</span></div>
<span className="text-slate-400 text-sm">›</span>
</button>
<button type="button" onClick={() => toast('Privacy policy: opt-in GPS only, zero personal location sharing.', 'info')} className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50">
<div className="flex items-center gap-3"><span className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center"><ShieldAlert className="h-4 w-4" /></span><span className="font-semibold text-sm">Privacy policy</span></div>
<span className="text-slate-400 text-sm">›</span>
</button>
<div className="px-4 py-3.5 flex items-center justify-between gap-3">
<div className="flex items-center gap-3"><span className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center"><Info className="h-4 w-4" /></span><span className="font-semibold text-sm">Version</span></div>
<span className="text-xs font-mono text-slate-500">1.6.8 (115)</span>
</div>
</div>
</div>
​<div className="space-y-2">
<div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">{lang === 'bn' ? 'অ্যাকাউন্ট' : 'Account'}</div>
<div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 shadow-sm overflow-hidden">
<button type="button" onClick={() => toast('Signed out (demo mode)', 'info')} className="w-full px-4 py-3.5 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left">
<span className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center"><ChevronLeft className="h-4 w-4" /></span>
<div><div className="font-semibold text-sm text-slate-900 dark:text-white">Sign out</div><div className="text-[11px] text-slate-500">Removes your journeys from this phone</div></div>
</button>
<button type="button" onClick={() => { if (sharingSession.active) setSharingSession({ active: false, trainId: null }); toast('Account deletion request logged (demo).', 'error'); }} className="w-full px-4 py-3.5 flex items-center gap-3 hover:bg-rose-50/50 dark:hover:bg-rose-950/20 text-left">
<span className="h-9 w-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center"><X className="h-4 w-4" /></span>
<div><div className="font-semibold text-sm text-rose-600 dark:text-rose-400">Delete account</div><div className="text-[11px] text-slate-500">Permanently removes your account and data</div></div>
</button>
</div>
</div>
</div>
);
}function SeatBookingPage() {
const { lang, trains, stations, toast } = useApp();
const [fromSt, setFromSt] = useState('DA');
const [toSt, setToSt] = useState('DJP');
const [date, setDate] = useState('2026-12-31');
const [seatClass, setSeatClass] = useState('SNIGDHA');
const [alerts, setAlerts] = useState([{ id: 'SA-1', trainNum: '705', route: 'Dhaka → Dinajpur', cls: 'SNIGDHA', date: '2026-12-31' }]);
​const classOptions = [
{ id: 'SHOVAN_CHAIR', label: 'Shovan Chair', fare: '৳495', left: 18 },
{ id: 'SNIGDHA', label: 'Snigdha (AC)', fare: '৳949', left: 6 },
{ id: 'AC_S', label: 'AC Seat', fare: '৳1,140', left: 0 },
{ id: 'AC_B', label: 'AC Berth', fare: '৳1,714', left: 2 },
];
​const handleSetAlert = (train) => {
const oObj = stations.find((s) => s.id === fromSt);
const dObj = stations.find((s) => s.id === toSt);
const route = (oObj ? oObj.nameEn.split(' ')[0] : fromSt) + ' → ' + (dObj ? dObj.nameEn.split(' ')[0] : toSt);
setAlerts((prev) => [{ id: 'SA-' + Date.now(), trainNum: train.number, route, cls: seatClass, date }, ...prev]);
toast('Seat alert created for #' + train.number + ' (' + seatClass + ')!', 'success');
};
​return (
<div className="space-y-6 pb-8">
<div>
<h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
<Ticket className="h-6 w-6 text-emerald-700 dark:text-emerald-400" />
{lang === 'bn' ? 'সিট বুকিং ও অ্যালার্ট' : 'Seat Booking & Alerts'}
</h1>
<p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{lang === 'bn' ? 'আসন প্রাপ্যতা যাচাই করুন এবং সিট খালি হলে তাৎক্ষণিক অ্যালার্ট সেট করুন (ডেমো)।' : 'Check demo seat availability and set instant alerts when seats open up.'}</p>
</div>
​<div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
<div><label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">From</label><select value={fromSt} onChange={(e) => setFromSt(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm font-medium">{stations.map((s) => <option key={s.id} value={s.id}>{lang === 'bn' ? s.nameBn : s.nameEn}</option>)}</select></div>
<div><label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">To</label><select value={toSt} onChange={(e) => setToSt(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm font-medium">{stations.map((s) => <option key={s.id} value={s.id}>{lang === 'bn' ? s.nameBn : s.nameEn}</option>)}</select></div>
<div><label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Journey Date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm font-medium" /></div>
<div><label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Class</label><select value={seatClass} onChange={(e) => setSeatClass(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm font-medium">{classOptions.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></div>
</div>
​<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
{trains.map((tr) => (
<div key={tr.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
<div className="flex items-center justify-between">
<div><span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">{'#' + tr.number}</span><h3 className="font-bold text-slate-900 dark:text-white">{lang === 'bn' ? tr.nameBn : tr.nameEn}</h3></div>
<StatusBadge status={tr.status} lang={lang} size="xs" />
</div>
<div className="grid grid-cols-2 gap-2">
{classOptions.map((cls) => (
<div key={cls.id} className={'rounded-xl border px-2.5 py-2 text-xs ' + (cls.left > 0 ? 'border-emerald-500/25 bg-emerald-50/50 dark:bg-emerald-950/20' : 'border-rose-500/20 bg-rose-50/40 dark:bg-rose-950/20')}>
<div className="font-bold text-slate-800 dark:text-slate-100 truncate">{cls.label}</div>
<div className="flex items-center justify-between mt-0.5 text-[11px]">
<span className="text-slate-500">{cls.fare}</span>
<span className={'font-bold ' + (cls.left > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400')}>{cls.left > 0 ? cls.left + ' left' : 'Full'}</span>
</div>
</div>
))}
</div>
<button type="button" onClick={() => handleSetAlert(tr)} className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs py-2.5">
<Bell className="h-3.5 w-3.5" />{lang === 'bn' ? 'সিট অ্যালার্ট সেট করুন' : 'Set Seat Alert'}
</button>
</div>
))}
</div>
​<div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
<h2 className="font-bold text-sm text-slate-900 dark:text-white">{'Active Seat Alerts (' + alerts.length + ')'}</h2>
{alerts.map((al) => (
<div key={al.id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 text-xs">
<span><strong className="text-slate-900 dark:text-white">{'#' + al.trainNum + ' • ' + al.route}</strong> <span className="text-slate-500">{al.cls + ' • ' + al.date}</span></span>
<button type="button" onClick={() => setAlerts((prev) => prev.filter((x) => x.id !== al.id))} className="text-rose-500 font-bold">Remove</button>
</div>
))}
</div>
</div>
);
}
​function AdminConsolePage() {
const { role, setRole, trains, reports, setReports, auditLogs, appendAudit, toast } = useApp();
const [subTab, setSubTab] = useState('overview');
const [selectedFilePath, setSelectedFilePath] = useState(MERN_EXPORT_FILES[0].path);
const [copiedPath, setCopiedPath] = useState(null);
const selectedMernFile = MERN_EXPORT_FILES.find((f) => f.path === selectedFilePath) || MERN_EXPORT_FILES[0];
​const statusBreakdown = useMemo(() => [
{ label: 'COMM', value: trains.filter((t) => t.status === 'COMMUNITY').length, color: '#6366f1' },
{ label: 'EST', value: trains.filter((t) => t.status === 'ESTIMATED').length, color: '#f59e0b' },
{ label: 'STALE', value: trains.filter((t) => t.status === 'STALE').length, color: '#f97316' },
{ label: 'UNAV', value: trains.filter((t) => t.status === 'UNAVAILABLE').length, color: '#94a3b8' },
], [trains]);
​const handleCopy = async (file) => {
try {
await navigator.clipboard.writeText(file.content);
setCopiedPath(file.path);
toast('Copied ' + file.path, 'success');
setTimeout(() => setCopiedPath(null), 2000);
} catch {
toast('Clipboard unavailable', 'error');
}
};
​return (
<div className="space-y-5">
<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
<h1 className="text-xl font-extrabold flex items-center gap-2"><LayoutDashboard className="h-5 w-5 text-emerald-600" />Admin Operations & MERN Hub</h1>
<select value={role} onChange={(e) => setRole(e.target.value)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold">
{Object.values(ROLE_CONFIG).map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
</select>
</div>
​<div className="flex flex-wrap gap-2">
{[
{ id: 'overview', label: 'Analytics', icon: Activity },
{ id: 'moderation', label: 'Reports (' + reports.filter((r) => r.status === 'open').length + ')', icon: Flag },
{ id: 'audit', label: 'Audit Logs', icon: Database },
{ id: 'mern', label: 'MERN Repo', icon: FolderTree },
].map((tab) => (
<button key={tab.id} type="button" onClick={() => setSubTab(tab.id)} className={'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ' + (subTab === tab.id ? 'bg-emerald-700 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700')}>
<tab.icon className="h-3.5 w-3.5" />{tab.label}
</button>
))}
</div>
​{subTab === 'overview' && (
<div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
<h3 className="font-bold text-sm mb-2">Train Status Breakdown</h3>
<MiniBarChart data={statusBreakdown} />
</div>
)}
​{subTab === 'moderation' && (
<div className="space-y-2.5">
{reports.map((rpt) => (
<div key={rpt.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-2 text-xs">
<div><div className="font-bold">{rpt.type + ' (' + rpt.trainId + ')'}</div><div className="text-slate-500 mt-0.5">{rpt.summary}</div></div>
{rpt.status === 'open' && <button type="button" onClick={() => { setReports((prev) => prev.map((x) => (x.id === rpt.id ? { ...x, status: 'resolved' } : x))); appendAudit('REPORT_RESOLVED', rpt.id, rpt.trainId); toast('Report resolved', 'success'); }} className="rounded-xl bg-emerald-700 text-white px-3 py-1.5 font-bold">Resolve</button>}
</div>
))}
</div>
)}
​{subTab === 'audit' && (
<div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
<table className="w-full text-left text-xs">
<thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase text-slate-400">
<tr><th className="px-4 py-2.5">Action</th><th className="px-4 py-2.5">Target</th><th className="px-4 py-2.5">Detail</th></tr>
</thead>
<tbody className="divide-y divide-slate-100 dark:divide-slate-800">
{auditLogs.map((l) => <tr key={l.id}><td className="px-4 py-2.5 font-mono font-bold text-emerald-600">{l.action}</td><td className="px-4 py-2.5 font-mono">{l.target}</td><td className="px-4 py-2.5">{l.detail}</td></tr>)}
</tbody>
</table>
</div>
)}
​{subTab === 'mern' && (
<div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4">
<div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1">
{MERN_EXPORT_FILES.map((file) => (
<button key={file.path} type="button" onClick={() => setSelectedFilePath(file.path)} className={'w-full text-left flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-mono ' + (file.path === selectedFilePath ? 'bg-emerald-700 text-white font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-800')}>
<FileCode2 className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{file.path}</span>
</button>
))}
</div>
<div className="rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
<div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
<span className="font-mono text-xs flex items-center gap-2"><Terminal className="h-4 w-4 text-emerald-400" />{'train-khuji/' + selectedMernFile.path}</span>
<button type="button" onClick={() => handleCopy(selectedMernFile)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold">
{copiedPath === selectedMernFile.path ? <><Check className="h-3.5 w-3.5" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy</>}
</button>
</div>
<pre className="p-4 text-xs font-mono overflow-auto max-h-[380px]"><code>{selectedMernFile.content}</code></pre>
</div>
</div>
)}
</div>
);
}function TrainDetailModal() {
const { lang, t, trains, stationMap, selectedTrainId, setSelectedTrainId, savedTrainIds, toggleSaveTrain, alertTrainIds, toggleAlertTrain, openOnMap, setReportModalTrainId } = useApp();
const [showHowInfo, setShowHowInfo] = useState(false);
const [detailTab, setDetailTab] = useState('details');
const [onTrain, setOnTrain] = useState(false);
const [chatInput, setChatInput] = useState('');
const [chatMessages, setChatMessages] = useState([
{ id: 'm1', author: 'Rudru B.', initials: 'RB', color: 'bg-rose-100 text-rose-700', badge: 'near station', time: '9:42 PM', text: 'Train kothay ekhon? Anyone inside?' },
{ id: 'm2', author: 'Doyal T.', initials: 'DT', color: 'bg-emerald-100 text-emerald-700', badge: 'on train', time: '9:54 PM', text: 'কোথায় আছেন? মাত্র জয়দেবপুর ছাড়লো।' },
{ id: 'm3', author: 'Tamim K.', initials: 'TK', color: 'bg-sky-100 text-sky-700', badge: 'on train', time: '10:38 PM', text: 'Train is moving on time near the current corridor.' },
]);
​const train = trains.find((tr) => tr.id === selectedTrainId);
if (!train) return null;
​const pos = interpolateTrainPosition(train, stationMap);
const eta = computeHonestEta(train, stationMap, lang);
const firstStop = train.stops[0];
const lastStop = train.stops[train.stops.length - 1];
const nextStopObj = train.stops[pos.nextStopIdx];
const origin = stationMap[firstStop ? firstStop.stationId : ''];
const dest = stationMap[lastStop ? lastStop.stationId : ''];
const nextSt = stationMap[nextStopObj ? nextStopObj.stationId : ''];
const originDep = firstStop && firstStop.dep !== '—' ? firstStop.dep : '10:15';
const destArr = lastStop && lastStop.arr !== '—' ? lastStop.arr : '20:30';
const progressPct = Math.round(train.progress * 100);
const isSaved = savedTrainIds.includes(train.id);
const hasAlert = alertTrainIds.includes(train.id);
const statusMeta = STATUS_META[train.status] || STATUS_META.ESTIMATED;
const sourceModelText = train.status === 'COMMUNITY' ? 'Validated from ' + train.contributors + ' passenger signal(s)' : 'Timetable elapsed-time model';
​const handleSendChat = (e) => {
e.preventDefault();
const text = chatInput.trim();
if (!text) return;
setChatMessages((prev) => [...prev, {
id: 'm-' + Date.now(), author: 'You', initials: 'YO', color: 'bg-emerald-600 text-white',
badge: onTrain ? 'on train' : 'following',
time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), text,
}]);
setChatInput('');
};
​return (
<div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4" onClick={() => setSelectedTrainId(null)}>
<div onClick={(e) => e.stopPropagation()} className="w-full sm:max-w-xl max-h-[94vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-slate-50 dark:bg-slate-950 shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 relative">
<div className="flex items-center justify-between px-4 sm:px-5 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
<button type="button" onClick={() => setSelectedTrainId(null)} className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-400">
<ChevronLeft className="h-4 w-4" /><span>{lang === 'bn' ? 'ফিরুন' : 'Back'}</span>
</button>
<div className="inline-flex items-center gap-2 rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1.5 select-none">
<span className="text-xs font-bold text-slate-700 dark:text-slate-200">{lang === 'bn' ? 'আমি ট্রেনে আছি' : "I'm on train"}</span>
<button type="button" role="switch" aria-checked={onTrain} onClick={() => setOnTrain((v) => !v)} className={'relative inline-flex h-5 w-9 items-center rounded-full transition-colors ' + (onTrain ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-600')}>
<span className={'inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ' + (onTrain ? 'translate-x-4' : 'translate-x-1')} />
</button>
</div>
</div>
​<div className="overflow-y-auto p-4 sm:p-5 pb-24 space-y-4 flex-1">
{detailTab === 'details' && (
<>
<div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
<div className="flex items-center justify-between gap-2">
<StatusBadge status={train.status} lang={lang} />
<div className="flex items-center gap-2">
<span className="text-[11px] font-medium text-slate-400">{formatFreshness(train.lastUpdatedSecAgo, lang)}</span>
<span className="rounded-full bg-slate-100 dark:bg-slate-800 font-mono text-xs font-bold px-2.5 py-0.5">{'#' + train.number}</span>
</div>
</div>
<div>
<h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">{lang === 'bn' ? train.nameBn : train.nameEn}</h2>
<p className="text-xs sm:text-sm text-slate-500 mt-1">
{formatDuration(train.durationMin, lang) + ' • ' + (origin ? (lang === 'bn' ? origin.nameBn : origin.nameEn.split(' ')[0]) : '—') + ' → ' + (dest ? (lang === 'bn' ? dest.nameBn : dest.nameEn.split(' ')[0]) : '—') + ' • ' + (train.speedKmh > 0 ? train.speedKmh + ' km/h' : 'Speed —')}
</p>
</div>
<div className="flex items-center gap-3 pt-1">
<div className="text-left shrink-0"><div className="text-base sm:text-lg font-extrabold tabular-nums">{originDep}</div><div className="text-[11px] text-slate-500">{origin ? (lang === 'bn' ? origin.nameBn : origin.nameEn.split(' ')[0]) : '—'}</div></div>
<div className="flex-1 flex flex-col items-center gap-1 min-w-[60px]">
<span className="rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 text-[10px] font-extrabold px-2 py-0.5 tabular-nums">{progressPct + '%'}</span>
<div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 relative">
<div className="h-full rounded-full bg-emerald-600 transition-all duration-500" style={{ width: progressPct + '%' }} />
<span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-3.5 rounded-full bg-emerald-600 border-2 border-white dark:border-slate-900 shadow" style={{ left: progressPct + '%' }} />
</div>
</div>
<div className="text-right shrink-0"><div className="text-base sm:text-lg font-extrabold tabular-nums">{destArr}</div><div className="text-[11px] text-slate-500">{dest ? (lang === 'bn' ? dest.nameBn : dest.nameEn.split(' ')[0]) : '—'}</div></div>
</div>
<div className="grid grid-cols-2 gap-3">
<div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 p-3">
<div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{t.nextStop}</div>
<div className="text-sm font-extrabold mt-0.5 truncate">{nextSt ? (lang === 'bn' ? nextSt.nameBn : nextSt.nameEn) : '—'}</div>
<div className="text-[11px] text-emerald-600 font-semibold mt-0.5">{eta.label}</div>
</div>
<div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 p-3">
<div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{t.confidence}</div>
<div className="text-sm font-extrabold mt-0.5 tabular-nums">{train.confidence + '%'}</div>
<div className="text-[11px] text-slate-500 mt-0.5 truncate">{sourceModelText}</div>
</div>
</div>
<div className="rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-2">
<div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{lang === 'bn' ? 'ক কোচ কোথায়?' : 'Where is Ka Coach?'}</div>
<div className="flex items-center gap-1 overflow-x-auto pb-1">
<span className="h-5 w-8 rounded-l-lg bg-emerald-200 dark:bg-emerald-900/60 border border-emerald-400/50 shrink-0" />
<span className="h-5 w-7 rounded bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 shrink-0" />
<span className="h-5 w-7 rounded bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 shrink-0" />
<span className="h-5 w-7 rounded bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 shrink-0" />
<span className="h-5 w-9 rounded bg-emerald-700 text-white text-[10px] font-bold flex items-center justify-center shrink-0">ক</span>
</div>
</div>
<div className="flex flex-wrap gap-2">
<button type="button" onClick={() => toggleSaveTrain(train.id)} className={'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ' + (isSaved ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-slate-200 dark:border-slate-700')}><Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />{isSaved ? t.savedLabel : t.save}</button>
<button type="button" onClick={() => toggleAlertTrain(train.id)} className={'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ' + (hasAlert ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-slate-200 dark:border-slate-700')}><Bell className="h-3.5 w-3.5" />{hasAlert ? 'Alerts On' : 'Alerts Off'}</button>
<button type="button" onClick={() => setReportModalTrainId(train.id)} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 px-3 py-1.5 text-xs font-bold"><Flag className="h-3.5 w-3.5" />{t.reportIssue}</button>
<button type="button" onClick={() => setShowHowInfo((v) => !v)} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold"><Info className="h-3.5 w-3.5 text-emerald-600" />How do we know?</button>
</div>
{showHowInfo && <div className="rounded-xl border border-emerald-500/25 bg-emerald-50/70 dark:bg-emerald-950/25 p-3 text-xs">{statusMeta.descEn}</div>}
</div>
​<div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
<div className="flex items-start justify-between gap-3">
<h3 className="font-extrabold text-base text-slate-900 dark:text-white">{t.scheduleTimeline}</h3>
<span className="rounded-xl bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[10px] font-medium text-slate-500">Platform: unverified</span>
</div>
<div className="space-y-3">
{train.stops.map((stop, idx) => {
const st = stationMap[stop.stationId];
const isCurrentSeg = idx === pos.prevStopIdx;
const isPassed = idx < pos.prevStopIdx;
const isLast = idx === train.stops.length - 1;
return (
<div key={stop.stationId + '-' + idx} className="relative flex items-stretch gap-3.5">
<div className="flex flex-col items-center shrink-0">
<span className={'flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold border-2 ' + (isCurrentSeg ? 'bg-emerald-800 border-emerald-800 text-white' : isPassed ? 'bg-white dark:bg-slate-900 border-emerald-700 text-emerald-800' : 'bg-white dark:bg-slate-900 border-slate-300 text-slate-400')}>{idx + 1}</span>
{!isLast && <span className={'w-[2px] flex-1 my-1 ' + (isPassed ? 'bg-emerald-700' : 'bg-slate-200 dark:bg-slate-700')} />}
</div>
<div className={'flex-1 rounded-2xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ' + (isCurrentSeg ? 'border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20' : 'border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40')}>
<div>
<div className="flex flex-wrap items-center gap-2">
<span className="font-bold text-sm">{st ? (lang === 'bn' ? st.nameBn : st.nameEn) : stop.stationId}</span>
{isCurrentSeg && <span className="rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 text-[10px] font-bold">≈ Current Segment</span>}
</div>
<div className="text-[11px] text-slate-500 mt-0.5">{'Halt: ' + getHaltText(stop.arr, stop.dep) + ' • Dist: ' + stop.km + ' km'}</div>
</div>
<div className="flex items-center gap-3 text-xs font-mono tabular-nums shrink-0">
<span className="text-slate-400">Arr <strong className="text-slate-800 dark:text-slate-100">{stop.arr}</strong></span>
<span className="text-slate-400">Dep <strong className="text-slate-800 dark:text-slate-100">{stop.dep}</strong></span>
</div>
</div>
</div>
);
})}
</div>
</div>
</>
)}
​{detailTab === 'map' && (
<div className="space-y-3">
<div className="flex items-center justify-between">
<h3 className="font-extrabold text-sm">{'Live Corridor Map — #' + train.number}</h3>
<button type="button" onClick={() => openOnMap(train.id)} className="text-xs font-bold text-emerald-700">Open Fullscreen →</button>
</div>
<div className="h-[440px]"><BangladeshRailMap focusTrainId={train.id} onSelectTrain={(id) => setSelectedTrainId(id)} /></div>
</div>
)}
​{detailTab === 'chat' && (
<div className="space-y-3">
<div className="rounded-2xl border border-emerald-500/25 bg-emerald-50/60 dark:bg-emerald-950/20 px-3.5 py-2.5 text-xs">
<strong>Passenger Verification Chat</strong> {'— Ask fellow travellers whether #' + train.number + ' has actually arrived or departed.'}
</div>
<div className="space-y-3 min-h-[250px]">
{chatMessages.map((msg) => (
<div key={msg.id} className="flex items-start gap-2.5">
<div className={'h-8 w-8 rounded-full flex items-center justify-center text-[11px] font-extrabold shrink-0 ' + msg.color}>{msg.initials}</div>
<div className="flex-1 min-w-0">
<div className="flex items-center gap-2 text-[11px]"><span className="font-bold">{msg.author}</span><span className="rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 text-[9px] font-semibold">{msg.badge}</span><span className="text-slate-400">{msg.time}</span></div>
<div className="mt-1 inline-block rounded-2xl rounded-tl-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs shadow-sm">{msg.text}</div>
</div>
</div>
))}
</div>
<form onSubmit={handleSendChat} className="flex items-center gap-2 pt-2">
<input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Share an update or ask location..." className="flex-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600" />
<button type="submit" className="rounded-full bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 inline-flex items-center gap-1"><Send className="h-3.5 w-3.5" /> Send</button>
</form>
</div>
)}
</div>
​<div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 shadow-xl px-1.5 py-1.5">
{[
{ id: 'details', label: lang === 'bn' ? 'বিস্তারিত' : 'Details', icon: List },
{ id: 'map', label: lang === 'bn' ? 'ম্যাপ' : 'Map', icon: Map },
{ id: 'chat', label: lang === 'bn' ? 'চ্যাট' : 'Chat', icon: Bell },
].map((tab) => (
<button key={tab.id} type="button" onClick={() => setDetailTab(tab.id)} className={'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ' + (detailTab === tab.id ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300')}>
<tab.icon className="h-3.5 w-3.5" /><span>{tab.label}</span>
</button>
))}
</div>
</div>
</div>
);
}
​function ReportIssueModal() {
const { reportModalTrainId, setReportModalTrainId, setReports, appendAudit, toast } = useApp();
const [type, setType] = useState('Schedule Mismatch');
const [summary, setSummary] = useState('');
if (!reportModalTrainId) return null;
​const submit = (e) => {
e.preventDefault();
if (!summary.trim()) { toast('Please describe the issue briefly.', 'error'); return; }
setReports((prev) => [{ id: 'RPT-' + Date.now(), type, trainId: reportModalTrainId, summary: summary.trim(), status: 'open', reporter: 'current_user' }, ...prev]);
appendAudit('ISSUE_REPORTED', reportModalTrainId, summary.trim());
setSummary('');
setReportModalTrainId(null);
toast('Issue submitted for review.', 'success');
};
​return (
<div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4" onClick={() => setReportModalTrainId(null)}>
<form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-4">
<div className="flex items-center justify-between"><h3 className="font-bold text-sm">{'Report Issue (' + reportModalTrainId + ')'}</h3><button type="button" onClick={() => setReportModalTrainId(null)}><X className="h-4 w-4" /></button></div>
<select value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"><option>Schedule Mismatch</option><option>Wrong Station Stop</option><option>Suspicious Signal</option></select>
<textarea rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Describe the issue..." className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
<div className="flex justify-end gap-2">
<button type="button" onClick={() => setReportModalTrainId(null)} className="rounded-xl border px-4 py-2 text-xs font-semibold">Cancel</button>
<button type="submit" className="rounded-xl bg-emerald-700 text-white px-4 py-2 text-xs font-bold">Submit</button>
</div>
</form>
</div>
);
}function AppShell() {
const { lang, setLang, t, theme, setTheme, activeTab, setActiveTab, bannerDismissed, setBannerDismissed, notifications, notifOpen, setNotifOpen, setNotifications } = useApp();
const unreadCount = notifications.filter((n) => !n.read).length;
​const desktopNav = [
{ id: 'home', label: lang === 'bn' ? 'হোম' : 'Home', icon: Train },
{ id: 'search', label: lang === 'bn' ? 'ট্র্যাকিং' : 'Tracking', icon: Route },
{ id: 'map', label: lang === 'bn' ? 'লাইভ বোর্ড' : 'Live Board', icon: MonitorPlay },
{ id: 'seats', label: lang === 'bn' ? 'সিট অ্যালার্ট' : 'Seat Alert', icon: Ticket },
{ id: 'stations', label: t.nav.stations, icon: Building2 },
{ id: 'saved', label: t.nav.saved, icon: Bookmark },
{ id: 'profile', label: lang === 'bn' ? 'সেটিংস' : 'Settings', icon: Settings },
{ id: 'admin', label: t.nav.admin, icon: LayoutDashboard },
];
​const mobileNav = [
{ id: 'home', label: lang === 'bn' ? 'হোম' : 'Home', icon: Train },
{ id: 'search', label: lang === 'bn' ? 'ট্র্যাকিং' : 'Tracking', icon: Route },
{ id: 'map', label: lang === 'bn' ? 'লাইভ বোর্ড' : 'Live Board', icon: MonitorPlay },
{ id: 'seats', label: lang === 'bn' ? 'সিট অ্যালার্ট' : 'Seat Alert', icon: Ticket },
{ id: 'profile', label: lang === 'bn' ? 'সেটিংস' : 'Settings', icon: Settings },
];
​const renderPage = () => {
switch (activeTab) {
case 'home': return <HomePage />;
case 'search': return <SearchPage />;
case 'map': return <LiveMapPage />;
case 'seats': return <SeatBookingPage />;
case 'stations': return <StationDirectoryPage />;
case 'saved': return <SavedJourneysPage />;
case 'profile': return <ProfilePrivacyPage />;
case 'admin': return <AdminConsolePage />;
default: return <HomePage />;
}
};
​return (
<div className="min-h-screen w-full overflow-x-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
<aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 z-30">
<div className="flex items-center gap-3 px-5 h-16 border-b border-slate-100 dark:border-slate-800">
<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white"><Train className="h-5 w-5" /></div>
<div><div className="font-extrabold text-base leading-none">{t.appName}</div><div className="text-[10px] text-slate-400 mt-1">Bangladesh Railway</div></div>
</div>
<nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
{desktopNav.map((item) => (
<button key={item.id} type="button" onClick={() => setActiveTab(item.id)} className={'w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ' + (activeTab === item.id ? 'bg-emerald-700 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800')}>
<item.icon className="h-4 w-4" /><span>{item.label}</span>
</button>
))}
</nav>
</aside>
​<div className="flex-1 flex flex-col min-w-0 lg:pl-64">
<header className="sticky top-0 z-20 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur px-4 sm:px-6 flex items-center justify-between gap-2">
<div className="flex items-center gap-2.5">
<div className="flex lg:hidden h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white"><Train className="h-5 w-5" /></div>
<span className="font-extrabold text-base text-emerald-800 dark:text-emerald-400">{t.appName}</span>
</div>
<div className="flex items-center gap-2">
<button type="button" onClick={() => setLang((l) => (l === 'en' ? 'bn' : 'en'))} className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold"><Globe className="h-3.5 w-3.5 text-emerald-700" />{lang === 'en' ? 'বাংলা' : 'EN'}</button>
<button type="button" onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))} className="h-9 w-9 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center">{theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}</button>
<button type="button" onClick={() => setNotifOpen(true)} className="relative h-9 w-9 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center">
<Bell className="h-4 w-4" />
{unreadCount > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-rose-500 text-[9px] font-bold text-white flex items-center justify-center">{unreadCount}</span>}
</button>
</div>
</header>
​{!bannerDismissed && (
<div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/60 px-4 py-2 flex items-center justify-between gap-2 text-[11px] text-amber-900 dark:text-amber-200">
<span className="flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" /> {t.demoBanner}</span>
<button type="button" onClick={() => setBannerDismissed(true)}><X className="h-3.5 w-3.5" /></button>
</div>
)}
​<main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-8">{renderPage()}</main>
</div>
​<nav className="fixed bottom-0 inset-x-0 z-30 lg:hidden border-t border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg px-2 pt-2 pb-2">
<div className="grid grid-cols-5 gap-1 max-w-lg mx-auto">
{mobileNav.map((item) => {
const active = activeTab === item.id;
return (
<button key={item.id} type="button" onClick={() => setActiveTab(item.id)} className="flex flex-col items-center justify-center py-0.5">
<span className={'flex items-center justify-center rounded-full px-4 py-1.5 transition-all ' + (active ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400')}><item.icon className="h-5 w-5" /></span>
<span className={'text-[10px] mt-1 truncate ' + (active ? 'font-extrabold text-slate-900 dark:text-white' : 'font-semibold text-slate-600 dark:text-slate-400')}>{item.label}</span>
</button>
);
})}
</div>
<div className="mx-auto mt-2 h-1 w-28 rounded-full bg-slate-400/60 dark:bg-slate-600" />
</nav>
​{notifOpen && (
<div className="fixed inset-0 z-[60] flex justify-end bg-slate-950/40" onClick={() => setNotifOpen(false)}>
<div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm h-full bg-white dark:bg-slate-900 p-4 space-y-3 shadow-2xl">
<div className="flex items-center justify-between border-b pb-3"><h3 className="font-bold flex items-center gap-2"><Bell className="h-4 w-4 text-emerald-600" /> {t.saved.alerts}</h3><button type="button" onClick={() => setNotifOpen(false)}><X className="h-4 w-4" /></button></div>
{notifications.map((nf) => (
<div key={nf.id} onClick={() => setNotifications((prev) => prev.map((x) => (x.id === nf.id ? { ...x, read: true } : x)))} className="cursor-pointer rounded-xl border border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-950/20 p-3 text-xs">
<div className="font-bold">{lang === 'bn' ? nf.titleBn : nf.titleEn}</div>
<p className="text-slate-600 dark:text-slate-300 mt-1">{lang === 'bn' ? nf.bodyBn : nf.bodyEn}</p>
</div>
))}
</div>
</div>
)}
​<TrainDetailModal />
<ReportIssueModal />
<ToastStack />
</div>
);
}
​class ErrorBoundary extends React.Component {
constructor(props) {
super(props);
this.state = { hasError: false, message: '' };
}
static getDerivedStateFromError(error) {
return { hasError: true, message: (error && error.message) || 'Unexpected rendering error' };
}
render() {
if (this.state.hasError) {
return (
<div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-6">
<div className="max-w-md rounded-2xl border border-rose-500/40 bg-slate-900 p-6 text-center space-y-3">
<AlertTriangle className="h-10 w-10 text-rose-500 mx-auto" />
<h2 className="font-bold text-lg">Something went wrong</h2>
<p className="text-xs text-slate-400">{this.state.message}</p>
<button type="button" onClick={() => window.location.reload()} className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold">Reload Train Khuji</button>
</div>
</div>
);
}
return this.props.children;
}
}
​export default function App() {
return (
<ErrorBoundary>
<AppProvider>
<AppShell />
</AppProvider>
</ErrorBoundary>
);
}
