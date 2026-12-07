// Reusable, user-scoped CRUD router. Every query is limited to the signed-in user's rows.
const express = require('express');
const db = require('../config/db');
module.exports = ({ table, fields, search, filters = [], validate, defaults = {} }) => {
  const r = express.Router();
  const pick = b => fields.map(f => (typeof b[f] === 'string' ? (b[f].trim() || (f === 'follow_up' ? null : '')) : b[f] ?? defaults[f] ?? null));
  const check = b => (!b.name?.trim() ? 'Name is required.' : validate?.(b));

  r.get('/', (req, res) => {
    let sql = `SELECT * FROM ${table} WHERE user_id=?`; const p = [req.user.id];
    if (req.query.q) { sql += ' AND (' + search.map(f => `${f} LIKE ?`).join(' OR ') + ')'; search.forEach(() => p.push(`%${req.query.q}%`)); }
    filters.forEach(f => { if (req.query[f]) { sql += ` AND ${f}=?`; p.push(req.query[f]); } });
    res.json(db.prepare(sql + ' ORDER BY id DESC').all(...p));
  });
  r.get('/:id', (req, res) => {
    const row = db.prepare(`SELECT * FROM ${table} WHERE id=? AND user_id=?`).get(req.params.id, req.user.id);
    row ? res.json(row) : res.status(404).json({ error: 'Not found.' });
  });
  r.post('/', (req, res) => {
    const err = check(req.body); if (err) return res.status(400).json({ error: err });
    const id = db.prepare(`INSERT INTO ${table} (user_id,${fields.join(',')}) VALUES (?,${fields.map(() => '?').join(',')})`)
      .run(req.user.id, ...pick(req.body)).lastInsertRowid;
    res.status(201).json(db.prepare(`SELECT * FROM ${table} WHERE id=?`).get(id));
  });
  r.put('/:id', (req, res) => {
    const err = check(req.body); if (err) return res.status(400).json({ error: err });
    const info = db.prepare(`UPDATE ${table} SET ${fields.map(f => f + '=?').join(',')} WHERE id=? AND user_id=?`)
      .run(...pick(req.body), req.params.id, req.user.id);
    info.changes ? res.json(db.prepare(`SELECT * FROM ${table} WHERE id=?`).get(req.params.id)) : res.status(404).json({ error: 'Not found.' });
  });
  r.delete('/:id', (req, res) => {
    const info = db.prepare(`DELETE FROM ${table} WHERE id=? AND user_id=?`).run(req.params.id, req.user.id);
    info.changes ? res.json({ ok: true }) : res.status(404).json({ error: 'Not found.' });
  });
  return r;
};
