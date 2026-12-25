const nodemailer = require('nodemailer');

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  try {
    let body = req.body || {};
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }
    const { email, code, username } = body;
    if (!email || !code) {
      res.status(400).json({ ok: false, error: 'Missing email or code' });
      return;
    }

    const gmailUser = process.env.GMAIL_USER;
    const gmailPass = process.env.GMAIL_APP_PASSWORD;

    if (!gmailUser || !gmailPass) {
      res.status(503).json({
        ok: false,
        error: 'Chưa cấu hình GMAIL_USER / GMAIL_APP_PASSWORD trên máy chủ Vercel.',
      });
      return;
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    await transporter.sendMail({
      from: `"OSCAL GEAR" <${gmailUser}>`,
      to: email,
      subject: `[OSCAL GEAR] Mã xác nhận khôi phục mật khẩu: ${code}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:10px;">
          <h2 style="color:#2563eb;margin-top:0;">OSCAL GEAR — Khôi phục mật khẩu</h2>
          <p>Xin chào <strong>${String(username || 'bạn')}</strong>,</p>
          <p>Mã xác nhận 6 số để đặt lại mật khẩu tài khoản của bạn là:</p>
          <div style="font-size:28px;font-weight:800;letter-spacing:6px;padding:14px 20px;background:#f1f5f9;border-radius:8px;text-align:center;color:#0f172a;margin:16px 0;">
            ${String(code)}
          </div>
          <p style="color:#64748b;font-size:13px;">Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
        </div>
      `,
    });

    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message || 'Send mail failed' });
  }
};
