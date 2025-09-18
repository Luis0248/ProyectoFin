// src/middlewares/verifyFirebaseToken.js
import { initFirebase, getFirebaseAdmin } from '../config/firebase.js';

initFirebase(); // asegúrate de inicializarlo al cargar el middleware

function extractBearerToken(req) {
  const h = req.headers?.authorization || '';
  const [type, token] = h.split(' ');
  if (type?.toLowerCase() === 'bearer' && token) return token.trim();
  return null;
}

export async function verifyFirebaseToken(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({ ok: false, error: 'Token requerido en Authorization: Bearer <token>' });
    }

    const admin = getFirebaseAdmin();
    const decoded = await admin.auth().verifyIdToken(token);
    // Opcional: podrías validar aud/iss si tienes varios proyectos
    req.user = decoded; // deja disponible el usuario en los controladores
    return next();
  } catch (err) {
    const msg = err?.message || String(err);
    const status = /expired|revoked/i.test(msg) ? 401 : 403;
    return res.status(status).json({ ok: false, error: 'Token inválido o expirado', detail: msg });
  }
}
