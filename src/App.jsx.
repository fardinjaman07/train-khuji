```react
import React, { useState, useEffect, useMemo, useCallback, createContext, useContext } from 'react';
import {
  Train,
  Search,
  Map,
  Bookmark,
  Bell,
  ShieldAlert,
  AlertTriangle,
  Info,
  CheckCircle2,
  ChevronLeft,
  X,
  Plus,
  Minus,
  Activity,
  Database,
  FileCode2,
  FolderTree,
  Copy,
  Check,
  Sun,
  Moon,
  Globe,
  Flag,
  List,
  LayoutDashboard,
  Terminal,
  Building2,
  Settings,
  Ticket,
  Route,
  MonitorPlay,
  Send,
} from 'lucide-react';

/* ============================================================================
 * SECTION 1: CONSTANTS, STATUS METADATA, ROLES & SEED DATA
 * ========================================================================== */

const STATUS_META = {
  LIVE: {
    labelEn: 'LIVE',
    labelBn: 'লাইভ',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
    descEn: 'Verified direct GPS feed from an authorized railway source.',
  },
  COMMUNITY: {
    labelEn: 'COMMUNITY',
    labelBn: 'কমিউনিটি',
    dot: 'bg-indigo-500',
    pill: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800',
    descEn: 'Aggregated and validated from consenting passengers on board.',
  },
  ESTIMATED: {
    labelEn: 'ESTIMATED',
    labelBn: 'আনুমানিক',
    dot: 'bg-amber-500',
    pill: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
    descEn: 'Modelled from the official timetable and elapsed travel time.',
  },
  STALE: {
    labelEn: 'STALE',
    labelBn: 'পুরানো',
    dot: 'bg-orange-500',
    pill: 'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800',
    descEn: 'Last update is too old to rely on as the current location.',
  },
  UNAVAILABLE: {
    labelEn: 'UNAVAILABLE',
    labelBn: 'অপ্রাপ্য',
    dot: 'bg-slate-400',
    pill: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    descEn: 'No usable position signal is currently available.',
  },
};

const ROLE_CONFIG = {
  super_admin: {
    id: 'super_admin',
    label: 'Super Admin',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    canAdmin: true,
    canEditRef: true,
    canModerate: true,
  },
  data_admin: {
    id: 'data_admin',
    label: 'Data Admin',
    badge: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
    canAdmin: true,
    canEditRef: true,
    canModerate: false,
  },
  moderator: {
    id: 'moderator',
    label: 'Moderator',
    badge: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300',
    canAdmin: true,
    canEditRef: false,
    canModerate: true,
  },
  passenger: {
    id: 'passenger',
    label: 'Passenger',
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    canAdmin: false,
    canEditRef: false,
    canModerate: false,
  },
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
    id: 'TR-705',
    number: '705',
    nameEn: 'Ekota Express',
    nameBn: 'একতা এক্সপ্রেস',
    type: 'Intercity',
    offDayEn: 'Daily',
    offDayBn: 'প্রতিদিন',
    distanceKm: 523,
    durationMin: 595,
    status: 'ESTIMATED',
    confidence: 68,
    contributors: 4,
    speedKmh: 62,
    progress: 0.56,
    direction: 1,
    lastUpdatedSecAgo: 42,
    active: true,
    stops: [
      { stationId: 'DA', arr: '—', dep: '10:15', km: 0 },
      { stationId: 'DAZ', arr: '10:38', dep: '10:43', km: 17 },
      { stationId: 'JBP', arr: '11:05', dep: '11:08', km: 35 },
      { stationId: 'TGL', arr: '12:12', dep: '12:14', km: 109 },
      { stationId: 'STR', arr: '15:18', dep: '15:23', km: 288 },
      { stationId: 'PBT', arr: '17:42', dep: '17:52', km: 416 },
      { stationId: 'CBR', arr: '18:08', dep: '18:10', km: 432 },
      { stationId: 'DJP', arr: '18:28', dep: '18:33', km: 448 },
      { stationId: 'PGR', arr: '20:10', dep: '—', km: 523 },
    ],
  },
  {
    id: 'TR-777',
    number: '777',
    nameEn: 'Haor Express',
    nameBn: 'হাওর এক্সপ্রেস',
    type: 'Intercity',
    offDayEn: 'Wednesday',
    offDayBn: 'বুধবার',
    distanceKm: 210,
    durationMin: 355,
    status: 'COMMUNITY',
    confidence: 82,
    contributors: 7,
    speedKmh: 67,
    progress: 0.34,
    direction: 1,
    lastUpdatedSecAgo: 18,
    active: true,
    stops: [
      { stationId: 'DA', arr: '—', dep: '22:15', km: 0 },
      { stationId: 'DAZ', arr: '22:43', dep: '22:48', km: 17 },
      { stationId: 'JBP', arr: '23:10', dep: '23:14', km: 33 },
      { stationId: 'GAF', arr: '00:29', dep: '00:33', km: 86 },
      { stationId: 'MYN', arr: '01:35', dep: '01:54', km: 123 },
      { stationId: 'MHG', arr: '04:10', dep: '—', km: 210 },
    ],
  },
  {
    id: 'TR-757',
    number: '757',
    nameEn: 'Drutojan Express',
    nameBn: 'দ্রুতযান এক্সপ্রেস',
    type: 'Intercity',
    offDayEn: 'Daily',
    offDayBn: 'প্রতিদিন',
    distanceKm: 523,
    durationMin: 615,
    status: 'COMMUNITY',
    confidence: 86,
    contributors: 9,
    speedKmh: 64,
    progress: 0.71,
    direction: 1,
    lastUpdatedSecAgo: 12,
    active: true,
    stops: [
      { stationId: 'DA', arr: '—', dep: '20:00', km: 0 },
      { stationId: 'DAZ', arr: '20:25', dep: '20:30', km: 17 },
      { stationId: 'STR', arr: '01:10', dep: '01:15', km: 288 },
      { stationId: 'PBT', arr: '03:20', dep: '03:30', km: 416 },
      { stationId: 'CBR', arr: '03:46', dep: '03:48', km: 432 },
      { stationId: 'DJP', arr: '04:08', dep: '04:13', km: 448 },
      { stationId: 'PGR', arr: '06:15', dep: '—', km: 523 },
    ],
  },
  {
    id: 'TR-813',
    number: '813',
    nameEn: "Cox's Bazar Express",
    nameBn: 'কক্সবাজার এক্সপ্রেস',
    type: 'Intercity',
    offDayEn: 'Monday',
    offDayBn: 'সোমবার',
    distanceKm: 445,
    durationMin: 500,
    status: 'ESTIMATED',
    confidence: 74,
    contributors: 3,
    speedKmh: 72,
    progress: 0.45,
    direction: 1,
    lastUpdatedSecAgo: 65,
    active: true,
    stops: [
      { stationId: 'DA', arr: '—', dep: '22:30', km: 0 },
      { stationId: 'DAZ', arr: '22:55', dep: '23:00', km: 17 },
      { stationId: 'CGP', arr: '03:40', dep: '04:00', km: 346 },
      { stationId: 'COX', arr: '06:50', dep: '—', km: 445 },
    ],
  },
  {
    id: 'TR-753',
    number: '753',
    nameEn: 'Silkcity Express',
    nameBn: 'সিল্কসিটি এক্সপ্রেস',
    type: 'Intercity',
    offDayEn: 'Sunday',
    offDayBn: 'রবিবার',
    distanceKm: 343,
    durationMin: 350,
    status: 'STALE',
    confidence: 38,
    contributors: 1,
    speedKmh: 0,
    progress: 0.62,
    direction: 1,
    lastUpdatedSecAgo: 1240,
    active: true,
    stops: [
      { stationId: 'DA', arr: '—', dep: '14:30', km: 0 },
      { stationId: 'DAZ', arr: '14:55', dep: '15:00', km: 17 },
      { stationId: 'TGL', arr: '16:10', dep: '16:12', km: 109 },
      { stationId: 'RAJ', arr: '20:20', dep: '—', km: 343 },
    ],
  },
  {
    id: 'TR-709',
    number: '709',
    nameEn: 'Parabat Express',
    nameBn: 'পারাবত এক্সপ্রেস',
    type: 'Intercity',
    offDayEn: 'Tuesday',
    offDayBn: 'মঙ্গলবার',
    distanceKm: 319,
    durationMin: 390,
    status: 'UNAVAILABLE',
    confidence: 0,
    contributors: 0,
    speedKmh: 0,
    progress: 0.15,
    direction: 1,
    lastUpdatedSecAgo: 3600,
    active: true,
    stops: [
      { stationId: 'DA', arr: '—', dep: '06:20', km: 0 },
      { stationId: 'DAZ', arr: '06:42', dep: '06:47', km: 17 },
      { stationId: 'SYL', arr: '12:50', dep: '—', km: 319 },
    ],
  },
];

const MERN_EXPORT_FILES = [
  {
    path: 'server/package.json',
    content: `{
  "name": "train-khuji-server",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "seed": "node seed.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "mongoose": "^8.5.1",
    "socket.io": "^4.8.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.4"
  }
}`,
  },
  {
    path: 'server/.env.example',
    content: `PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/train_khuji
