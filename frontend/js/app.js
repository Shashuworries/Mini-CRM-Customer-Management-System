/* Mini CRM – frontend (vanilla JS, no build step) */
const STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost'];
const $ = (s, e = document) => e.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const initials = n => n.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
const PRI = ['Normal', 'Medium', 'High', 'Urgent'];
const cm = n => { n = +n || 0; return n >= 1e7 ? '₹' + +(n / 1e7).toFixed(2) + ' Cr' : n >= 1e5 ? '₹' + +(n / 1e5).toFixed(1) + ' L' : '₹' + n.toLocaleString('en-IN'); };
const stars = (p, live) => [1, 2, 3].map(i => `<${live ? 'button type="button"' : 'span'} class="star ${i <= p ? 'on' : ''}" data-p="${i}" ${live ? `aria-label="Set priority ${i}"` : ''}>★</${live ? 'button' : 'span'}>`).join('');
const due = d => { if (!d) return ''; const n = Math.round((new Date(d + 'T00:00') - new Date(new Date().toDateString())) / 864e5);
  return `<span class="due ${n < 0 ? 'late' : n === 0 ? 'now' : ''}">${n < 0 ? -n + 'd overdue' : n === 0 ? 'Due today' : n === 1 ? 'Tomorrow' : 'In ' + n + ' days'}</span>`; };
