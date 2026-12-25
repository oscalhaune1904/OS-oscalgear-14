const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const PORT = Number(process.env.ADMIN_PORT || 4173);
const ROOT_DIR = __dirname;
const CONFIG_FILE = path.join(ROOT_DIR, 'site-config.json');
const STORE_DATA_FILE = path.join(ROOT_DIR, 'store-data.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function runGit(args) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd: ROOT_DIR }, (err, stdout, stderr) => {
      resolve({ ok: !err, code: err ? err.code : 0, stdout: stdout || '', stderr: stderr || '' });
    });
  });
}

async function syncFileToGit(fileName, commitMsg) {
  const addRes = await runGit(['add', fileName]);
  if (!addRes.ok) {
    return { pushed: false, detail: `git add failed: ${addRes.stderr.trim()}` };
  }
  const diffRes = await runGit(['diff', '--cached', '--quiet', '--', fileName]);
  if (diffRes.ok) {
    return { pushed: false, detail: 'Không có thay đổi mới so với Git.' };
  }
  const commitRes = await runGit([
    'commit',
    '-m',
    commitMsg,
    '--',
    fileName,
  ]);
  if (!commitRes.ok) {
    return { pushed: false, detail: `git commit failed: ${commitRes.stderr.trim()}` };
  }
  const pushRes = await runGit(['push', 'origin', 'HEAD']);
  if (!pushRes.ok) {
    return { pushed: false, detail: `git push failed: ${pushRes.stderr.trim()}` };
  }
  return { pushed: true, detail: `Đã push ${fileName} lên GitHub; Vercel sẽ tự động cập nhật web deploy.` };
}

function mergeByKey(existingList, incomingList, keyField) {
  const map = new Map();
  (Array.isArray(existingList) ? existingList : []).forEach((item) => {
    if (item && item[keyField]) map.set(String(item[keyField]), item);
  });
  (Array.isArray(incomingList) ? incomingList : []).forEach((item) => {
    if (!item || !item[keyField]) return;
    const k = String(item[keyField]);
    const prev = map.get(k);
    map.set(k, prev ? { ...prev, ...item } : item);
  });
  return Array.from(map.values());
}

