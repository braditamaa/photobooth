const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// Ensure required directories exist
const assetsTemplatesDir = path.join(__dirname, '..', 'assets', 'templates');
const assetsThumbnailsDir = path.join(__dirname, '..', 'assets', 'thumbnails');

if (!fs.existsSync(assetsTemplatesDir)) {
  fs.mkdirSync(assetsTemplatesDir, { recursive: true });
}
if (!fs.existsSync(assetsThumbnailsDir)) {
  fs.mkdirSync(assetsThumbnailsDir, { recursive: true });
}

// 16 templates definitions matching defaultTemplates
const TEMPLATES = [
  { name: 'Classic 4R', filename: 'classic_4r', width: 1200, height: 1800, slots: [{x:60,y:60,width:1080,height:1440}] },
  { name: 'Minimalist White', filename: 'minimalist_white', width: 1200, height: 1800, slots: [{x:100,y:100,width:1000,height:1400}] },
  { name: 'Corporate Event', filename: 'corporate_event', width: 1200, height: 1800, slots: [{x:60,y:200,width:1080,height:1200}] },
  
  { name: 'Wedding Frame', filename: 'wedding_frame', width: 1200, height: 1800, slots: [{x:60,y:100,width:1080,height:700},{x:60,y:860,width:1080,height:700}] },
  { name: 'Black Gold Premium', filename: 'black_gold_premium', width: 1200, height: 1800, slots: [{x:60,y:120,width:1080,height:680},{x:60,y:860,width:1080,height:680}] },
  { name: 'Duo Side by Side', filename: 'duo_side_by_side', width: 1800, height: 1200, slots: [{x:40,y:40,width:850,height:1120},{x:920,y:40,width:850,height:1120}] },
  
  { name: 'Strip 2x6', filename: 'strip_2x6', width: 600, height: 1800, slots: [{x:30,y:30,width:540,height:390},{x:30,y:450,width:540,height:390},{x:30,y:870,width:540,height:390},{x:30,y:1290,width:540,height:390}] },
  { name: 'Strip 3 Panel', filename: 'strip_3_panel', width: 600, height: 1800, slots: [{x:30,y:40,width:540,height:540},{x:30,y:620,width:540,height:540},{x:30,y:1200,width:540,height:540}] },
  
  { name: 'Grid 2x2', filename: 'grid_2x2', width: 1200, height: 1200, slots: [{x:30,y:30,width:560,height:560},{x:610,y:30,width:560,height:560},{x:30,y:610,width:560,height:560},{x:610,y:610,width:560,height:560}] },
  { name: 'Grid 3 Horizontal', filename: 'grid_3_horizontal', width: 1800, height: 800, slots: [{x:30,y:30,width:560,height:740},{x:620,y:30,width:560,height:740},{x:1210,y:30,width:560,height:740}] },
  { name: 'Grid 1+2 Layout', filename: 'grid_1_2_layout', width: 1200, height: 1800, slots: [{x:40,y:40,width:1120,height:880},{x:40,y:950,width:545,height:800},{x:615,y:950,width:545,height:800}] },
  { name: 'Grid 2+1 Layout', filename: 'grid_2_1_layout', width: 1200, height: 1800, slots: [{x:40,y:40,width:545,height:800},{x:615,y:40,width:545,height:800},{x:40,y:870,width:1120,height:880}] },
  { name: 'Grid 6 Panel', filename: 'grid_6_panel', width: 1200, height: 1800, slots: [{x:25,y:25,width:375,height:560},{x:412,y:25,width:375,height:560},{x:800,y:25,width:375,height:560},{x:25,y:610,width:375,height:560},{x:412,y:610,width:375,height:560},{x:800,y:610,width:375,height:560}] },
  
  { name: 'Birthday Frame', filename: 'birthday_frame', width: 1200, height: 1800, slots: [{x:60,y:80,width:540,height:700},{x:600,y:80,width:540,height:700},{x:180,y:840,width:840,height:700}] },
  { name: 'Fun Colorful', filename: 'fun_colorful', width: 1200, height: 1800, slots: [{x:40,y:40,width:560,height:420},{x:620,y:40,width:560,height:420},{x:40,y:500,width:560,height:420},{x:620,y:500,width:560,height:420}] },
  { name: 'Mosaic Mix', filename: 'mosaic_mix', width: 1200, height: 1200, slots: [{x:30,y:30,width:760,height:560},{x:810,y:30,width:360,height:270},{x:810,y:320,width:360,height:270},{x:30,y:610,width:560,height:560},{x:610,y:610,width:560,height:560}] },
];

