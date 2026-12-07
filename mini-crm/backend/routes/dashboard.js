const router = require('express').Router();
const db = require('../config/db');
router.get('/', (req, res) => {
  const id = req.user.id, one = (s, ...p) => db.prepare(s).get(id, ...p);
  const byStatus = db.prepare('SELECT status, COUNT(*) count, COALESCE(SUM(value),0) value FROM leads WHERE user_id=? GROUP BY status').all(id);
  const total = one('SELECT COUNT(*) n FROM leads WHERE user_id=?').n;
  const won = byStatus.find(s => s.status === 'Won') || { count: 0, value: 0 };
  const lost = byStatus.find(s => s.status === 'Lost') || { count: 0 };
  const closed = won.count + lost.count;
  const rows = db.prepare("SELECT strftime('%Y-%m',created_at) m, COUNT(*) leads, SUM(status='Won') won FROM leads WHERE user_id=? GROUP BY m").all(id);
  const trend = [...Array(6)].map((_, i) => {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (5 - i));
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    const r = rows.find(x => x.m === key);
    return { month: key, leads: r?.leads || 0, won: r?.won || 0 };
  });
  const bySource = db.prepare("SELECT COALESCE(NULLIF(source,''),'Other') source, COUNT(*) count FROM leads WHERE user_id=? GROUP BY 1 ORDER BY 2 DESC LIMIT 6").all(id);
  const followUps = db.prepare("SELECT id,name,company,status,follow_up,priority FROM leads WHERE user_id=? AND follow_up IS NOT NULL AND follow_up<>'' AND status NOT IN ('Won','Lost') ORDER BY follow_up LIMIT 6").all(id);
  res.json({ trend, bySource, followUps,
    customers: one('SELECT COUNT(*) n FROM customers WHERE user_id=?').n,
    leads: total,
    openPipeline: byStatus.filter(s => !['Won', 'Lost'].includes(s.status)).reduce((a, s) => a + s.value, 0),
    wonValue: won.value,
    winRate: closed ? Math.round((won.count / closed) * 100) : 0,
    byStatus,
    recentLeads: db.prepare('SELECT id,name,company,status,value FROM leads WHERE user_id=? ORDER BY id DESC LIMIT 5').all(id),
    recentCustomers: db.prepare('SELECT id,name,company FROM customers WHERE user_id=? ORDER BY id DESC LIMIT 5').all(id)
  });
});
module.exports = router;
