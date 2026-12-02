import fs from 'node:fs';
import path from 'node:path';
import LZString from 'lz-string';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolvePhotoUrl(raw = '') {
  if (!raw) return '';
  if (raw.startsWith('cld:')) {
    const parts = raw.split(':');
    if (parts.length >= 3) {
      return `https://res.cloudinary.com/${parts[1]}/image/upload/w_900,q_auto,f_auto/${parts.slice(2).join(':')}`;
    }
  }
  return /^https:\/\/res\.cloudinary\.com\//i.test(raw) ? raw : '';
}

export default function handler(req, res) {
  try {
    const htmlPath = path.join(process.cwd(), 'index.html');
    let html = fs.readFileSync(htmlPath, 'utf8');

    const { d = '', to = '', deg = '', img = '' } = req.query || {};
    let recipientName = to;
    let degreeName = deg;
    let role = 'friend';
    let previewImg = resolvePhotoUrl(img);

    if (d) {
      try {
        const decoded = LZString.decompressFromEncodedURIComponent(d);
        if (decoded) {
          const parsed = JSON.parse(decoded);
          if (Array.isArray(parsed)) {
            role = parsed[0] === 'g' ? 'graduand' : 'friend';
            recipientName = parsed[1] || '';
            degreeName = parsed[2] || '';
            if (Array.isArray(parsed[7]) && parsed[7][0]) {
              previewImg = resolvePhotoUrl(parsed[7][0]);
            }
          }
        }
      } catch {
        // Ignore malformed preview payload and serve default tags
      }
    }

    if (recipientName) {
      const safeName = escapeHtml(recipientName.slice(0, 60));
      const safeDeg = escapeHtml(degreeName.slice(0, 80));
      const ogTitle =
        role === 'graduand'
          ? `🎓 ${safeName}'s Graduation & After-Party Invite`
          : `🎓 Congratulations ${safeName}! — Graduation Tribute`;
      const ogDesc = safeDeg
        ? `Tap to open ${safeName}'s interactive graduation card celebrating ${safeDeg}.`
        : `Tap to unseal ${safeName}'s interactive graduation card.`;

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

      if (previewImg) {
        const safeImg = escapeHtml(previewImg);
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