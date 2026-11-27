import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './env.js';
import { logger } from './logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_DB_PATH = path.join(__dirname, '../../data/firestore_local.json');

let firestoreInstance = null;
let storageBucketInstance = null;
let isRealFirebase = false;

// Initialize Firebase Admin if credentials are provided
if (config.firebase.projectId && config.firebase.clientEmail && config.firebase.privateKey) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: config.firebase.projectId,
        clientEmail: config.firebase.clientEmail,
        privateKey: config.firebase.privateKey,
      }),
      storageBucket: config.firebase.storageBucket || `${config.firebase.projectId}.appspot.com`,
    });
    firestoreInstance = admin.firestore();
    if (config.firebase.storageBucket) {
      storageBucketInstance = admin.storage().bucket();
    }
    isRealFirebase = true;
    logger.info('Firebase Admin successfully initialized with cloud credentials.');
  } catch (error) {
    logger.warn(`Firebase Admin initialization failed: ${error.message}. Falling back to persistent local datastore.`);
  }
} else {
  logger.info('Firebase cloud credentials not configured. Running with persistent local Firestore engine.');
}

// Ensure local datastore directory exists
const ensureLocalDb = () => {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify({ users: {} }, null, 2), 'utf-8');
  }
};

const readLocalDb = () => {
  ensureLocalDb();
  try {
    const raw = fs.readFileSync(LOCAL_DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return { users: {} };
  }
};

const writeLocalDb = (data) => {
  ensureLocalDb();
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
};

// Local persistent document reference implementation
class LocalDocRef {
  constructor(collectionName, docId) {
    this.collectionName = collectionName;
    this.id = docId;
  }

  async get() {
    const db = readLocalDb();
    const collection = db[this.collectionName] || {};
    const docData = collection[this.id];
    return {
      exists: Boolean(docData),
      id: this.id,
      data: () => (docData ? JSON.parse(JSON.stringify(docData)) : undefined),
    };
  }

  async set(data, options = {}) {
    const db = readLocalDb();
    if (!db[this.collectionName]) db[this.collectionName] = {};

    let existing = options.merge && db[this.collectionName][this.id] ? db[this.collectionName][this.id] : {};
    db[this.collectionName][this.id] = { ...existing, ...data };
    writeLocalDb(db);
    return { writeTime: new Date().toISOString() };
  }

  async update(updateData) {
    const db = readLocalDb();
    if (!db[this.collectionName] || !db[this.collectionName][this.id]) {
      throw new Error(`Document ${this.id} does not exist to update.`);
    }

    const current = db[this.collectionName][this.id];
    for (const [key, val] of Object.entries(updateData)) {
      if (val && val._methodName === 'arrayUnion') {
        const existingArray = Array.isArray(current[key]) ? current[key] : [];
        current[key] = [...existingArray, ...val._elements];
      } else {
        current[key] = val;
      }
    }

    db[this.collectionName][this.id] = current;
    writeLocalDb(db);
    return { writeTime: new Date().toISOString() };
  }

  async delete() {
    const db = readLocalDb();
    if (db[this.collectionName] && db[this.collectionName][this.id]) {
      delete db[this.collectionName][this.id];
      writeLocalDb(db);
    }
    return { writeTime: new Date().toISOString() };
  }
}

// Local persistent collection reference implementation
class LocalCollectionRef {
  constructor(collectionName) {
    this.collectionName = collectionName;
  }

  doc(docId) {
    return new LocalDocRef(this.collectionName, docId);
  }

  async get() {
    const db = readLocalDb();
    const collection = db[this.collectionName] || {};
    const docs = Object.entries(collection).map(([id, docData]) => ({
      id,
      exists: true,
      data: () => JSON.parse(JSON.stringify(docData)),
    }));
    return {
      docs,
      empty: docs.length === 0,
      size: docs.length,
    };
  }
}

// Local mock FieldValue
const localFieldValue = {
  serverTimestamp: () => new Date().toISOString(),
  arrayUnion: (...elements) => ({
    _methodName: 'arrayUnion',
    _elements: elements,
  }),
};

export const getFirestore = () => {
  if (isRealFirebase && firestoreInstance) {
    return firestoreInstance;
  }
  return {
    collection: (name) => new LocalCollectionRef(name),
  };
};

export const getStorageBucket = () => {
  if (isRealFirebase && storageBucketInstance) {
    return storageBucketInstance;
  }
  return null;
};

export const FieldValue = isRealFirebase ? admin.firestore.FieldValue : localFieldValue;

export const isUsingCloudFirebase = () => isRealFirebase;

export { admin };
