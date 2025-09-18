import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import dotenv from 'dotenv';            // opcional, si no lo cargas en env.js
import mongoose from 'mongoose';        // para reportar estado de Mongo en /health/db

import './src/config/env.js';           // carga .env y valida lo mínimo
import { connectMongo } from './src/config/mongo.js';
import { initOraclePool, closeOraclePool, withOracle } from './src/config/oracle.js';
import routes from './src/routes/index.js';
import empresasRouter from "./src/routes/empresas.js";
import { verifyFirebaseToken } from "./src/middlewares/verifyFirebaseToken.js";


const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares globales
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Salud básica
app.get('/health', (_req, res) => res.json({ ok: true, service: 'unified-backend' }));

app.use("/empresas", verifyFirebaseToken, empresasRouter);

// Salud DBs (prueba Oracle con una query y reporta estado de Mongo)
app.get('/health/db', async (_req, res) => {
  try {
    const oracleOK = await withOracle(async (cn) => {
      const r = await cn.execute(`select 1 as X from dual`);
      return r.rows?.[0]?.X === 1;
    });

    const mongoState = mongoose?.connection?.readyState ?? -1;
    const mongoStateText = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    }[mongoState] ?? 'unknown';

    res.json({
      ok: oracleOK && mongoState === 1,
      oracle: oracleOK ? 'up' : 'down',
      mongo: mongoStateText,
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
});

// Arranque: inicializa DBs y luego expón las rutas
(async () => {
  try {
    console.log(`[BOOT] TNS_ADMIN=${process.env.TNS_ADMIN}`);
    console.log(`[BOOT] ORA_CONNECT_ALIAS=${process.env.ORA_CONNECT_ALIAS}`);

    await connectMongo();
    await initOraclePool({ testQuery: true, showAliases: true, showSqlnet: false });

    // Monta las rutas de la API
    app.use('/api', routes);

    const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`[HTTP] Servidor escuchando en 0.0.0.0:${PORT}`);
});


    // Apagado limpio
    const shutdown = async () => {
      console.log('Shutting down...');
      try { await closeOraclePool(); } catch {}
      server.close(() => process.exit(0));
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    process.on('unhandledRejection', (err) => console.error('[UNHANDLED]', err));

  } catch (err) {
    console.error('Fatal startup error:', err);
    process.exit(1);
  }
})();
