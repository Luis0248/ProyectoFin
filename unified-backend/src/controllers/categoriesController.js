// src/controllers/categoriesController.js
import oracledb from 'oracledb';
import { withOracle } from '../config/oracle.js';
import { Category } from '../models/Category.js';

const SCHEMA = process.env.ORA_SCHEMA || 'ADMIN';
const TABLE = `${SCHEMA}.CATEGORIES`;
// Si usas secuencia para la PK, define en .env: ORA_CATEGORY_SEQ=MI_SECUENCIA
const SEQ = process.env.ORA_CATEGORY_SEQ || null;

// GET /api/categories
export async function listCategories(_req, res) {
  try {
    const rows = await withOracle(async (cn) => {
      const sql = `
        SELECT
          CATEGORYID   AS "categoryId",
          CATEGORYNAME AS "categoryName",
          DESCRIPTION  AS "description"
        FROM ${TABLE}
        ORDER BY CATEGORYID
      `;
      const result = await cn.execute(sql, []);
      return result.rows.map((r) => new Category(r));
    });
    res.json({ ok: true, data: rows });
  } catch (err) {
    console.error('[Oracle][categories][list]', err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}

// GET /api/categories/:categoryId
export async function getCategoryById(req, res) {
  const id = Number(req.params.categoryId);
  if (Number.isNaN(id)) {
    return res.status(400).json({ ok: false, error: 'categoryId inválido' });
  }

  try {
    const row = await withOracle(async (cn) => {
      const sql = `
        SELECT
          CATEGORYID   AS "categoryId",
          CATEGORYNAME AS "categoryName",
          DESCRIPTION  AS "description"
        FROM ${TABLE}
        WHERE CATEGORYID = :p_id
      `;
      const result = await cn.execute(sql, { p_id: id });
      return result.rows?.[0] ? new Category(result.rows[0]) : null;
    });

    if (!row) return res.status(404).json({ ok: false, error: 'No existe' });
    res.json({ ok: true, data: row });
  } catch (err) {
    console.error('[Oracle][categories][getById]', err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}

// POST /api/categories
export async function createCategory(req, res) {
  const { categoryName, description } = req.body || {};
  if (!categoryName) {
    return res
      .status(400)
      .json({ ok: false, error: 'categoryName es requerido' });
  }

  try {
    const out = await withOracle(async (cn) => {
      let sql, binds;

      if (SEQ) {
        // Inserta PK con secuencia
        sql = `
          INSERT INTO ${TABLE} (CATEGORYID, CATEGORYNAME, DESCRIPTION)
          VALUES (${SEQ}.NEXTVAL, :p_name, :p_description)
          RETURNING CATEGORYID INTO :p_id
        `;
        binds = {
          p_name: categoryName,
          p_description: description ?? null,
          p_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
        };
      } else {
        // Asume PK con IDENTITY o trigger que la asigne
        sql = `
          INSERT INTO ${TABLE} (CATEGORYNAME, DESCRIPTION)
          VALUES (:p_name, :p_description)
          RETURNING CATEGORYID INTO :p_id
        `;
        binds = {
          p_name: categoryName,
          p_description: description ?? null,
          p_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
        };
      }

      const result = await cn.execute(sql, binds, { autoCommit: true });
      return result.outBinds.p_id[0];
    });

    res.status(201).json({
      ok: true,
      data: { categoryId: Number(out), categoryName, description },
    });
  } catch (err) {
    console.error('[Oracle][categories][create]', err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}

// PUT /api/categories/:categoryId
export async function updateCategory(req, res) {
  const id = Number(req.params.categoryId);
  const { categoryName, description } = req.body || {};
  if (Number.isNaN(id)) {
    return res.status(400).json({ ok: false, error: 'categoryId inválido' });
  }

  try {
    const rowsAffected = await withOracle(async (cn) => {
      const sql = `
        UPDATE ${TABLE}
        SET CATEGORYNAME = :p_name,
            DESCRIPTION  = :p_description
        WHERE CATEGORYID = :p_id
      `;
      const result = await cn.execute(
        sql,
        {
          p_id: id,
          p_name: categoryName ?? null,
          p_description: description ?? null,
        },
        { autoCommit: true }
      );
      return result.rowsAffected || 0;
    });

    if (!rowsAffected)
      return res.status(404).json({ ok: false, error: 'No existe' });
    res.json({ ok: true, data: { categoryId: id, categoryName, description } });
  } catch (err) {
    console.error('[Oracle][categories][update]', err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}

// DELETE /api/categories/:categoryId
export async function deleteCategory(req, res) {
  const id = Number(req.params.categoryId);
  if (Number.isNaN(id)) {
    return res.status(400).json({ ok: false, error: 'categoryId inválido' });
  }

  try {
    const rowsAffected = await withOracle(async (cn) => {
      const sql = `DELETE FROM ${TABLE} WHERE CATEGORYID = :p_id`;
      const result = await cn.execute(sql, { p_id: id }, { autoCommit: true });
      return result.rowsAffected || 0;
    });

    if (!rowsAffected)
      return res.status(404).json({ ok: false, error: 'No existe' });
    res.json({ ok: true, data: { deleted: id } });
  } catch (err) {
    console.error('[Oracle][categories][delete]', err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}
