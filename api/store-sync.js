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

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const ghToken = process.env.GITHUB_TOKEN;
  const ghRepo = process.env.GITHUB_REPO;
  const ghBranch = process.env.GITHUB_BRANCH || 'main';
  const emptyData = {
    orders: [],
    users: [],
    consults: [],
    feedbacks: [],
    shifts: [],
    attendance: [],
    bonusHours: {},
    teamChat: [],
  };

  if (!ghToken || !ghRepo) {
    if (req.method === 'GET') {
      res.status(200).json(emptyData);
    } else {
      res.status(503).json({ ok: false, error: 'Chưa cấu hình GITHUB_TOKEN và GITHUB_REPO trên Vercel.' });
    }
    return;
  }

  const apiUrl = `https://api.github.com/repos/${ghRepo}/contents/store-data.json`;

  if (req.method === 'GET') {
    try {
      const r = await fetch(`${apiUrl}?ref=${ghBranch}`, {
        headers: {
          Authorization: `Bearer ${ghToken}`,
          Accept: 'application/vnd.github+json',
        },
      });
      if (r.ok) {
        const data = await r.json();
        const decoded = Buffer.from(data.content || '', 'base64').toString('utf8');
        res.status(200).json(JSON.parse(decoded || JSON.stringify(emptyData)));
        return;
      }
    } catch {
      // Fallback below
    }
    res.status(200).json(emptyData);
    return;
  }

  if (req.method === 'POST') {
    try {
      let body = req.body || {};
      if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch { body = {}; }
      }

      let sha;
      let current = { ...emptyData };
      const getRes = await fetch(`${apiUrl}?ref=${ghBranch}`, {
        headers: {
          Authorization: `Bearer ${ghToken}`,
          Accept: 'application/vnd.github+json',
        },
      });
      if (getRes.ok) {
        const existing = await getRes.json();
        sha = existing.sha;
        try {
          current = JSON.parse(Buffer.from(existing.content || '', 'base64').toString('utf8') || '{}');
        } catch {}
      }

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

      const contentB64 = Buffer.from(JSON.stringify(nextData, null, 2), 'utf8').toString('base64');
      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${ghToken}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: 'chore: sync store-data.json',
          content: contentB64,
          branch: ghBranch,
          ...(sha ? { sha } : {}),
        }),
      });

      if (!putRes.ok) {
        const errText = await putRes.text();
        res.status(500).json({ ok: false, error: errText });
        return;
      }
      res.status(200).json({ ok: true, data: nextData });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message || 'Sync failed' });
    }
    return;
  }

  res.status(405).json({ ok: false, error: 'Method not allowed' });
};
