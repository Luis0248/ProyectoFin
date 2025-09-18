// src/config/env.js
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Ubicación absoluta del archivo .env en la raíz del proyecto
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, "../../.env");

// Cargar .env
const result = dotenv.config({ path: envPath });
if (result.error) {
  console.warn("[ENV] No se pudo cargar .env desde:", envPath);
} else {
  console.log("[ENV] .env cargado:", envPath);
}

// --- Valores por defecto ---
process.env.PORT = process.env.PORT || "4000";

// --- Normalización de variables Oracle ---
// Soporta ORACLE_* y las convierte a ORA_* para unificar
if (!process.env.ORA_USER && process.env.ORACLE_USER) {
  process.env.ORA_USER = process.env.ORACLE_USER;
}
if (!process.env.ORA_PASSWORD && process.env.ORACLE_PASSWORD) {
  process.env.ORA_PASSWORD = process.env.ORACLE_PASSWORD;
}
if (!process.env.TNS_ADMIN && process.env.ORACLE_WALLET_DIR) {
  // Normaliza rutas de Windows a formato aceptado por Node (C:/Oracle/Wallet)
  const p = process.env.ORACLE_WALLET_DIR
    .replace(/\\\\/g, "/") // reemplaza doble backslash
    .replace(/\\/g, "/");  // reemplaza backslash simple
  process.env.TNS_ADMIN = p;
}
if (!process.env.ORA_CONNECT_ALIAS && process.env.ORACLE_CONNECT_STRING) {
  process.env.ORA_CONNECT_ALIAS = process.env.ORACLE_CONNECT_STRING.trim();
}

// --- Debug mínimo (no imprime contraseñas) ---
console.log("[ENV] TNS_ADMIN        =", process.env.TNS_ADMIN || "(no definido)");
console.log("[ENV] ORA_CONNECT_ALIAS=", process.env.ORA_CONNECT_ALIAS || "(no definido)");
console.log("[ENV] ORA_USER         =", process.env.ORA_USER || "(no definido)");

// Exporta todas las variables cargadas
export default process.env;
