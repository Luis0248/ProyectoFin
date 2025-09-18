// src/controllers/studentsController.js
import oracledb from 'oracledb';
import { withOracle } from '../config/oracle.js';
import { Student } from '../models/Student.js';
import StudentDoc from '../models/StudentDoc.js';

const TABLE = 'APP_CORE.STUDENTS';

// GET /api/students
export async function listStudents(_req, res) {
  try {
    const rows = await withOracle(async (cn) => {
      const sql = `
        SELECT
          ID              AS "estudianteId",
          NOMBRE          AS "nombre",
          EMAIL           AS "email",
          CARRERA         AS "carrera",
          LATITUDE        AS "lat",
          LONGITUDE       AS "lng",
          FECHA_CREACION  AS "fechaCreacion"
        FROM ${TABLE}
        ORDER BY ID
      `;
      const result = await cn.execute(sql, [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
      return result.rows.map(r => new Student(r));
    });
    res.json({ ok: true, data: rows });
  } catch (err) {
    console.error('[Oracle][students][list]', err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}

// GET /api/students/:id
export async function getStudentById(req, res) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ ok: false, error: 'id inválido' });
  }

  try {
    const row = await withOracle(async (cn) => {
      const sql = `
        SELECT
          ID              AS "estudianteId",
          NOMBRE          AS "nombre",
          EMAIL           AS "email",
          CARRERA         AS "carrera",
          LATITUDE        AS "lat",
          LONGITUDE       AS "lng",
          FECHA_CREACION  AS "fechaCreacion"
        FROM ${TABLE}
        WHERE ID = :id
      `;
      const result = await cn.execute(sql, { id }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      return result.rows?.[0] ? new Student(result.rows[0]) : null;
    });

    if (!row) return res.status(404).json({ ok: false, error: 'No existe' });
    res.json({ ok: true, data: row });
  } catch (err) {
    console.error('[Oracle][students][getById]', err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}

// POST /api/students
export async function createStudent(req, res) {
  const { nombre, email, carrera, lat, lng } = req.body || {};
  if (!nombre || !email) {
    return res.status(400).json({ ok: false, error: 'nombre y email son requeridos' });
  }

  try {
    const outId = await withOracle(async (cn) => {
      const sql = `
        INSERT INTO ${TABLE} (NOMBRE, EMAIL, CARRERA, LATITUDE, LONGITUDE)
        VALUES (:nombre, :email, :carrera, :lat, :lng)
        RETURNING ID INTO :id
      `;
      const binds = {
        nombre,
        email,
        carrera: carrera ?? null,
        lat: lat ?? null,
        lng: lng ?? null,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      };
      const result = await cn.execute(sql, binds, { autoCommit: true });
      return result.outBinds.id[0];
    });

    // 🔹 Guardar también en MongoDB
    await StudentDoc.create({
      estudianteId: Number(outId),
      nombre,
      email,
      carrera,
      location: lat && lng ? {
        type: "Point",
        coordinates: [Number(lng), Number(lat)]
      } : undefined
    });

    res.status(201).json({
      ok: true,
      data: { estudianteId: Number(outId), nombre, email, carrera, lat, lng }
    });
  } catch (err) {
    console.error('[Oracle][students][create]', err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}

// PUT /api/students/:id
export async function updateStudent(req, res) {
  const id = Number(req.params.id);
  const { nombre, email, carrera, lat, lng } = req.body || {};
  if (Number.isNaN(id)) {
    return res.status(400).json({ ok: false, error: 'id inválido' });
  }

  try {
    const rowsAffected = await withOracle(async (cn) => {
      const sql = `
        UPDATE ${TABLE}
        SET NOMBRE   = :nombre,
            EMAIL    = :email,
            CARRERA  = :carrera,
            LATITUDE = :lat,
            LONGITUDE= :lng
        WHERE ID = :id
      `;
      const result = await cn.execute(
        sql,
        { id, nombre, email, carrera, lat, lng },
        { autoCommit: true }
      );
      return result.rowsAffected || 0;
    });

    if (!rowsAffected) {
      return res.status(404).json({ ok: false, error: 'No existe' });
    }

    // 🔹 Actualizar en MongoDB
    await StudentDoc.findOneAndUpdate(
      { estudianteId: id },
      {
        nombre,
        email,
        carrera,
        location: lat && lng ? {
          type: "Point",
          coordinates: [Number(lng), Number(lat)]
        } : undefined
      }
    );

    res.json({ ok: true, data: { estudianteId: id, nombre, email, carrera, lat, lng } });
  } catch (err) {
    console.error('[Oracle][students][update]', err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}

// DELETE /api/students/:id
export async function deleteStudent(req, res) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ ok: false, error: 'id inválido' });
  }

  try {
    const rowsAffected = await withOracle(async (cn) => {
      const sql = `DELETE FROM ${TABLE} WHERE ID = :id`;
      const result = await cn.execute(sql, { id }, { autoCommit: true });
      return result.rowsAffected || 0;
    });

    if (!rowsAffected) {
      return res.status(404).json({ ok: false, error: 'No existe' });
    }

    // 🔹 Eliminar en MongoDB
    await StudentDoc.deleteOne({ estudianteId: id });

    res.json({ ok: true, data: { deleted: id } });
  } catch (err) {
    console.error('[Oracle][students][delete]', err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}
