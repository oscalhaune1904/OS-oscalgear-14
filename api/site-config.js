module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const ghToken = process.env.GITHUB_TOKEN;
  const ghRepo = process.env.GITHUB_REPO; // format: owner/repo
  const ghBranch = process.env.GITHUB_BRANCH || 'main';

  if (req.method === 'GET') {
    if (ghToken && ghRepo) {
      try {
        const r = await fetch(`https://api.github.com/repos/${ghRepo}/contents/site-config.json?ref=${ghBranch}`, {
          headers: {
            Authorization: `Bearer ${ghToken}`,
            Accept: 'application/vnd.github+json',
          },
        });
        if (r.ok) {
          const data = await r.json();
          const decoded = Buffer.from(data.content || '', 'base64').toString('utf8');
          res.status(200).json(JSON.parse(decoded || '{}'));
          return;
        }
      } catch {
        // Fallback below
      }
    }
    res.status(200).json({});
    return;
  }

  if (req.method === 'POST') {
    try {
      let body = req.body || {};
      if (typeof body === 'string') {
        try {
          body = JSON.parse(body);
        } catch {
          body = {};
        }
      }

      if (!ghToken || !ghRepo) {
        res.status(503).json({
          ok: false,
          error: 'Chưa cấu hình GITHUB_TOKEN và GITHUB_REPO trên Vercel.',
        });
        return;
      }

      const apiUrl = `https://api.github.com/repos/${ghRepo}/contents/site-config.json`;
      let sha;
      const getRes = await fetch(`${apiUrl}?ref=${ghBranch}`, {
        headers: {
          Authorization: `Bearer ${ghToken}`,
          Accept: 'application/vnd.github+json',
        },
      });
      if (getRes.ok) {
        const existing = await getRes.json();
        sha = existing.sha;
      }

      const contentB64 = Buffer.from(JSON.stringify(body, null, 2), 'utf8').toString('base64');
      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${ghToken}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: 'chore: update site-config.json from OSCAL Studio',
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

      res.status(200).json({ ok: true });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message || 'Save failed' });
    }
    return;
  }

  res.status(405).json({ ok: false, error: 'Method not allowed' });
};
