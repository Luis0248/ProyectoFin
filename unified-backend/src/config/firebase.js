// src/config/firebase.js
import admin from 'firebase-admin';

let firebaseReady = false;

export function initFirebase() {
  if (firebaseReady) return;

  const {
    FIREBASE_PROJECT_ID,
    FIREBASE_CLIENT_EMAIL,
    FIREBASE_PRIVATE_KEY,
  } = process.env;

  if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
    console.warn('[Firebase] Variables de entorno faltantes. Skipping init.');
    return; // Si faltan, no inicializa (el middleware devolverá 500 al intentar validar)
  }

  // Reemplaza \n literales por saltos reales (cuando viene desde .env)
  const privateKey = FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n');

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: FIREBASE_PROJECT_ID,
      clientEmail: FIREBASE_CLIENT_EMAIL,
      privateKey,
    }),
  });

  firebaseReady = true;
  console.log('[Firebase] Admin inicializado');
}

export function getFirebaseAdmin() {
  if (!firebaseReady) {
    throw new Error('Firebase Admin no inicializado');
  }
  return admin;
}
