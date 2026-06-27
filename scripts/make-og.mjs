// Generates a branded 1200x630 Open Graph / social-share image at public/og.png.
// Swap with a real food photo later for best results. Run: node scripts/make-og.mjs
import sharp from 'sharp';

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="red" cx="22%" cy="28%" r="60%">
      <stop offset="0%" stop-color="#b31217" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#b31217" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="gold" cx="86%" cy="86%" r="55%">
      <stop offset="0%" stop-color="#e8b85a" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#e8b85a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="title" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#f3d79b"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="630" fill="#0B0B0B"/>
  <rect width="1200" height="630" fill="url(#red)"/>
  <rect width="1200" height="630" fill="url(#gold)"/>
  <rect x="20" y="20" width="1160" height="590" rx="28" fill="none" stroke="#ffffff" stroke-opacity="0.12"/>

  <!-- monogram -->
  <circle cx="100" cy="96" r="34" fill="#b31217"/>
  <text x="100" y="106" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700"
        fill="#f3d79b" text-anchor="middle">PS</text>
  <text x="152" y="105" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700"
        fill="#f6f1e9" letter-spacing="1">Nasi Malam Pak Sui</text>

  <!-- headline -->
  <text x="80" y="320" font-family="Arial, Helvetica, sans-serif" font-size="104" font-weight="800"
        fill="url(#title)" letter-spacing="-2">Nasi Malam</text>
  <text x="80" y="430" font-family="Arial, Helvetica, sans-serif" font-size="104" font-weight="800"
        fill="url(#title)" letter-spacing="-2">Pak Sui</text>

  <!-- subline -->
  <text x="84" y="492" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="500"
        fill="#f6f1e9" fill-opacity="0.72">Indonesian Night Kitchen · Medan</text>

  <!-- footer -->
  <rect x="80" y="536" width="1040" height="1" fill="#ffffff" fill-opacity="0.12"/>
  <text x="80" y="582" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="600"
        fill="#e8b85a">Open daily 11:00 – 23:00</text>
  <text x="1120" y="582" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="500"
        fill="#f6f1e9" fill-opacity="0.7" text-anchor="end">GrabFood · GoFood · WhatsApp</text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og.png');
console.log('Wrote public/og.png (1200x630)');