function generateSvgOverlay(template) {
  const w = template.width;
  const h = template.height;
  const slots = template.slots;

  const cutout = `M 0 0 h ${w} v ${h} h -${w} z ` + 
    slots.map(s => `M ${s.x} ${s.y} h ${s.width} v ${s.height} h -${s.width} z`).join(' ');

  let bgFill = '#ffffff';
  let decor = '';

  const name = template.name.toLowerCase();
  
  if (name.includes('black gold')) {
    bgFill = '#0f0f11';
    decor = `
      <!-- Corner decorations -->
      <path d="M 0 0 L 120 0 L 0 120 Z" fill="url(#gold)" opacity="0.7" />
      <path d="M ${w} 0 L ${w - 120} 0 L ${w} 120 Z" fill="url(#gold)" opacity="0.7" />
      <path d="M 0 ${h} L 120 ${h} L 0 ${h - 120} Z" fill="url(#gold)" opacity="0.7" />
      <path d="M ${w} ${h} L ${w - 120} ${h} L ${w} ${h - 120} Z" fill="url(#gold)" opacity="0.7" />
      
      <!-- Frame lines -->
      <rect x="25" y="25" width="${w - 50}" height="${h - 50}" fill="none" stroke="url(#gold)" stroke-width="4" rx="10" />
      <rect x="35" y="35" width="${w - 70}" height="${h - 70}" fill="none" stroke="url(#gold)" stroke-dasharray="12, 6" stroke-width="1.5" rx="8" opacity="0.8" />
      
      <!-- Premium Text -->
      <text x="${w / 2}" y="${h - 60}" font-family="'Outfit', sans-serif" font-size="44" font-weight="900" letter-spacing="8" fill="url(#gold)" text-anchor="middle">ARCHANA PHOTOBOOTH</text>
      <text x="${w / 2}" y="${h - 25}" font-family="'Outfit', sans-serif" font-size="18" font-weight="600" letter-spacing="4" fill="#ffffff" text-anchor="middle" opacity="0.8">PREMIUM VIP SELECTION</text>
    `;
  } else if (name.includes('wedding')) {
    bgFill = 'url(#rose-grad)';
    decor = `
      <!-- Frame border -->
      <rect x="25" y="25" width="${w - 50}" height="${h - 50}" fill="none" stroke="#e1a8a2" stroke-width="3" rx="15" />
      <rect x="35" y="35" width="${w - 70}" height="${h - 70}" fill="none" stroke="#f6d3cf" stroke-width="1.5" rx="12" />
      
      <!-- Cursive text -->
      <text x="${w / 2}" y="${h - 75}" font-family="Georgia, serif" font-style="italic" font-size="52" font-weight="bold" fill="#753d37" text-anchor="middle">Our Wedding</text>
      <text x="${w / 2}" y="${h - 35}" font-family="'Outfit', sans-serif" font-size="20" font-weight="500" letter-spacing="4" fill="#a46962" text-anchor="middle">FOREVER TOGETHER • ARCHANA BOOTH</text>
    `;
  } else if (name.includes('corporate')) {
    bgFill = '#0b0f19'; // deep corporate blue
    decor = `
      <!-- Tech Grid Lines -->
      <line x1="0" y1="120" x2="${w}" y2="120" stroke="#1d2d44" stroke-width="2.5" />
      <rect x="20" y="20" width="${w - 40}" height="${h - 40}" fill="none" stroke="#3b82f6" stroke-width="2.5" rx="4" opacity="0.6" />
      
      <!-- Title -->
      <text x="${w / 2}" y="80" font-family="'Outfit', sans-serif" font-size="34" font-weight="800" fill="#3b82f6" letter-spacing="5" text-anchor="middle">ARCHANA ANNUAL EVENT</text>
      <text x="${w / 2}" y="${h - 40}" font-family="'Outfit', sans-serif" font-size="22" font-weight="500" fill="#64748b" letter-spacing="6" text-anchor="middle">MEMORIES TO CHERISH</text>
    `;
  } else if (name.includes('birthday')) {
    bgFill = '#fffdf9';
    decor = `
      <!-- Balloons & Confetti -->
      <circle cx="100" cy="180" r="12" fill="#ff7675" opacity="0.8" />
      <circle cx="180" cy="220" r="8" fill="#74b9ff" opacity="0.8" />
      <circle cx="${w - 120}" cy="150" r="10" fill="#ffeaa7" opacity="0.8" />
      
      <!-- Confetti sprinkles -->
      <rect x="150" y="100" width="8" height="15" rx="2" fill="#55efc4" transform="rotate(30)" />
      <rect x="${w - 200}" y="120" width="6" height="12" rx="2" fill="#fd79a8" transform="rotate(-15)" />
      
      <circle cx="120" cy="${h - 140}" r="10" fill="#74b9ff" opacity="0.8" />
      <circle cx="${w - 120}" cy="${h - 140}" r="14" fill="#ff7675" opacity="0.8" />
      
      <!-- Banner -->
      <text x="${w / 2}" y="${h - 75}" font-family="'Outfit', sans-serif" font-size="54" font-weight="900" fill="#ff4757" letter-spacing="1" text-anchor="middle">HAPPY BIRTHDAY!</text>
      <text x="${w / 2}" y="${h - 30}" font-family="'Outfit', sans-serif" font-size="22" font-weight="700" fill="#2f3542" letter-spacing="4" text-anchor="middle">ARCHANA CELEBRATIONS 🎉</text>
    `;
  } else if (name.includes('fun colorful')) {
    bgFill = 'url(#neon-grad)';
    decor = `
      <!-- stickers -->
      <circle cx="70" cy="70" r="28" fill="#ffeaa7" stroke="#1e272e" stroke-width="4" />
      <text x="70" y="78" font-family="'Outfit', sans-serif" font-size="28" font-weight="bold" fill="#1e272e" text-anchor="middle">✌️</text>
      
      <circle cx="${w - 70}" cy="70" r="28" fill="#ff7675" stroke="#1e272e" stroke-width="4" />
      <text x="${w - 70}" y="79" font-family="'Outfit', sans-serif" font-size="26" font-weight="bold" fill="#1e272e" text-anchor="middle">🔥</text>
      
      <!-- Pop message -->
      <rect x="50" y="${h - 110}" width="200" height="60" fill="#38ada9" stroke="#1e272e" stroke-width="4" rx="12" transform="rotate(-6)" />
      <text x="150" y="${h - 72}" font-family="'Outfit', sans-serif" font-size="24" font-weight="900" fill="#ffffff" text-anchor="middle" transform="rotate(-6)">COOL TIMES</text>
      
      <text x="${w - 180}" y="${h - 70}" font-family="'Outfit', sans-serif" font-size="38" font-weight="900" fill="#1e272e" text-anchor="middle">SMILE!</text>
      <text x="${w - 180}" y="${h - 35}" font-family="'Outfit', sans-serif" font-size="18" font-weight="700" fill="#1e272e" text-anchor="middle">ARCHANA PHOTOBOOTH</text>
    `;
  } else if (name.includes('strip 2x6') || name.includes('strip 3 panel')) {
    bgFill = '#ffffff';
    let holes = '';
    const holeSpacing = 55;
    for (let y = 15; y < h; y += holeSpacing) {
      holes += `<rect x="6" y="${y}" width="10" height="15" rx="2" fill="#0f0f11" />`;
      holes += `<rect x="${w - 16}" y="${y}" width="10" height="15" rx="2" fill="#0f0f11" />`;
    }
    
    decor = `
      <!-- Sprocket holes for authentic retro film strip feel! -->
      ${holes}
      
      <!-- Film frames borders -->
      <rect x="24" y="8" width="${w - 48}" height="${h - 16}" fill="none" stroke="#111" stroke-width="2" />
      
      <!-- Bottom Branding -->
      <text x="${w / 2}" y="${h - 35}" font-family="'Outfit', sans-serif" font-size="22" font-weight="900" fill="#111111" letter-spacing="4" text-anchor="middle">ARCHANA STRIP</text>
    `;
  } else if (name.includes('minimalist white') || name.includes('classic 4r') || name.includes('duo side by side')) {
    bgFill = '#ffffff';
    decor = `
      <rect x="25" y="25" width="${w - 50}" height="${h - 50}" fill="none" stroke="#ececec" stroke-width="2" rx="4" />
      <text x="${w / 2}" y="${h - 40}" font-family="'Outfit', sans-serif" font-size="24" font-weight="600" fill="#333333" letter-spacing="6" text-anchor="middle">ARCHANA PHOTOBOOTH</text>
    `;
  } else {
    // Elegant fallback: Dark gradient with simple gold lines
    bgFill = '#121214';
    decor = `
      <!-- Gold frame -->
      <rect x="20" y="20" width="${w - 40}" height="${h - 40}" fill="none" stroke="url(#gold)" stroke-width="3" rx="8" />
      <!-- Small brand logo -->
      <text x="${w / 2}" y="${h - 40}" font-family="'Outfit', sans-serif" font-size="26" font-weight="900" fill="url(#gold)" letter-spacing="5" text-anchor="middle">ARCHANA PHOTOBOOTH</text>
    `;
  }

  return `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffeeb4" />
          <stop offset="50%" stop-color="#d4a853" />
          <stop offset="100%" stop-color="#936d1a" />
        </linearGradient>
        <linearGradient id="rose-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fff6f6" />
          <stop offset="100%" stop-color="#ffebeb" />
        </linearGradient>
        <linearGradient id="neon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffa8b6" />
          <stop offset="100%" stop-color="#ff7eb3" />
        </linearGradient>
      </defs>

      <!-- Main cutout base -->
      <path d="${cutout}" fill="${bgFill}" fill-rule="evenodd" />

      <!-- Borders around slots -->
      ${slots.map(s => `
        <rect x="${s.x - 1.5}" y="${s.y - 1.5}" width="${s.width + 3}" height="${s.height + 3}"
              fill="none" stroke="${bgFill === '#ffffff' ? '#e2e8f0' : 'rgba(255,255,255,0.08)'}" stroke-width="3" />
      `).join('')}

      <!-- Custom decorations -->
      ${decor}
    </svg>
  `;
}

