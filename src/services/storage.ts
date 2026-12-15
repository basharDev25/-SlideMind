import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { SlideMindDocument } from '../types';

interface SlideMindDB extends DBSchema {
  documents: {
    key: string;
    value: SlideMindDocument;
    indexes: { 'by-updatedAt': number };
  };
  pdfFiles: {
    key: string; // document id
    value: { id: string; blob: Blob; fileName: string };
  };
}

const DB_NAME = 'slidemind-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<SlideMindDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<SlideMindDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('documents')) {
          const docStore = db.createObjectStore('documents', { keyPath: 'id' });
          docStore.createIndex('by-updatedAt', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('pdfFiles')) {
          db.createObjectStore('pdfFiles', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export const storageService = {
  async getAllDocuments(): Promise<SlideMindDocument[]> {
    try {
      const db = await getDB();
      const docs = await db.getAllFromIndex('documents', 'by-updatedAt');
      return docs.reverse(); // newest first
    } catch (err) {
      console.error('Failed to fetch documents from IndexedDB:', err);
      return [];
    }
  },

  async getDocument(id: string): Promise<SlideMindDocument | undefined> {
    try {
      const db = await getDB();
      return await db.get('documents', id);
    } catch (err) {
      console.error(`Failed to get document ${id}:`, err);
      return undefined;
    }
  },

  async saveDocument(doc: SlideMindDocument): Promise<void> {
    try {
      const db = await getDB();
      await db.put('documents', doc);
    } catch (err) {
      console.error(`Failed to save document ${doc.id}:`, err);
    }
  },

  async deleteDocument(id: string): Promise<void> {
    try {
      const db = await getDB();
      await db.delete('documents', id);
      await db.delete('pdfFiles', id);
    } catch (err) {
      console.error(`Failed to delete document ${id}:`, err);
    }
  },

  async savePDFBlob(id: string, file: Blob, fileName: string): Promise<void> {
    try {
      const db = await getDB();
      await db.put('pdfFiles', { id, blob: file, fileName });
    } catch (err) {
      console.error(`Failed to store PDF file for ${id}:`, err);
    }
  },

  async getPDFBlob(id: string): Promise<Blob | undefined> {
    try {
      const db = await getDB();
      const entry = await db.get('pdfFiles', id);
      return entry?.blob;
    } catch (err) {
      console.error(`Failed to retrieve PDF blob for ${id}:`, err);
      return undefined;
    }
  },
};
