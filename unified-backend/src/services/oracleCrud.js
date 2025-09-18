// src/services/oracleCrud.js
import oracledb from "oracledb";
import { withConnection } from "../config/oracle.js";

// Map de entidades → tabla y PK 
const ENTITY = {
  categories: { table: "CATEGORIES", pk: "CATEGORYID" },
  products:   { table: "PRODUCTS",   pk: "PRODUCTID" },
  suppliers:  { table: "SUPPLIERS",  pk: "SUPPLIERID" },
};

function getEntityInfo(name) {
  const e = ENTITY[name];
  if (!e) throw new Error(`Unsupported entity: ${name}`);
  return e;
}

// Helpers
function rowToObj(result, row) {
  const obj = {};
  result.metaData.forEach((col, i) => { obj[col.name] = row[i]; });
  return obj;
}

// CRUD genérico
export async function listRows(entity) {
  const { table } = getEntityInfo(entity);
  return withConnection(async (conn) => {
    const result = await conn.execute(
      `SELECT * FROM ${table} ORDER BY 1 FETCH FIRST 200 ROWS ONLY`
    );
    return (result.rows || []).map((r) => rowToObj(result, r));
  });
}

export async function getRow(entity, id) {
  const { table, pk } = getEntityInfo(entity);
  return withConnection(async (conn) => {
    const result = await conn.execute(
      `SELECT * FROM ${table} WHERE ${pk} = :id`,
      { id }
    );
    if (result.rows?.length) return rowToObj(result, result.rows[0]);
    return null;
  });
}

export async function insertRow(entity, payload) {
  const { table } = getEntityInfo(entity);
  const keys = Object.keys(payload);
  if (!keys.length) throw new Error("Empty payload");
  const cols  = keys.map((k) => k.toUpperCase()).join(", ");
  const binds = keys.map((k) => `:${k}`).join(", ");
  const sql   = `INSERT INTO ${table} (${cols}) VALUES (${binds}) RETURNING ROWID INTO :rid`;
  const bindParams = {
    ...payload,
    rid: { type: oracledb.DB_TYPE_ROWID, dir: oracledb.BIND_OUT },
  };
  return withConnection(async (conn) => {
    const r = await conn.execute(sql, bindParams, { autoCommit: true });
    return { ok: true, rowid: r.outBinds.rid?.[0] };
  });
}

export async function updateRow(entity, id, payload) {
  const { table, pk } = getEntityInfo(entity);
  const keys = Object.keys(payload);
  if (!keys.length) throw new Error("Empty payload");
  const setExpr = keys.map((k) => `${k.toUpperCase()} = :${k}`).join(", ");
  const sql = `UPDATE ${table} SET ${setExpr} WHERE ${pk} = :id`;
  return withConnection(async (conn) => {
    const r = await conn.execute(sql, { ...payload, id }, { autoCommit: true });
    return { ok: r.rowsAffected === 1 };
  });
}

export async function deleteRow(entity, id) {
  const { table, pk } = getEntityInfo(entity);
  return withConnection(async (conn) => {
    const r = await conn.execute(
      `DELETE FROM ${table} WHERE ${pk} = :id`,
      { id },
      { autoCommit: true }
    );
    return { ok: r.rowsAffected === 1 };
  });
}