function generateSvgThumbnailBackground(template) {
  const w = template.width;
  const h = template.height;
  const slots = template.slots;

  // Render a base with mock photo gradients
  const baseGradColors = [
    'linear-gradient-0', // #a1c4fd -> #c2e9fb (blue)
    'linear-gradient-1', // #ff9a9e -> #fecfef (pink)
    'linear-gradient-2', // #f6d365 -> #fda085 (orange)
    'linear-gradient-3', // #d4fc79 -> #96e6a1 (green)
    'linear-gradient-4', // #84fab0 -> #8fd3f4 (teal)
    'linear-gradient-5', // #cfd9df -> #e2ebf0 (grey)
  ];

  const rects = slots.map((s, i) => `
    <rect x="${s.x}" y="${s.y}" width="${s.width}" height="${s.height}" fill="url(#mock-${i % 6})" />
    <!-- Camera emoji or silhouette inside -->
    <text x="${s.x + s.width / 2}" y="${s.y + s.height / 2 + 15}" font-family="Outfit, sans-serif" font-size="${Math.min(s.width, s.height) / 4}" fill="#ffffff" text-anchor="middle" opacity="0.4">📷</text>
  `).join('');

  return `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="mock-0" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#a1c4fd" /><stop offset="100%" stop-color="#c2e9fb" />
        </linearGradient>
        <linearGradient id="mock-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ff9a9e" /><stop offset="100%" stop-color="#fecfef" />
        </linearGradient>
        <linearGradient id="mock-2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f6d365" /><stop offset="100%" stop-color="#fda085" />
        </linearGradient>
        <linearGradient id="mock-3" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#d4fc79" /><stop offset="100%" stop-color="#96e6a1" />
        </linearGradient>
        <linearGradient id="mock-4" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#84fab0" /><stop offset="100%" stop-color="#8fd3f4" />
        </linearGradient>
        <linearGradient id="mock-5" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#cfd9df" /><stop offset="100%" stop-color="#e2ebf0" />
        </linearGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="#111115" />
      ${rects}
    </svg>
  `;
}