async function pullRemoteStoreData() {
  await runGit(['fetch', 'origin']);
  let showRes = await runGit(['show', '@{u}:store-data.json']);
  if (!showRes.ok || !showRes.stdout) {
    showRes = await runGit(['show', 'origin/main:store-data.json']);
  }
  if (showRes.ok && showRes.stdout) {
    try {
      return JSON.parse(showRes.stdout);
    } catch {}
  }
  if (fs.existsSync(STORE_DATA_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(STORE_DATA_FILE, 'utf8') || '{}');
    } catch {}
  }
  return {
    orders: [],
    users: [],
    consults: [],
    feedbacks: [],
    shifts: [],
    attendance: [],
    bonusHours: {},
    teamChat: [],
  };
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 5 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(raw));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const pathname = decodeURIComponent(reqUrl.pathname);

  if (pathname === '/api/site-config') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }
    if (req.method === 'GET') {
      try {
        const raw = fs.existsSync(CONFIG_FILE) ? fs.readFileSync(CONFIG_FILE, 'utf8') : '{}';
        res.writeHead(200);
        res.end(raw || '{}');
      } catch (err) {
        res.writeHead(500);
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
      return;
    }
    if (req.method === 'POST') {
      try {
        const raw = await readRequestBody(req);
        const parsed = JSON.parse(raw || '{}');
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
        const gitResult = await syncFileToGit('site-config.json', 'chore: update site-config.json from local admin');
        res.writeHead(200);
        res.end(JSON.stringify({
          ok: true,
          mode: 'local-git-sync',
          pushed: gitResult.pushed,
          detail: gitResult.detail,
        }));
      } catch (err) {
        res.writeHead(500);
        res.end(JSON.stringify({ ok: false, error: err.message || 'Save failed' }));
      }
      return;
    }
    res.writeHead(405);
    res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
    return;
  }

  if (pathname === '/api/store-sync') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }
    if (req.method === 'GET') {
      try {
        const remote = await pullRemoteStoreData();
        const emptyStore = {
          orders: [],
          users: [],
          consults: [],
          feedbacks: [],
          shifts: [],
          attendance: [],
          bonusHours: {},
          teamChat: [],
        };
        const local = fs.existsSync(STORE_DATA_FILE)
          ? JSON.parse(fs.readFileSync(STORE_DATA_FILE, 'utf8') || '{}')
          : emptyStore;
        const merged = {
          orders: mergeByKey(local.orders, remote.orders, 'orderCode'),
          users: mergeByKey(local.users, remote.users, 'username'),
          consults: mergeByKey(local.consults, remote.consults, 'code'),
          feedbacks: mergeByKey(local.feedbacks, remote.feedbacks, 'code'),
          shifts: mergeByKey(local.shifts, remote.shifts, 'id'),
          attendance: mergeByKey(local.attendance, remote.attendance, 'id'),
          bonusHours: { ...(local.bonusHours || {}), ...(remote.bonusHours || {}) },
          teamChat: mergeByKey(local.teamChat, remote.teamChat, 'id').slice(-100),
        };
        res.writeHead(200);
        res.end(JSON.stringify(merged));
      } catch (err) {
        res.writeHead(500);
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
      return;
    }
    if (req.method === 'POST') {
      try {
        const raw = await readRequestBody(req);
        const body = JSON.parse(raw || '{}');
        const current = fs.existsSync(STORE_DATA_FILE)
          ? JSON.parse(fs.readFileSync(STORE_DATA_FILE, 'utf8') || '{}')
          : { orders: [], users: [], consults: [], feedbacks: [], shifts: [], attendance: [], bonusHours: {}, teamChat: [] };
        const nextData = body.mode === 'replace'
          ? {
              updatedAt: new Date().toISOString(),
              orders: Array.isArray(body.orders) ? body.orders : [],
              users: Array.isArray(body.users) ? body.users : [],
              consults: Array.isArray(body.consults) ? body.consults : [],
              feedbacks: Array.isArray(body.feedbacks) ? body.feedbacks : [],
              shifts: Array.isArray(body.shifts) ? body.shifts : [],
              attendance: Array.isArray(body.attendance) ? body.attendance : [],
              bonusHours: body.bonusHours && typeof body.bonusHours === 'object' ? body.bonusHours : {},
              teamChat: Array.isArray(body.teamChat) ? body.teamChat.slice(-100) : [],
            }
          : {
              updatedAt: new Date().toISOString(),
              orders: mergeByKey(current.orders, body.orders, 'orderCode'),
              users: mergeByKey(current.users, body.users, 'username'),
              consults: mergeByKey(current.consults, body.consults, 'code'),
              feedbacks: mergeByKey(current.feedbacks, body.feedbacks, 'code'),
              shifts: mergeByKey(current.shifts, body.shifts, 'id'),
              attendance: mergeByKey(current.attendance, body.attendance, 'id'),
              bonusHours: { ...(current.bonusHours || {}), ...(body.bonusHours || {}) },
              teamChat: mergeByKey(current.teamChat, body.teamChat, 'id').slice(-100),
            };
        fs.writeFileSync(STORE_DATA_FILE, JSON.stringify(nextData, null, 2) + '\n', 'utf8');
        const gitResult = await syncFileToGit('store-data.json', 'chore: sync store-data.json from local admin');
        res.writeHead(200);
        res.end(JSON.stringify({
          ok: true,
          mode: 'local-git-sync',
          pushed: gitResult.pushed,
          detail: gitResult.detail,
          data: nextData,
        }));
      } catch (err) {
        res.writeHead(500);
        res.end(JSON.stringify({ ok: false, error: err.message || 'Sync failed' }));
      }
      return;
    }
    res.writeHead(405);
    res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
    return;
  }

  let relPath = pathname === '/' ? 'admin.html' : pathname.replace(/^\/+/, '');
  const safePath = path.normalize(path.join(ROOT_DIR, relPath));
  if (!safePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  let target = safePath;
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, 'index.html');
  }
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  const ext = path.extname(target).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(target).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`OSCAL GEAR Local Admin Server running at http://127.0.0.1:${PORT}/admin.html`);
  console.log('Moi thay doi khi bam Dong bo se tu dong luu site-config.json va push len GitHub/Vercel.');
});