const badge = s => `<span class="badge" style="background:var(--${s})">${s}</span>`;
const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  home: ico('<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  users: ico('<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6"/>'),
  target: ico('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
  out: ico('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
  board: ico('<rect x="3" y="3" width="5" height="18" rx="1.5"/><rect x="10" y="3" width="5" height="12" rx="1.5"/><rect x="17" y="3" width="4" height="8" rx="1.5"/>'),
  list: ico('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
  plus: ico('<path d="M12 5v14M5 12h14"/>'), dl: ico('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>')
};

let token = localStorage.getItem('token'), user = JSON.parse(localStorage.getItem('user') || 'null');

async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch('/api' + path, {
    method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) logout();
  if (!res.ok) throw new Error(data.error || 'Request failed.');
  return data;
}
function toast(msg, bad) {
  const t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = msg;
  $('#toasts').append(t); setTimeout(() => t.remove(), 3200);
}
function logout() { localStorage.clear(); token = user = null; location.hash = ''; render(); }
const debounce = (fn, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

/* ---------- Auth screen ---------- */
function authScreen(mode = 'login') {
  const reg = mode === 'register';
  const chips = STATUSES.map((s, i) => `<span class="chip" style="background:var(--${s});top:${8 + i * 9}%;left:${[62, 48, 68, 54, 64, 50][i]}%;animation-delay:${-i * 1.5}s">${s}</span>`).join('');
  $('#app').innerHTML = `<div class="auth">
    <div class="auth-art"><div class="chips">${chips}</div>
      <div class="brand"><div class="logo">${I.target.replace('<svg', '<svg width="20" height="20"')}</div>Mini CRM</div>
      <div><h1>Every customer, every deal, in one place.</h1><p>Track leads from first hello to closed deal, and keep your customer details organised.</p></div>
      <small style="color:#7f97ad;position:relative">Built with Node.js, Express and SQLite</small></div>
    <div class="auth-form"><form class="auth-box" id="af">
      <h2>${reg ? 'Create your account' : 'Welcome back'}</h2><p>${reg ? 'Start managing customers in under a minute.' : 'Sign in to your workspace.'}</p>
      ${reg ? '<div class="field"><label>Full name</label><input class="in" name="name" autocomplete="name" required></div>' : ''}
      <div class="field"><label>Email</label><input class="in" type="email" name="email" autocomplete="email" required></div>
      <div class="field"><label>Password</label><input class="in" type="password" name="password" minlength="6" autocomplete="${reg ? 'new' : 'current'}-password" required></div>
      <div class="err" id="err"></div>
      <button class="btn">${reg ? 'Create account' : 'Sign in'}</button>
      <div class="switch">${reg ? 'Already have an account?' : 'New here?'} <a id="sw" tabindex="0">${reg ? 'Sign in' : 'Create an account'}</a></div>
      <div class="switch"><a href="/">← Back to home</a></div>
      ${reg ? '' : '<div class="hint"><b>Try the demo:</b> demo@minicrm.com / demo1234</div>'}
    </form></div></div>`;
  $('#sw').onclick = () => authScreen(reg ? 'login' : 'register');
  if (!reg && new URLSearchParams(location.search).has('demo')) { $('#af [name=email]').value = 'demo@minicrm.com'; $('#af [name=password]').value = 'demo1234'; }
  $('#af').onsubmit = async e => {
    e.preventDefault();
    const btn = $('#af .btn'); btn.disabled = true;
    try {
      const d = await api('/auth/' + mode, { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
      token = d.token; user = d.user; localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user));
      location.hash = '#/dashboard'; render();
    } catch (er) { $('#err').textContent = er.message; btn.disabled = false; }
  };
}

/* ---------- Shell & routing ---------- */
const routes = { dashboard: dashboardView, customers: customersView, leads: leadsView };
function render() {
  if (!token) return authScreen();
  const page = (location.hash.split('/')[1] || 'dashboard');
  const nav = [['dashboard', 'Dashboard', I.home], ['customers', 'Customers', I.users], ['leads', 'Leads', I.target]]
    .map(([k, l, i]) => `<a href="#/${k}" class="${page === k ? 'on' : ''}">${i}<span>${l}</span></a>`).join('');
  $('#app').innerHTML = `<div class="shell"><aside class="side">
    <div class="brand"><div class="logo">${I.target.replace('<svg', '<svg width="20" height="20"')}</div><span>Mini CRM</span></div>
    <nav class="nav">${nav}</nav>
    <div class="who"><div class="av">${esc(initials(user.name))}</div><div><b>${esc(user.name)}</b>${esc(user.email)}</div>
    <button id="lo" title="Sign out" aria-label="Sign out">${I.out}</button></div></aside>
    <main><div class="view" id="view"></div></main></div>`;
  $('#lo').onclick = logout;
  $('#view').innerHTML = '<div class="skeleton"></div><div class="skeleton" style="width:70%"></div>';
  (routes[page] || dashboardView)($('#view')).catch(e => toast(e.message, true));
}
addEventListener('hashchange', render);

/* ---------- Modal form helper ---------- */
function openForm(title, fields, values, onSave, onDelete) {
  const m = document.createElement('div'); m.className = 'modal';
  const input = f => {
    const v = esc(values[f.k] ?? f.def ?? '');
    if (f.type === 'select') return `<select class="in" name="${f.k}">${f.options.map(o => `<option ${o === (values[f.k] || f.def) ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
    if (f.type === 'textarea') return `<textarea class="in" name="${f.k}" rows="3">${v}</textarea>`;
    return `<input class="in" name="${f.k}" type="${f.type || 'text'}" value="${v}" ${f.req ? 'required' : ''} ${f.type === 'number' ? 'min="0" step="any"' : ''}>`;
  };
  const rows = []; for (let i = 0; i < fields.length; i++) {
    const f = fields[i], g = fields[i + 1];
    const cell = x => `<div class="field"><label>${x.label}</label>${input(x)}</div>`;
    if (f.half && g?.half) { rows.push(`<div class="grid2">${cell(f)}${cell(g)}</div>`); i++; } else rows.push(cell(f));
  }
  m.innerHTML = `<form class="sheet"><h2>${title}</h2>${rows.join('')}<div class="err"></div>
    <div class="foot">${onDelete ? '<button type="button" class="btn danger" data-del style="margin-right:auto">Delete</button>' : ''}
    <button type="button" class="btn ghost" data-x>Cancel</button><button class="btn">Save</button></div></form>`;
  document.body.append(m);
  const close = () => m.remove();
  m.onclick = e => { if (e.target === m) close(); };
  m.querySelector('[data-x]').onclick = close;
  addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); removeEventListener('keydown', k); } });
  if (onDelete) m.querySelector('[data-del]').onclick = async () => { if (confirm('Delete this record? This cannot be undone.')) { await onDelete(); close(); } };
  m.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    try { await onSave(Object.fromEntries(new FormData(e.target))); close(); }
    catch (er) { m.querySelector('.err').textContent = er.message; }
  };
  m.querySelector('input,select')?.focus();
}

