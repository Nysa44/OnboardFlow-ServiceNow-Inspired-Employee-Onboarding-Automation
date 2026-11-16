const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

function uid(prefix) { return `${prefix}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`; }
function now() { return new Date().toISOString(); }
function addDays(date, days) { const d = new Date(date); d.setDate(d.getDate() + days); return d.toISOString(); }

function initialData() {
  const created = new Date();
  const req1 = {
    id: 'ONB-1001', employeeName: 'Aisha Rahman', email: 'aisha.rahman@example.com', department: 'Finance',
    jobTitle: 'Financial Analyst', manager: 'Omar Hassan', startDate: addDays(created, 5).slice(0,10),
    location: 'Dubai', equipment: ['Laptop', 'Monitor', 'Headset'], software: ['Microsoft 365', 'Power BI', 'ERP access'],
    notes: 'Needs access to the finance reporting workspace.', status: 'pending_approval', createdAt: now(), dueAt: addDays(created, 2), tasks: []
  };
  const req2 = {
    id: 'ONB-1002', employeeName: 'Daniel Mathew', email: 'daniel.mathew@example.com', department: 'Engineering',
    jobTitle: 'Junior Developer', manager: 'Sara Ali', startDate: addDays(created, -2).slice(0,10),
    location: 'Abu Dhabi', equipment: ['Laptop', 'Developer workstation'], software: ['Microsoft 365', 'GitHub', 'Development environment'],
    notes: 'Standard engineering onboarding.', status: 'approved', createdAt: addDays(created, -4), dueAt: addDays(created, -1), tasks: []
  };
  const tasks = [
    { id: 'TSK-2001', requestId: req2.id, title: 'Prepare and tag laptop', team: 'IT Hardware', assignee: 'IT Service Desk', status: 'in_progress', dueAt: addDays(created, 1), createdAt: addDays(created, -4) },
    { id: 'TSK-2002', requestId: req2.id, title: 'Create corporate email account', team: 'Identity & Access', assignee: 'IAM Team', status: 'completed', dueAt: addDays(created, -1), createdAt: addDays(created, -4) },
    { id: 'TSK-2003', requestId: req2.id, title: 'Provision requested software', team: 'Application Support', assignee: 'App Support', status: 'open', dueAt: addDays(created, 1), createdAt: addDays(created, -4) },
    { id: 'TSK-2004', requestId: req2.id, title: 'Confirm first-day readiness', team: 'HR Operations', assignee: 'HR Operations', status: 'open', dueAt: addDays(created, 2), createdAt: addDays(created, -4) }
  ];
  req2.tasks = tasks.map(t => t.id);
  return {
    requests: [req1, req2], tasks,
    audit: [
      { id: uid('LOG'), requestId: req2.id, message: 'Onboarding request created by HR', actor: 'HR Operations', at: addDays(created, -4) },
      { id: uid('LOG'), requestId: req2.id, message: 'Request approved by Sara Ali', actor: 'Sara Ali', at: addDays(created, -3) },
      { id: uid('LOG'), requestId: req2.id, message: 'Provisioning tasks generated automatically', actor: 'OnboardFlow Automation', at: addDays(created, -3) },
      { id: uid('LOG'), requestId: req2.id, message: 'Corporate email account marked completed', actor: 'IAM Team', at: addDays(created, -1) }
    ], notifications: [
      { id: uid('NTF'), title: 'Approval required', body: 'Aisha Rahman onboarding request is waiting for manager approval.', at: now(), read: false },
      { id: uid('NTF'), title: 'Task completed', body: 'Daniel Mathew: corporate email account has been created.', at: addDays(created, -1), read: false }
    ]
  };
}

