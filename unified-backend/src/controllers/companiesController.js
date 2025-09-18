// src/controllers/companiesController.js
import oracledb from "oracledb";
import { withOracle } from "../config/oracle.js";
import { Company } from "../models/Company.js";
import CompanyDoc from "../models/CompanyDoc.js";

const TABLE = "EMPRESAS";

// GET /api/empresas
export async function listCompanies(_req, res) {
  try {
    const rows = await withOracle(async (cn) => {
      const sql = `
        SELECT
            ID             AS "empresaId",
            NOMBRE         AS "nombre",
            DESCRIPCION    AS "descripcion",
            CALIFICACION   AS "calificacion",
            FECHA_CREACION AS "fechaCreacion",
            LATITUDE       AS "lat",
            LONGITUDE      AS "lng"
        FROM ${TABLE}
        ORDER BY ID
      `;
      const result = await cn.execute(sql, [], {
        outFormat: oracledb.OUT_FORMAT_OBJECT,
      });
      return result.rows.map((r) => new Company(r));
    });
    res.json({ ok: true, data: rows });
  } catch (err) {
    console.error("[Oracle][empresas][list]", err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}

// GET /api/empresas/:id
export async function getCompanyById(req, res) {
  const id = Number(req.params.empresaId);
  if (Number.isNaN(id)) {
    return res.status(400).json({ ok: false, error: "empresaId inválido" });
  }

  try {
    const row = await withOracle(async (cn) => {
      const sql = `
        SELECT
          ID             AS "empresaId",
          NOMBRE         AS "nombre",
          DESCRIPCION    AS "descripcion",
          CALIFICACION   AS "calificacion",
          FECHA_CREACION AS "fechaCreacion",
          LATITUDE       AS "lat",
          LONGITUDE      AS "lng"
        FROM ${TABLE}
        WHERE ID = :id
      `;
      const result = await cn.execute(
        sql,
        { id },
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
      return result.rows?.[0] ? new Company(result.rows[0]) : null;
    });

    if (!row) return res.status(404).json({ ok: false, error: "No existe" });
    res.json({ ok: true, data: row });
  } catch (err) {
    console.error("[Oracle][empresas][getById]", err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}

// POST /api/empresas
export async function createCompany(req, res) {
  const { nombre, descripcion, calificacion, lat, lng } = req.body;
  try {
    const result = await withOracle(async (cn) => {
      const sql = `
        INSERT INTO ${TABLE} 
          (NOMBRE, DESCRIPCION, CALIFICACION, FECHA_CREACION, LATITUDE, LONGITUDE) 
        VALUES (:nombre, :descripcion, :calificacion, SYSDATE, :lat, :lng)
        RETURNING ID INTO :id
      `;

      const binds = {
        nombre,
        descripcion,
        calificacion,
        lat: { val: Number(lat), type: oracledb.NUMBER },
        lng: { val: Number(lng), type: oracledb.NUMBER },
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      };

      const result = await cn.execute(sql, binds, { autoCommit: true });

      return new Company({
        empresaId: result.outBinds.id[0],
        nombre,
        descripcion,
        calificacion,
        fechaCreacion: new Date(),
        lat,
        lng,
      });
    });

    // 🔹 Guardar también en MongoDB
    await CompanyDoc.create({
      empresaId: result.empresaId,
      nombre,
      descripcion,
      calificacion,
      location: {
        type: "Point",
        coordinates: [Number(lng), Number(lat)],
      },
    });

    res.json({ ok: true, data: result });
  } catch (err) {
    console.error("[Oracle][empresas][create]", err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}

// PUT /api/empresas/:id
export async function updateCompany(req, res) {
  const id = Number(req.params.empresaId);
  const { nombre, descripcion, calificacion, lat, lng } = req.body || {};
  if (Number.isNaN(id)) {
    return res.status(400).json({ ok: false, error: "empresaId inválido" });
  }

  try {
    const rowsAffected = await withOracle(async (cn) => {
      const sql = `
        UPDATE ${TABLE}
        SET NOMBRE = :nombre,
            DESCRIPCION = :descripcion,
            CALIFICACION = :calificacion,
            LATITUDE = :lat,
            LONGITUDE = :lng
        WHERE ID = :id
      `;
      const result = await cn.execute(
        sql,
        { id, nombre, descripcion, calificacion, lat, lng },
        { autoCommit: true }
      );
      return result.rowsAffected || 0;
    });

    if (!rowsAffected) {
      return res.status(404).json({ ok: false, error: "No existe" });
    }

    // 🔹 Actualizar en MongoDB
    await CompanyDoc.findOneAndUpdate(
      { empresaId: id },
      {
        nombre,
        descripcion,
        calificacion,
        location: lat && lng ? {
          type: "Point",
          coordinates: [Number(lng), Number(lat)],
        } : undefined,
      }
    );

    res.json({
      ok: true,
      data: { empresaId: id, nombre, descripcion, calificacion, lat, lng },
    });
  } catch (err) {
    console.error("[Oracle][empresas][update]", err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}

// DELETE /api/empresas/:id
export async function deleteCompany(req, res) {
  const id = Number(req.params.empresaId);
  if (Number.isNaN(id)) {
    return res.status(400).json({ ok: false, error: "empresaId inválido" });
  }

  try {
    const rowsAffected = await withOracle(async (cn) => {
      const sql = `DELETE FROM ${TABLE} WHERE ID = :id`;
      const result = await cn.execute(sql, { id }, { autoCommit: true });
      return result.rowsAffected || 0;
    });

    if (!rowsAffected) {
      return res.status(404).json({ ok: false, error: "No existe" });
    }

    // 🔹 Eliminar en MongoDB
    await CompanyDoc.deleteOne({ empresaId: id });

    res.json({ ok: true, data: { deleted: id } });
  } catch (err) {
    console.error("[Oracle][empresas][delete]", err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}

// GET /api/empresas/nearby
export async function getNearbyCompanies(req, res) {
  const { lat, lng, max = 5000 } = req.query;
  if (!lat || !lng) {
    return res.status(400).json({ ok: false, error: "lat/lng requeridos" });
  }

  try {
    const rows = await withOracle(async (cn) => {
      const sql = `
        SELECT
          ID AS "empresaId",
          NOMBRE AS "nombre",
          DESCRIPCION AS "descripcion",
          CALIFICACION AS "calificacion",
          FECHA_CREACION AS "fechaCreacion",
          LATITUDE AS "lat",
          LONGITUDE AS "lng",
          (6371000 * ACOS(
            COS(RADIANS(:lat)) * COS(RADIANS(LATITUDE)) *
            COS(RADIANS(LONGITUDE) - RADIANS(:lng)) +
            SIN(RADIANS(:lat)) * SIN(RADIANS(LATITUDE))
          )) AS "distancia"
        FROM ${TABLE}
        WHERE LATITUDE IS NOT NULL AND LONGITUDE IS NOT NULL
        AND (6371000 * ACOS(
            COS(RADIANS(:lat)) * COS(RADIANS(LATITUDE)) *
            COS(RADIANS(LONGITUDE) - RADIANS(:lng)) +
            SIN(RADIANS(:lat)) * SIN(RADIANS(LATITUDE))
        )) <= :max
        ORDER BY "distancia"
      `;
      const result = await cn.execute(
        sql,
        { lat: Number(lat), lng: Number(lng), max: Number(max) },
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
      return result.rows.map((r) => new Company(r));
    });

    res.json({ ok: true, data: rows });
  } catch (err) {
    console.error("[Oracle][empresas][nearby]", err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}