/* ---------- Dashboard ---------- */
function countUp(el, to, fmt = v => v) {
  const t0 = performance.now(), d = 900;
  (function step(t) { const p = Math.min((t - t0) / d, 1); el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); })(t0);
}
const monthName = k => new Date(k + '-02').toLocaleString('en', { month: 'short' });
function trendChart(t) {
  const W = 560, H = 230, px = 34, top = 16, bot = 30, top_n = Math.ceil(Math.max(4, ...t.map(x => x.leads)) / 4) * 4;
  const X = i => px + i * (W - px * 2) / (t.length - 1), Y = v => top + (H - top - bot) * (1 - v / top_n);
  const curve = key => t.map((p, i) => i ? `C${(X(i - 1) + X(i)) / 2},${Y(t[i - 1][key])} ${(X(i - 1) + X(i)) / 2},${Y(p[key])} ${X(i)},${Y(p[key])}` : `M${X(0)},${Y(p[key])}`).join(' ');
  const grid = [0, 1, 2, 3, 4].map(i => { const v = Math.round(top_n * i / 4); return `<line x1="${px}" x2="${W - px}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e3e8ee" stroke-dasharray="3 4"/><text x="${px - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#6b7a8a">${v}</text>`; }).join('');
  const dots = (key, c) => t.map((p, i) => `<circle class="dot" cx="${X(i)}" cy="${Y(p[key])}" r="4.5" fill="#fff" stroke="${c}" stroke-width="2.5" style="animation-delay:${1 + i * .1}s"><title>${monthName(p.month)}: ${p[key]} ${key === 'won' ? 'won' : 'new leads'}</title></circle>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="New and won leads per month"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12b5a6" stop-opacity=".28"/><stop offset="1" stop-color="#12b5a6" stop-opacity="0"/></linearGradient></defs>
    ${grid}${t.map((p, i) => `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" font-size="11.5" fill="#6b7a8a">${monthName(p.month)}</text>`).join('')}
    <path class="area" d="${curve('leads')} L${X(t.length - 1)},${Y(0)} L${X(0)},${Y(0)}Z" fill="url(#ga)"/>
    <path class="line" pathLength="1" d="${curve('leads')}" fill="none" stroke="#12b5a6" stroke-width="3" stroke-linecap="round"/>
    <path class="line" pathLength="1" d="${curve('won')}" fill="none" stroke="#f5a400" stroke-width="3" stroke-linecap="round" style="animation-delay:.3s"/>${dots('leads', '#12b5a6')}${dots('won', '#f5a400')}</svg>
    <div class="legend"><span><i style="background:#12b5a6"></i>New leads</span><span><i style="background:#f5a400"></i>Won deals</span></div>`;
}
function donut(by) {
  const total = by.reduce((a, s) => a + s.count, 0), R = 68, C = 2 * Math.PI * R; let off = 0;
  const segs = STATUSES.map(s => { const n = (by.find(b => b.status === s) || {}).count || 0, len = total ? n / total * C : 0, el = n ? `<circle class="seg" cx="90" cy="90" r="${R}" fill="none" stroke="var(--${s})" stroke-width="22" stroke-dasharray="${Math.max(len - 2, 0)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 90 90)"><title>${s}: ${n}</title></circle>` : ''; off += len; return el; }).join('');
  return `<div class="donut"><svg viewBox="0 0 180 180" role="img" aria-label="Lead stage mix"><circle cx="90" cy="90" r="${R}" fill="none" stroke="#eef2f6" stroke-width="22"/>${segs}
    <text x="90" y="88" text-anchor="middle" font-size="30" font-weight="700" fill="#14212e">${total}</text><text x="90" y="108" text-anchor="middle" font-size="12" fill="#6b7a8a">total leads</text></svg>
    <div class="legend stack">${STATUSES.map(s => `<span><i style="background:var(--${s})"></i>${s}<b>${(by.find(b => b.status === s) || {}).count || 0}</b></span>`).join('')}</div></div>`;
}
async function dashboardView(el) {
  const d = await api('/dashboard'), max = Math.max(1, ...d.byStatus.map(s => s.count)), smax = Math.max(1, ...d.bySource.map(s => s.count));
  const hour = new Date().getHours(), greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  el.innerHTML = `<div class="head"><div><h1>${greet}, ${esc(user.name.split(' ')[0])}</h1><p>Here is where your business stands today.</p></div>
    <a class="btn" href="#/leads">${I.plus}Add a lead</a></div>
    <div class="stats">
      <div class="card stat hero"><span>Open pipeline</span><b data-n="${d.openPipeline}" data-m="1">0</b></div>
      <div class="card stat"><span>Won revenue</span><b data-n="${d.wonValue}" data-m="1">0</b></div>
      <div class="card stat"><span>Customers</span><b data-n="${d.customers}">0</b></div>
      <div class="card stat"><span>Win rate</span><b data-n="${d.winRate}" data-p="1">0</b></div></div>
    <div class="cols"><div class="card"><h2>Lead activity, last 6 months</h2>${trendChart(d.trend)}</div>
      <div class="card"><h2>Stage mix</h2>${donut(d.byStatus)}</div></div>
    <div class="cols" style="margin-top:1.2rem"><div class="card"><h2>Leads by stage</h2>
      ${STATUSES.map(s => { const x = d.byStatus.find(b => b.status === s) || { count: 0 };
        return `<div class="bar"><span>${s}</span><div class="track"><div class="fill" data-w="${x.count / max * 100}" style="background:var(--${s})"></div></div><b>${x.count}</b></div>`; }).join('')}</div>
      <div class="card"><h2>Where leads come from</h2>${d.bySource.length ? d.bySource.map(s => `<div class="bar"><span>${esc(s.source)}</span><div class="track"><div class="fill" data-w="${s.count / smax * 100}" style="background:var(--accent)"></div></div><b>${s.count}</b></div>`).join('') : '<div class="empty">No sources yet.</div>'}</div></div>
    <div class="cols" style="margin-top:1.2rem"><div class="card"><h2>Latest leads</h2>${d.recentLeads.length ? d.recentLeads.map(l => `<div class="row"><div><b>${esc(l.name)}</b><br><small>${esc(l.company || '—')} · ${money(l.value)}</small></div>${badge(l.status)}</div>`).join('') : '<div class="empty"><b>No leads yet</b>Add your first lead to see it here.</div>'}</div>
      <div class="card"><h2>Follow-ups due</h2>${d.followUps.length ? d.followUps.map(l => `<a class="row" href="#/leads" style="text-decoration:none;color:inherit"><div><b>${esc(l.name)}</b><br><small>${esc(l.company || '—')} · ${l.status}</small></div>${due(l.follow_up)}</a>`).join('') : '<div class="empty"><b>All caught up</b>Add a follow-up date to a lead to see it here.</div>'}</div></div>`;
  el.querySelectorAll('[data-n]').forEach(b => countUp(b, +b.dataset.n, b.dataset.m ? money : b.dataset.p ? v => v + '%' : v => v));
  requestAnimationFrame(() => setTimeout(() => el.querySelectorAll('.fill').forEach(f => f.style.width = f.dataset.w + '%'), 50));
}

/* ---------- Customers ---------- */
const customerFields = [
  { k: 'name', label: 'Full name', req: 1 }, { k: 'email', label: 'Email', type: 'email', half: 1 }, { k: 'phone', label: 'Phone', half: 1 },
  { k: 'company', label: 'Company' }, { k: 'address', label: 'Address' }, { k: 'notes', label: 'Notes', type: 'textarea' }];

async function customersView(el) {
  el.innerHTML = `<div class="head"><div><h1>Customers</h1><p>Everyone you do business with.</p></div>
    <div style="display:flex;gap:.6rem"><button class="btn ghost" id="ex">${I.dl}Export CSV</button><button class="btn" id="add">${I.plus}Add customer</button></div></div>
    <div class="tools"><input class="in" id="q" type="search" placeholder="Search by name, email, phone or company"></div>
    <div class="card" style="padding:.4rem" id="list"></div>`;
  const load = async () => {
    const rows = await api('/customers?q=' + encodeURIComponent($('#q').value));
    $('#list').innerHTML = rows.length ? `<table class="tbl"><thead><tr><th>Name</th><th class="hide">Company</th><th>Email</th><th class="hide">Phone</th><th></th></tr></thead><tbody>
      ${rows.map(c => `<tr><td><div class="name"><div class="av">${esc(initials(c.name))}</div>${esc(c.name)}</div></td><td class="hide">${esc(c.company)}</td><td>${esc(c.email)}</td><td class="hide">${esc(c.phone)}</td>
      <td class="acts"><button class="btn ghost sm" data-e="${c.id}">Edit</button></td></tr>`).join('')}</tbody></table>`
      : `<div class="empty"><b>${$('#q').value ? 'No matches' : 'No customers yet'}</b>${$('#q').value ? 'Try a different name or email.' : 'Add your first customer to get started.'}</div>`;
    $('#list').querySelectorAll('[data-e]').forEach(b => b.onclick = () => {
      const c = rows.find(r => r.id == b.dataset.e);
      openForm('Edit customer', customerFields, c, async v => { await api('/customers/' + c.id, { method: 'PUT', body: v }); toast('Customer saved.'); load(); },
        async () => { await api('/customers/' + c.id, { method: 'DELETE' }); toast('Customer deleted.'); load(); });
    });
  };
  $('#q').oninput = debounce(load);
  $('#add').onclick = () => openForm('Add customer', customerFields, {}, async v => { await api('/customers', { method: 'POST', body: v }); toast('Customer added.'); load(); });
  $('#ex').onclick = async () => {
    const r = await fetch('/api/customers/export', { headers: { Authorization: 'Bearer ' + token } });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(await r.blob()), download: 'customers.csv' }); a.click();
  };
  await load();
}

/* ---------- Leads (board with drag & drop) ---------- */
const leadFields = [
  { k: 'name', label: 'Contact name', req: 1 }, { k: 'company', label: 'Company', half: 1 }, { k: 'source', label: 'Source', half: 1 },
  { k: 'email', label: 'Email', type: 'email', half: 1 }, { k: 'phone', label: 'Phone', half: 1 },
  { k: 'value', label: 'Deal value (₹)', type: 'number', half: 1, def: 0 }, { k: 'status', label: 'Stage', type: 'select', options: STATUSES, half: 1, def: 'New' },
  { k: 'priority', label: 'Priority', type: 'select', options: PRI, half: 1, def: 'Normal' }, { k: 'follow_up', label: 'Follow-up date', type: 'date', half: 1 },
  { k: 'notes', label: 'Notes', type: 'textarea' }];

async function leadsView(el) {
  let mode = localStorage.getItem('leadView') || 'kanban';
  el.innerHTML = `<div class="head"><div><div class="crumb">Pipeline</div><h1>Leads</h1></div>
    <div class="cp"><input class="in" id="q" type="search" placeholder="Search leads…" aria-label="Search leads">
    <div class="seg2" role="group" aria-label="View"><button data-m="kanban" title="Kanban view" aria-label="Kanban view">${I.board}</button><button data-m="list" title="List view" aria-label="List view">${I.list}</button></div>
    <button class="btn" id="add">${I.plus}New lead</button></div></div><div id="body"></div>`;
  const toBody = v => ({ ...v, priority: Math.max(0, PRI.indexOf(v.priority)) });
  const put = (l, patch) => api('/leads/' + l.id, { method: 'PUT', body: { ...l, ...patch } });
  const load = async () => {
    el.querySelectorAll('.seg2 button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    const rows = await api('/leads?q=' + encodeURIComponent($('#q').value)), body = $('#body');
    const edit = lead => openForm('Edit lead', leadFields, { ...lead, priority: PRI[lead.priority || 0] },
      async v => { await put(lead, toBody(v)); toast('Lead saved.'); load(); },
      async () => { await api('/leads/' + lead.id, { method: 'DELETE' }); toast('Lead deleted.'); load(); });
    const wireStars = root => root.querySelectorAll('.star[data-p]').forEach(s => s.onclick = async e => {
      e.stopPropagation(); const l = rows.find(r => r.id == s.closest('[data-id]').dataset.id), p = +s.dataset.p;
      try { await put(l, { priority: p === l.priority ? p - 1 : p }); load(); } catch (er) { toast(er.message, true); }
    });
    if (mode === 'list') {
      body.innerHTML = rows.length ? `<div class="card" style="padding:.4rem"><table class="tbl"><thead><tr><th>Lead</th><th class="hide">Company</th><th>Stage</th><th>Value</th><th class="hide">Follow-up</th><th class="hide">Priority</th></tr></thead><tbody>
        ${rows.map(l => `<tr data-id="${l.id}" style="cursor:pointer"><td><div class="name"><div class="av">${esc(initials(l.name))}</div>${esc(l.name)}</div></td><td class="hide">${esc(l.company)}</td><td>${badge(l.status)}</td><td>${cm(l.value)}</td><td class="hide">${due(l.follow_up) || '—'}</td><td class="hide">${stars(l.priority, true)}</td></tr>`).join('')}</tbody></table></div>`
        : '<div class="card empty"><b>No leads found</b>Try a different search or add a new lead.</div>';
      body.querySelectorAll('tr[data-id]').forEach(tr => tr.onclick = () => edit(rows.find(r => r.id == tr.dataset.id)));
      return wireStars(body);
    }
    body.innerHTML = `<div class="board">${STATUSES.map(s => { const items = rows.filter(r => r.status === s), sum = items.reduce((a, r) => a + r.value, 0);
      return `<div class="col" data-s="${s}"><h3><span><i style="background:var(--${s})"></i>${s}</span><em>${items.length}</em></h3><div class="sum">${cm(sum)}</div>
      ${items.map(l => `<div class="lead" draggable="true" data-id="${l.id}" style="--c:var(--${s})" tabindex="0"><b>${esc(l.name)}</b><small>${esc(l.company || 'No company')}</small>
        <div class="v">${cm(l.value)}</div><div class="meta">${stars(l.priority, true)}<span style="margin-left:auto">${s === 'Won' || s === 'Lost' ? '' : due(l.follow_up)}</span></div></div>`).join('')}</div>`; }).join('')}</div>`;
    body.querySelectorAll('.lead').forEach(c => {
      const lead = rows.find(r => r.id == c.dataset.id);
      c.onclick = () => edit(lead); c.onkeydown = e => e.key === 'Enter' && e.target === c && edit(lead);
      c.ondragstart = e => { e.dataTransfer.setData('text/plain', lead.id); c.classList.add('drag'); };
      c.ondragend = () => c.classList.remove('drag');
    });
    body.querySelectorAll('.col').forEach(col => {
      col.ondragover = e => { e.preventDefault(); col.classList.add('over'); };
      col.ondragleave = () => col.classList.remove('over');
      col.ondrop = async e => {
        e.preventDefault(); col.classList.remove('over');
        const lead = rows.find(r => r.id == e.dataTransfer.getData('text/plain'));
        if (!lead || lead.status === col.dataset.s) return;
        try { await put(lead, { status: col.dataset.s }); toast(`Moved to ${col.dataset.s}.`); load(); } catch (er) { toast(er.message, true); }
      };
    });
    wireStars(body);
  };
  el.querySelectorAll('.seg2 button').forEach(b => b.onclick = () => { mode = b.dataset.m; localStorage.setItem('leadView', mode); load(); });
  $('#q').oninput = debounce(load);
  $('#add').onclick = () => openForm('New lead', leadFields, {}, async v => { await api('/leads', { method: 'POST', body: toBody(v) }); toast('Lead added.'); load(); });
  await load();
}

if (!token && new URLSearchParams(location.search).has('register')) authScreen('register'); else render();
