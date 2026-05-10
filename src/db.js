// db.js
// IndexedDB implementation for the Offline Notes App.
// Provides three core functions: openDB, addNote, getAllNotes.
// Database: NotesDB | Object Store: notes

const DB_NAME = 'NotesDB';        // Name of the IndexedDB database
const DB_VERSION = 1;             // Database version (increment to trigger upgrades)
const STORE_NAME = 'notes';       // Name of the object store (like a table)

// ─── openDB ──────────────────────────────────────────────────────────────────
// Opens (or creates) the IndexedDB database.
// Returns a Promise that resolves with the database instance (IDBDatabase).
// If the database doesn't exist yet, onupgradeneeded creates the object store.
export function openDB() {
  return new Promise((resolve, reject) => {
    // Request to open the database (creates it if it doesn't exist)
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    // ── onupgradeneeded: runs only when DB is created or version changes ──
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      console.log('[DB] Creating object store:', STORE_NAME);

      // Create the 'notes' object store with auto-incrementing primary key
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',         // Primary key field name
          autoIncrement: true,   // Auto-generate IDs (1, 2, 3 ...)
        });

        // Create an index on the 'createdAt' field for sorting/searching by date
        store.createIndex('createdAt', 'createdAt', { unique: false });

        console.log('[DB] Object store created successfully');
      }
    };

    // ── onsuccess: database opened successfully ──
    request.onsuccess = (event) => {
      const db = event.target.result;
      console.log('[DB] Database opened:', DB_NAME);
      resolve(db); // Return the database instance
    };

    // ── onerror: failed to open database ──
    request.onerror = (event) => {
      console.error('[DB] Error opening database:', event.target.error);
      reject(event.target.error);
    };
  });
}

// ─── addNote ─────────────────────────────────────────────────────────────────
// Adds a new note to the 'notes' object store.
// Parameters:
//   noteText (string) — the content of the note to save
// Returns a Promise that resolves with the new note's auto-generated ID.
export function addNote(noteText) {
  return new Promise(async (resolve, reject) => {
    try {
      // Open the database first
      const db = await openDB();

      // Create a read-write transaction on the 'notes' store
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);

      // Build the note object to store
      const note = {
        text: noteText.trim(),          // The actual note text
        createdAt: new Date().toISOString(), // Timestamp: e.g. "2026-05-10T10:30:00Z"
      };

      // Add the note to the object store (id auto-assigned)
      const request = store.add(note);

      // ── onsuccess: note added successfully ──
      request.onsuccess = (event) => {
        console.log('[DB] Note added with ID:', event.target.result);
        resolve(event.target.result); // Return the new note's ID
      };

      // ── onerror: failed to add note ──
      request.onerror = (event) => {
        console.error('[DB] Error adding note:', event.target.error);
        reject(event.target.error);
      };
    } catch (error) {
      reject(error);
    }
  });
}

// ─── getAllNotes ──────────────────────────────────────────────────────────────
// Retrieves ALL notes from the 'notes' object store.
// Returns a Promise that resolves with an array of note objects.
// Each note object: { id, text, createdAt }
export function getAllNotes() {
  return new Promise(async (resolve, reject) => {
    try {
      // Open the database first
      const db = await openDB();

      // Create a read-only transaction (we are only reading, not writing)
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);

      // getAll() retrieves every record from the object store
      const request = store.getAll();

      // ── onsuccess: notes retrieved successfully ──
      request.onsuccess = (event) => {
        const notes = event.target.result;
        console.log('[DB] Retrieved', notes.length, 'notes');

        // Sort notes by newest first (descending by createdAt)
        notes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        resolve(notes); // Return sorted array of notes
      };

      // ── onerror: failed to retrieve notes ──
      request.onerror = (event) => {
        console.error('[DB] Error getting notes:', event.target.error);
        reject(event.target.error);
      };
    } catch (error) {
      reject(error);
    }
  });
}
