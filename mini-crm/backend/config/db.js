const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '../../database');
const db = new Database(process.env.DB_PATH || path.join(dir, 'crm.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(fs.readFileSync(path.join(dir, 'schema.sql'), 'utf8'));

// Lightweight migration: add columns introduced after v1.1 to existing databases
const leadCols = db.prepare('PRAGMA table_info(leads)').all().map(c => c.name);
if (!leadCols.includes('priority')) db.exec('ALTER TABLE leads ADD COLUMN priority INTEGER NOT NULL DEFAULT 0');
if (!leadCols.includes('follow_up')) db.exec('ALTER TABLE leads ADD COLUMN follow_up TEXT');

// Demo data on first run: login demo@minicrm.com / demo1234
if (!db.prepare('SELECT 1 FROM users LIMIT 1').get()) {
  const hash = require('bcryptjs').hashSync('demo1234', 10);
  const uid = db.prepare('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)').run('Demo User', 'demo@minicrm.com', hash).lastInsertRowid;
  const c = db.prepare('INSERT INTO customers (user_id,name,email,phone,company,address) VALUES (?,?,?,?,?,?)');
  [['Aarav Sharma','aarav@brightco.com','+91 98765 43210','BrightCo','Mumbai'],
   ['Maya Patel','maya@northwind.io','+91 91234 56780','Northwind','Pune'],
   ['Liam Carter','liam@harborlabs.com','+1 415 555 0134','Harbor Labs','San Francisco'],
   ['Sofia Rossi','sofia@lumen.it','+39 06 555 0199','Lumen Studio','Rome']].forEach(r => c.run(uid, ...r));
  const l = db.prepare("INSERT INTO leads (user_id,name,email,company,source,value,status,created_at,priority,follow_up) VALUES (?,?,?,?,?,?,?,datetime('now',?),?,date('now',?))");
  [['Noah Kim','noah@kiteworks.co','Kiteworks','Website',4200,'New',3,1,'+1 days'],
   ['Priya Nair','priya@orbit.in','Orbit','Referral',8500,'Contacted',9,2,'-2 days'],
   ['Ethan Cole','ethan@vantage.com','Vantage','LinkedIn',12000,'Qualified',20,3,'+0 days'],
   ['Zara Ali','zara@pixelbay.com','Pixelbay','Event',6400,'Proposal',27,2,'+3 days'],
   ['Omar Haddad','omar@tidal.ae','Tidal','Website',15000,'Won',41,3,null],
   ['Ivy Chen','ivy@fernhill.com','Fernhill','Cold email',3000,'Lost',55,0,null],
   ['Rohan Gupta','rohan@zenith.in','Zenith','Referral',9800,'New',6,1,'+5 days'],
   ['Meera Iyer','meera@solace.in','Solace','LinkedIn',7200,'Won',70,2,null],
   ['Jack Wong','jack@nimbus.io','Nimbus','Website',5400,'Won',95,1,null],
   ['Sara Khan','sara@lotus.com','Lotus','Event',11000,'Qualified',12,3,'-1 days'],
   ['Diego Ruiz','diego@alba.es','Alba','Referral',4800,'Contacted',33,1,'+2 days'],
   ['Hana Sato','hana@kumo.jp','Kumo','Website',9000,'Won',140,2,null],
   ['Arjun Mehta','arjun@delta.in','Delta','Cold email',2500,'Lost',100,0,null],
   ['Chloe Martin','chloe@opal.fr','Opal','LinkedIn',13500,'Proposal',16,3,'+4 days']].forEach(r => l.run(uid, ...r.slice(0, 6), '-' + r[6] + ' days', r[7], r[8]));
}
module.exports = db;