function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    const data = initialData(); fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2)); return data;
  }
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
  catch { const data = initialData(); fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2)); return data; }
}
let db = loadData();
function save() { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }
function log(requestId, message, actor = 'HR Operations') { db.audit.unshift({ id: uid('LOG'), requestId, message, actor, at: now() }); }
function notify(title, body) { db.notifications.unshift({ id: uid('NTF'), title, body, at: now(), read: false }); }
function safeText(v, max=160) { return String(v ?? '').trim().slice(0, max); }
function send(res, status, payload, type='application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(type.startsWith('application/json') ? JSON.stringify(payload) : payload);
}
function readBody(req) { return new Promise((resolve, reject) => { let raw=''; req.on('data', c => { raw += c; if (raw.length > 1e6) reject(new Error('Request too large')); }); req.on('end', () => { try { resolve(JSON.parse(raw || '{}')); } catch { reject(new Error('Invalid JSON')); } }); req.on('error', reject); }); }
function dashboard() {
  const openTasks = db.tasks.filter(t => t.status !== 'completed');
  const overdue = openTasks.filter(t => new Date(t.dueAt) < new Date()).length;
  return {
    total: db.requests.length,
    pending: db.requests.filter(r => r.status === 'pending_approval').length,
    active: db.requests.filter(r => r.status === 'approved').length,
    completed: db.requests.filter(r => r.status === 'completed').length,
    openTasks: openTasks.length,
    overdue,
    notifications: db.notifications.slice(0, 5)
  };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const p = url.pathname;
  if (req.method === 'GET' && p === '/api/dashboard') return send(res, 200, dashboard());
  if (req.method === 'GET' && p === '/api/requests') {
    const rows = db.requests.map(r => ({ ...r, taskCount: r.tasks.length, completedTasks: r.tasks.filter(id => db.tasks.find(t => t.id === id)?.status === 'completed').length }));
    return send(res, 200, rows);
  }
  if (req.method === 'GET' && p.startsWith('/api/requests/')) {
    const id = p.split('/')[3]; const r = db.requests.find(x => x.id === id);
    if (!r) return send(res, 404, { error: 'Request not found' });
    return send(res, 200, { ...r, taskRecords: db.tasks.filter(t => t.requestId === id), audit: db.audit.filter(a => a.requestId === id) });
  }
  if (req.method === 'POST' && p === '/api/requests') {
    try {
      const b = await readBody(req);
      const required = ['employeeName','email','department','jobTitle','manager','startDate','location'];
      const missing = required.filter(k => !safeText(b[k]));
      if (missing.length) return send(res, 400, { error: `Please complete: ${missing.join(', ')}` });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeText(b.email, 200))) return send(res, 400, { error: 'Enter a valid employee email address.' });
      const r = {
        id: uid('ONB'), employeeName: safeText(b.employeeName), email: safeText(b.email, 200), department: safeText(b.department),
        jobTitle: safeText(b.jobTitle), manager: safeText(b.manager), startDate: safeText(b.startDate, 20), location: safeText(b.location),
        equipment: Array.isArray(b.equipment) ? b.equipment.map(x => safeText(x,80)).filter(Boolean) : [],
        software: Array.isArray(b.software) ? b.software.map(x => safeText(x,80)).filter(Boolean) : [],
        notes: safeText(b.notes, 500), status: 'pending_approval', createdAt: now(), dueAt: addDays(now(), 2), tasks: []
      };
      db.requests.unshift(r); log(r.id, 'Onboarding request submitted and routed for manager approval');
      notify('Approval required', `${r.employeeName}'s onboarding request is waiting for ${r.manager}'s approval.`);
      save(); return send(res, 201, r);
    } catch (e) { return send(res, 400, { error: e.message }); }
  }
  if (req.method === 'POST' && /^\/api\/requests\/[^/]+\/decision$/.test(p)) {
    try {
      const id = p.split('/')[3], b = await readBody(req), r = db.requests.find(x => x.id === id);
      if (!r) return send(res, 404, { error: 'Request not found' });
      if (r.status !== 'pending_approval') return send(res, 409, { error: 'Only pending requests can be approved or rejected.' });
      const actor = safeText(b.actor, 100) || r.manager;
      if (b.decision === 'reject') {
        r.status = 'rejected'; r.rejectionReason = safeText(b.reason, 300); log(id, `Request rejected${r.rejectionReason ? ': ' + r.rejectionReason : ''}`, actor);
        notify('Request rejected', `${r.employeeName}'s onboarding request was rejected.`);
      } else if (b.decision === 'approve') {
        r.status = 'approved'; log(id, 'Request approved; provisioning tasks generated automatically', actor);
        const taskSpecs = [
          ['Prepare and tag laptop', 'IT Hardware', 'IT Service Desk'],
          ['Create corporate email account', 'Identity & Access', 'IAM Team'],
          ['Provision requested software', 'Application Support', 'App Support'],
          ['Confirm first-day readiness', 'HR Operations', 'HR Operations']
        ];
        for (const [title, team, assignee] of taskSpecs) {
          const t = { id: uid('TSK'), requestId: id, title, team, assignee, status: 'open', dueAt: addDays(now(), 2), createdAt: now() };
          db.tasks.push(t); r.tasks.push(t.id);
        }
        notify('Provisioning started', `${r.tasks.length} tasks have been created for ${r.employeeName}.`);
      } else return send(res, 400, { error: 'Decision must be approve or reject.' });
      save(); return send(res, 200, r);
    } catch (e) { return send(res, 400, { error: e.message }); }
  }
  if (req.method === 'PATCH' && /^\/api\/tasks\/[^/]+$/.test(p)) {
    try {
      const id = p.split('/')[3], b = await readBody(req), t = db.tasks.find(x => x.id === id);
      if (!t) return send(res, 404, { error: 'Task not found' });
      const allowed = ['open','in_progress','completed','blocked'];
      if (!allowed.includes(b.status)) return send(res, 400, { error: 'Invalid task status.' });
      const old = t.status; t.status = b.status;
      if (b.assignee) t.assignee = safeText(b.assignee, 100);
      const r = db.requests.find(x => x.id === t.requestId);
      log(t.requestId, `${t.title}: ${old.replace('_',' ')} → ${t.status.replace('_',' ')}`, safeText(b.actor,100) || t.assignee);
      if (r && r.tasks.length && r.tasks.every(taskId => db.tasks.find(x => x.id === taskId)?.status === 'completed')) {
        r.status = 'completed'; log(r.id, 'All provisioning tasks completed; onboarding marked complete', 'OnboardFlow Automation');
        notify('Onboarding completed', `${r.employeeName}'s onboarding is complete.`);
      }
      save(); return send(res, 200, t);
    } catch (e) { return send(res, 400, { error: e.message }); }
  }
  if (req.method === 'POST' && p === '/api/notifications/read') { db.notifications.forEach(n => n.read = true); save(); return send(res, 200, { ok: true }); }
  if (req.method === 'GET' && p.startsWith('/api/')) return send(res, 404, { error: 'API endpoint not found' });

  let file = p === '/' ? 'index.html' : decodeURIComponent(p.slice(1));
  const full = path.normalize(path.join(PUBLIC_DIR, file));
  if (!full.startsWith(PUBLIC_DIR)) return send(res, 403, 'Forbidden', 'text/plain');
  fs.readFile(full, (err, data) => {
    if (err) return send(res, 404, 'Not found', 'text/plain; charset=utf-8');
    const ext = path.extname(full);
    const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml' };
    send(res, 200, data, types[ext] || 'application/octet-stream');
  });
});

server.listen(PORT, () => console.log(`OnboardFlow running at http://localhost:${PORT}`));
