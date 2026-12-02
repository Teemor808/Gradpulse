import fs from 'node:fs';
import path from 'node:path';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default function handler(req, res) {
  try {
    const htmlPath = path.join(process.cwd(), 'index.html');
    let html = fs.readFileSync(htmlPath, 'utf8');

    const { to = '', deg = '', img = '' } = req.query || {};

    if (to) {
      const safeName = escapeHtml(to.slice(0, 60));
      const safeDeg = escapeHtml(deg.slice(0, 80));
      const ogTitle = `🎓 Congratulations ${safeName}! — Graduation Tribute`;
      const ogDesc = safeDeg
        ? `Tap to open ${safeName}'s interactive graduation card celebrating ${safeDeg}.`
        : `Tap to unseal ${safeName}'s interactive graduation card and wishes.`;

      html = html
        .replace(/<title>.*?<\/title>/, `<title>${ogTitle}</title>`)
        .replace(
          /<meta property="og:title" content=".*?" \/>/,
          `<meta property="og:title" content="${ogTitle}" />`
        )
        .replace(
          /<meta property="og:description" content=".*?" \/>/,
          `<meta property="og:description" content="${ogDesc}" />`
        );

      if (img && /^https:\/\/res\.cloudinary\.com\//i.test(img)) {
        const safeImg = escapeHtml(img);
        html = html.replace(
          /<meta property="og:image" content=".*?" \/>/,
          `<meta property="og:image" content="${safeImg}" />`
        );
      }
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch (err) {
    console.error('Preview error:', err);
    return res.redirect(302, '/');
  }
}