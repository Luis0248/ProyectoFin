// src/config/oracle.js
import oracledb from 'oracledb';

let pool;
let clientReady = false;

async function initClientOnce() {
  if (clientReady) return;

  const {
    ORACLE_LIB_DIR,
    TNS_ADMIN,
  } = process.env;

  if (!ORACLE_LIB_DIR) {
    throw new Error('ORACLE_LIB_DIR no definido (ruta a la carpeta del Instant Client).');
  }
  if (!TNS_ADMIN) {
    throw new Error('TNS_ADMIN no definido (carpeta del wallet con tnsnames.ora/sqlnet.ora).');
  }

  // Normaliza rutas Windows → estilo POSIX para Node
  const libDir = ORACLE_LIB_DIR.replace(/\\\\/g, '/').replace(/\\/g, '/');
  const configDir = TNS_ADMIN.replace(/\\\\/g, '/').replace(/\\/g, '/');

  // Recomendado: también fija TNS_ADMIN en el entorno del proceso
  process.env.TNS_ADMIN = configDir;

  // Inicializa el cliente en modo thick apuntando a la librería 23.8 y al wallet
  await oracledb.initOracleClient({
    libDir,     // p.ej. C:/oracle/lib/instantclient_23_8  (o C:/oracle/lib si allí están los .dll)
    configDir,  // carpeta del wallet (tnsnames.ora/sqlnet.ora/ewallet/cwallet)
  });

  clientReady = true;
  console.log(`[Oracle] initOracleClient OK → libDir=${libDir} | TNS_ADMIN=${configDir}`);
}

export async function initOraclePool() {
  const {
    ORA_CONNECT_ALIAS, ORA_USER, ORA_PASSWORD,
    ORACLE_POOL_MIN = '1', ORACLE_POOL_MAX = '5', ORACLE_POOL_INCREMENT = '1',
  } = process.env;

  if (!ORA_CONNECT_ALIAS) throw new Error('ORA_CONNECT_ALIAS no definido (alias de tnsnames.ora).');
  if (!ORA_USER || !ORA_PASSWORD) throw new Error('ORA_USER/ORA_PASSWORD no definidos.');

  await initClientOnce();                        // ← **ahora sí** inicializa la librería thick

  oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
  pool = await oracledb.createPool({
    user: ORA_USER,
    password: ORA_PASSWORD,
    connectString: ORA_CONNECT_ALIAS,           // alias del wallet (ej. taller_high)
    min: Number(ORACLE_POOL_MIN),
    max: Number(ORACLE_POOL_MAX),
    increment: Number(ORACLE_POOL_INCREMENT),
  });

  console.log(`[Oracle] pool creado. Alias=${ORA_CONNECT_ALIAS} TNS_ADMIN=${process.env.TNS_ADMIN}`);
}

export async function closeOraclePool() {
  if (pool) {
    await pool.close(10);
    pool = null;
    console.log('[Oracle] pool cerrado');
  }
}

export async function withOracle(fn) {
  if (!pool) throw new Error('Pool Oracle no inicializado');
  const cn = await pool.getConnection();
  try {
    return await fn(cn);
  } finally {
    await cn.close();
  }
}
