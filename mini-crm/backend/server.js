const express = require('express');
const path = require('path');
const auth = require('./middleware/auth');
require('./config/db');

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/customers', auth, require('./routes/customers'));
app.use('/api/leads', auth, require('./routes/leads'));
app.use('/api/dashboard', auth, require('./routes/dashboard'));
app.get('/login', (req, res) => res.redirect('/app.html'));
app.get('/signup', (req, res) => res.redirect('/app.html?register=1'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint not found.' }));
app.use(express.static(path.join(__dirname, '../frontend')));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Something went wrong on our side.' }); });

const PORT = process.env.PORT || 3000;
module.exports = app;
if (require.main === module) app.listen(PORT, () => console.log(`\n  Mini CRM running → http://localhost:${PORT}\n  Demo login: demo@minicrm.com / demo1234\n`));
