// App.jsx
// Main React component for the Offline Notes App.
// Handles UI rendering, user input, and calls IndexedDB functions.

import { useState, useEffect } from 'react';
import { addNote, getAllNotes } from './db';
import './App.css';

// ─── App Component ────────────────────────────────────────────────────────────
function App() {
  // ── State variables ──
  const [noteText, setNoteText] = useState('');       // Current text in the input box
  const [notes, setNotes] = useState([]);             // Array of all saved notes
  const [isLoading, setIsLoading] = useState(false);  // Loading state while saving
  const [isOnline, setIsOnline] = useState(navigator.onLine); // Online/offline status
  const [message, setMessage] = useState('');         // Success/error message to show user

  // ── useEffect: Load all notes when component mounts ──
  useEffect(() => {
    loadNotes();

    // Listen for online/offline status changes
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Cleanup listeners on unmount
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // ── loadNotes: Fetch all notes from IndexedDB ──
  const loadNotes = async () => {
    try {
      const allNotes = await getAllNotes(); // Call getAllNotes from db.js
      setNotes(allNotes);
    } catch (error) {
      console.error('Failed to load notes:', error);
      showMessage('Failed to load notes. Please refresh.', 'error');
    }
  };

  // ── handleAddNote: Save new note to IndexedDB ──
  const handleAddNote = async () => {
    // Validation: don't save empty notes
    if (!noteText.trim()) {
      showMessage('Please write something before saving!', 'error');
      return;
    }

    setIsLoading(true);
    try {
      await addNote(noteText);        // Call addNote from db.js
      setNoteText('');                // Clear the input box after saving
      await loadNotes();              // Reload the notes list
      showMessage('Note saved successfully!', 'success');
    } catch (error) {
      console.error('Failed to add note:', error);
      showMessage('Failed to save note. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // ── showMessage: Show a temporary status message ──
  const showMessage = (text, type) => {
    setMessage({ text, type });
    // Auto-hide the message after 3 seconds
    setTimeout(() => setMessage(''), 3000);
  };

  // ── formatDate: Convert ISO timestamp to readable format ──
  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString('en-NZ', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // ── handleKeyDown: Allow Ctrl+Enter to save note ──
  const handleKeyDown = (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
      handleAddNote();
    }
  };

  // ─── JSX Render ────────────────────────────────────────────────────────────
  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">
            <span className="title-icon">📝</span>
            Offline Notes
          </h1>
          {/* Online/Offline status badge */}
          <div className={`status-badge ${isOnline ? 'online' : 'offline'}`}>
            <span className="status-dot"></span>
            {isOnline ? 'Online' : 'Offline'}
          </div>
        </div>
      </header>

      <main className="app-main">
        {/* ── Input Section ── */}
        <section className="input-section">
          <h2 className="section-title">Add a Note</h2>

          {/* Simple Text Box for adding a note */}
          <textarea
            className="note-input"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write your note here... (Ctrl+Enter to save)"
            rows={4}
            disabled={isLoading}
          />

          {/* Save Note Button */}
          <button
            className="save-btn"
            onClick={handleAddNote}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="spinner"></span>
                Saving...
              </>
            ) : (
              <>
                <span>💾</span>
                Save Note
              </>
            )}
          </button>

          {/* Status Message (success or error) */}
          {message && (
            <div className={`message ${message.type}`}>
              {message.type === 'success' ? '✅' : '❌'} {message.text}
            </div>
          )}
        </section>

        {/* ── Notes List Section ── */}
        <section className="notes-section">
          <h2 className="section-title">
            All Notes
            <span className="notes-count">{notes.length}</span>
          </h2>

          {/* Show message if no notes yet */}
          {notes.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🗒️</span>
              <p>No notes yet. Add your first note above!</p>
            </div>
          ) : (
            /* Display list of all notes from IndexedDB */
            <ul className="notes-list">
              {notes.map((note) => (
                <li key={note.id} className="note-card">
                  <div className="note-meta">
                    <span className="note-id">#{note.id}</span>
                    <span className="note-date">{formatDate(note.createdAt)}</span>
                  </div>
                  <p className="note-text">{note.text}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="app-footer">
        <p>Works offline ✨ | Data stored in IndexedDB</p>
      </footer>
    </div>
  );
}

export default App;