CLIENT_ORIGIN=http://localhost:5173`,
  },
  {
    path: 'server/models/Station.js',
    content: `const mongoose = require('mongoose');

const stationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true },
  nameEn: { type: String, required: true },
  nameBn: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  facilities: [{ type: String }],
});

module.exports = mongoose.model('Station', stationSchema);`,
  },
  {
    path: 'server/models/Train.js',
    content: `const mongoose = require('mongoose');

const stopSchema = new mongoose.Schema({
  stationId: { type: String, required: true },
  arr: { type: String, default: '—' },
  dep: { type: String, default: '—' },
  km: { type: Number, required: true },
});

const trainSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    number: { type: String, required: true, unique: true },
    nameEn: { type: String, required: true },
    nameBn: { type: String, required: true },
    type: { type: String, default: 'Intercity' },
    offDayEn: String,
    offDayBn: String,
    distanceKm: Number,
    durationMin: Number,
    status: {
      type: String,
      enum: ['LIVE', 'COMMUNITY', 'ESTIMATED', 'STALE', 'UNAVAILABLE'],
      default: 'ESTIMATED',
    },
    confidence: { type: Number, default: 60 },
    contributors: { type: Number, default: 0 },
    speedKmh: { type: Number, default: 0 },
    progress: { type: Number, default: 0 },
    direction: { type: Number, default: 1 },
    stops: [stopSchema],
    active: { type: Boolean, default: true },
    lastUpdatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Train', trainSchema);`,
  },
  {
    path: 'server/models/ChatMessage.js',
    content: `const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema(
  {
    trainId: { type: String, required: true, index: true },
    author: { type: String, required: true },
    badge: {
      type: String,
      enum: ['on train', 'near station', 'following'],
      default: 'following',
    },
    text: { type: String, required: true, maxlength: 500 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ChatMessage', chatMessageSchema);`,
  },
  {
    path: 'server/seed.js',
    content: `require('dotenv').config();
const mongoose = require('mongoose');
const Station = require('./models/Station');
const Train = require('./models/Train');

const STATIONS = [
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

const TRAINS = [
  {
    id: 'TR-705', number: '705', nameEn: 'Ekota Express', nameBn: 'একতা এক্সপ্রেস',
    type: 'Intercity', offDayEn: 'Daily', offDayBn: 'প্রতিদিন',
    distanceKm: 523, durationMin: 595, status: 'ESTIMATED', confidence: 68, contributors: 4,
    speedKmh: 62, progress: 0.56, direction: 1,
    stops: [
      { stationId: 'DA', arr: '—', dep: '10:15', km: 0 },
      { stationId: 'DAZ', arr: '10:38', dep: '10:43', km: 17 },
      { stationId: 'JBP', arr: '11:05', dep: '11:08', km: 35 },
      { stationId: 'TGL', arr: '12:12', dep: '12:14', km: 109 },
      { stationId: 'STR', arr: '15:18', dep: '15:23', km: 288 },
      { stationId: 'PBT', arr: '17:42', dep: '17:52', km: 416 },
      { stationId: 'CBR', arr: '18:08', dep: '18:10', km: 432 },
      { stationId: 'DJP', arr: '18:28', dep: '18:33', km: 448 },
      { stationId: 'PGR', arr: '20:10', dep: '—', km: 523 },
    ],
  },
  {
    id: 'TR-777', number: '777', nameEn: 'Haor Express', nameBn: 'হাওর এক্সপ্রেস',
    type: 'Intercity', offDayEn: 'Wednesday', offDayBn: 'বুধবার',
    distanceKm: 210, durationMin: 355, status: 'COMMUNITY', confidence: 82, contributors: 7,
    speedKmh: 67, progress: 0.34, direction: 1,
    stops: [
      { stationId: 'DA', arr: '—', dep: '22:15', km: 0 },
      { stationId: 'DAZ', arr: '22:43', dep: '22:48', km: 17 },
      { stationId: 'JBP', arr: '23:10', dep: '23:14', km: 33 },
      { stationId: 'GAF', arr: '00:29', dep: '00:33', km: 86 },
      { stationId: 'MYN', arr: '01:35', dep: '01:54', km: 123 },
      { stationId: 'MHG', arr: '04:10', dep: '—', km: 210 },
    ],
  },
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  await Station.deleteMany({});
  await Train.deleteMany({});
  await Station.insertMany(STATIONS);
  await Train.insertMany(TRAINS);
  console.log('Seeded', STATIONS.length, 'stations and', TRAINS.length, 'trains');
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});`,
  },
  {
    path: 'server/server.js',
    content: `const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const Train = require('./models/Train');
const Station = require('./models/Station');
const ChatMessage = require('./models/ChatMessage');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_ORIGIN || '*' },
});

app.use(cors());
app.use(express.json());

// Connect MongoDB
if (process.env.MONGO_URI) {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch((err) => console.error('MongoDB connection error:', err));
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'train-khuji-api', db: mongoose.connection.readyState === 1 });
});

// Stations
app.get('/api/stations', async (req, res) => {
  const stations = await Station.find().sort({ nameEn: 1 }).lean();
  res.json(stations);
});

// Trains with search & From->To filtering
app.get('/api/trains', async (req, res) => {
  const { q, from, to } = req.query;
  let trains = await Train.find({ active: true }).lean();
  if (q) {
    const s = q.toLowerCase();
    trains = trains.filter(
      (t) =>
        t.nameEn.toLowerCase().includes(s) ||
        t.nameBn.includes(s) ||
        t.number.includes(s)
    );
  }
  if (from) trains = trains.filter((t) => t.stops.some((st) => st.stationId === from));
  if (to) trains = trains.filter((t) => t.stops.some((st) => st.stationId === to));
  res.json(trains);
});

// Train chat history
app.get('/api/trains/:trainId/chat', async (req, res) => {
  const messages = await ChatMessage.find({ trainId: req.params.trainId })
    .sort({ createdAt: 1 })
    .limit(100)
    .lean();
  res.json(messages);
});

// Socket.IO Real-time Gateway
io.on('connection', (socket) => {
  socket.on('subscribe:train', (trainId) => socket.join('train:' + trainId));

  socket.on('chat:send', async ({ trainId, author, badge, text }) => {
    if (!te
