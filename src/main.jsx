// main.jsx
// Entry point of the React application.
// Mounts the App component and registers the Service Worker for PWA support.

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

// ─── Mount React App ─────────────────────────────────────────────────────────
// Find the root <div id="root"> in index.html and render our App inside it
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// ─── Register Service Worker ──────────────────────────────────────────────────
// Service workers only work in production builds (not in dev mode).
// 'serviceWorker' in navigator checks if the browser supports SW.
if ('serviceWorker' in navigator) {
  // Wait until the page is fully loaded before registering
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js') // Path to our service-worker.js in /public
      .then((registration) => {
        console.log('[SW] Service Worker registered successfully:', registration.scope);
      })
      .catch((error) => {
        console.error('[SW] Service Worker registration failed:', error);
      });
  });
}