async function run() {
  console.log('[Assets Gen] Starting template asset generation...');

  for (const t of TEMPLATES) {
    const overlayPath = path.join(assetsTemplatesDir, `${t.filename}.png`);
    const thumbnailPath = path.join(assetsThumbnailsDir, `${t.filename}.png`);

    try {
      // 1. Generate Overlay
      const svgOverlay = generateSvgOverlay(t);
      const overlayBuffer = await sharp(Buffer.from(svgOverlay))
        .png()
        .toBuffer();
      fs.writeFileSync(overlayPath, overlayBuffer);
      console.log(`[Assets Gen] Generated overlay: ${t.name} -> ${overlayPath}`);

      // 2. Generate Thumbnail (mock background + overlay)
      const svgBg = generateSvgThumbnailBackground(t);
      const bgBuffer = await sharp(Buffer.from(svgBg))
        .png()
        .toBuffer();

      const compositeBuffer = await sharp(bgBuffer)
        .composite([{ input: overlayBuffer, left: 0, top: 0 }])
        .png()
        .toBuffer();

      // Resize composite to make it a fast loading thumbnail (height of ~300 max)
      const isPortrait = t.height > t.width;
      const resizeOptions = isPortrait 
        ? { height: 300 } 
        : { width: 300 };

      await sharp(compositeBuffer)
        .resize(resizeOptions)
        .png()
        .toFile(thumbnailPath);

      console.log(`[Assets Gen] Generated thumbnail: ${t.name} -> ${thumbnailPath}`);
    } catch (error) {
      console.error(`[Assets Gen] Error generating assets for ${t.name}:`, error);
    }
  }

  console.log('[Assets Gen] Completed template asset generation successfully!');
}

run();
