# Offline Notes App — Weekly Checkpoint 02

A Progressive Web App (PWA) built with **React + Vite** that allows users to add and view notes, even when offline.

## Features
- ✅ Add Notes (stored in IndexedDB)
- ✅ View All Notes
- ✅ Works Offline (Service Worker + Cache API)
- ✅ PWA Installable

## Project Structure

```
notes-app/
├── public/
│   └── service-worker.js     # Manual service worker for caching
├── src/
│   ├── db.js                 # IndexedDB: openDB, addNote, getAllNotes
│   ├── App.jsx               # Main React UI component
│   ├── App.css               # Styling
│   ├── main.jsx              # Entry point + SW registration
│   └── index.css             # Global styles
├── vite.config.js            # Vite + PWA plugin configuration
├── index.html                # Root HTML
└── package.json              # Dependencies
```

## Setup Instructions

### 1. Install Node.js (v18+)
Download from https://nodejs.org

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
```
Open http://localhost:5173

### 4. Build for Production (activates Service Worker)
```bash
npm run build
npm run preview
```
Open http://localhost:4173

### 5. Test Offline Mode
1. Open DevTools → Application tab
2. Check IndexedDB → NotesDB → notes
3. Check Cache Storage
4. Network tab → Offline checkbox → Refresh page

## Technologies Used
- React 18 + Vite 5
- IndexedDB (via native browser API)
- Service Worker (Cache API)
- vite-plugin-pwa (Workbox)
