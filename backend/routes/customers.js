const router = require('express').Router();
const db = require('../config/db');
const crud = require('./crud');

// Export all customers as CSV (must be defined before /:id)
router.get('/export', (req, res) => {
  const rows = db.prepare('SELECT name,email,phone,company,address,notes,created_at FROM customers WHERE user_id=? ORDER BY name').all(req.user.id);
  const cols = ['name', 'email', 'phone', 'company', 'address', 'notes', 'created_at'];
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="customers.csv"');
  res.send([cols.join(','), ...rows.map(r => cols.map(c => q(r[c])).join(','))].join('\n'));
});

router.use(crud({
  table: 'customers',
  fields: ['name', 'email', 'phone', 'company', 'address', 'notes'],
  search: ['name', 'email', 'phone', 'company']
}));
module.exports = router;
