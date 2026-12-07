const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const auth = require('../middleware/auth');
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '');

router.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Enter your name.' });
  if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if ((password || '').length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  if (db.prepare('SELECT 1 FROM users WHERE email=?').get(email.toLowerCase()))
    return res.status(409).json({ error: 'That email is already registered.' });
  const id = db.prepare('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)')
    .run(name.trim(), email.toLowerCase(), bcrypt.hashSync(password, 10)).lastInsertRowid;
  const user = { id, name: name.trim(), email: email.toLowerCase() };
  res.status(201).json({ token: auth.sign(user), user });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const u = db.prepare('SELECT * FROM users WHERE email=?').get((email || '').toLowerCase());
  if (!u || !bcrypt.compareSync(password || '', u.password_hash))
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  const user = { id: u.id, name: u.name, email: u.email };
  res.json({ token: auth.sign(user), user });
});

router.get('/me', auth, (req, res) => res.json(req.user));
module.exports = router;
