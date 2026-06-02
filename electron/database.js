const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

let db = null;

/**
 * Default packages data
 */
const DEFAULT_PACKAGES = [
  { name: '1x Cetak', print_count: 1, is_digital_only: 0, price: 20000 },
  { name: '2x Cetak', print_count: 2, is_digital_only: 0, price: 35000 },
  { name: 'Digital Only', print_count: 0, is_digital_only: 1, price: 10000 },
];

/**
 * Default templates data (16 templates with grid layouts)
 */
const DEFAULT_TEMPLATES = [
  // Single Photo
  { name: 'Classic 4R', thumbnail_path: 'assets/thumbnails/classic_4r.png', overlay_path: 'assets/templates/classic_4r.png', canvas_width: 1200, canvas_height: 1800, photo_slots_json: JSON.stringify([{x:60,y:60,width:1080,height:1440}]) },
  { name: 'Minimalist White', thumbnail_path: 'assets/thumbnails/minimalist_white.png', overlay_path: 'assets/templates/minimalist_white.png', canvas_width: 1200, canvas_height: 1800, photo_slots_json: JSON.stringify([{x:100,y:100,width:1000,height:1400}]) },
  { name: 'Corporate Event', thumbnail_path: 'assets/thumbnails/corporate_event.png', overlay_path: 'assets/templates/corporate_event.png', canvas_width: 1200, canvas_height: 1800, photo_slots_json: JSON.stringify([{x:60,y:200,width:1080,height:1200}]) },
  // Duo
  { name: 'Wedding Frame', thumbnail_path: 'assets/thumbnails/wedding_frame.png', overlay_path: 'assets/templates/wedding_frame.png', canvas_width: 1200, canvas_height: 1800, photo_slots_json: JSON.stringify([{x:60,y:100,width:1080,height:700},{x:60,y:860,width:1080,height:700}]) },
  { name: 'Black Gold Premium', thumbnail_path: 'assets/thumbnails/black_gold_premium.png', overlay_path: 'assets/templates/black_gold_premium.png', canvas_width: 1200, canvas_height: 1800, photo_slots_json: JSON.stringify([{x:60,y:120,width:1080,height:680},{x:60,y:860,width:1080,height:680}]) },
  { name: 'Duo Side by Side', thumbnail_path: 'assets/thumbnails/duo_side_by_side.png', overlay_path: 'assets/templates/duo_side_by_side.png', canvas_width: 1800, canvas_height: 1200, photo_slots_json: JSON.stringify([{x:40,y:40,width:850,height:1120},{x:920,y:40,width:850,height:1120}]) },
  // Strip
  { name: 'Strip 2x6', thumbnail_path: 'assets/thumbnails/strip_2x6.png', overlay_path: 'assets/templates/strip_2x6.png', canvas_width: 600, canvas_height: 1800, photo_slots_json: JSON.stringify([{x:30,y:30,width:540,height:390},{x:30,y:450,width:540,height:390},{x:30,y:870,width:540,height:390},{x:30,y:1290,width:540,height:390}]) },
  { name: 'Strip 3 Panel', thumbnail_path: 'assets/thumbnails/strip_3_panel.png', overlay_path: 'assets/templates/strip_3_panel.png', canvas_width: 600, canvas_height: 1800, photo_slots_json: JSON.stringify([{x:30,y:40,width:540,height:540},{x:30,y:620,width:540,height:540},{x:30,y:1200,width:540,height:540}]) },
  // Grid
  { name: 'Grid 2x2', thumbnail_path: 'assets/thumbnails/grid_2x2.png', overlay_path: 'assets/templates/grid_2x2.png', canvas_width: 1200, canvas_height: 1200, photo_slots_json: JSON.stringify([{x:30,y:30,width:560,height:560},{x:610,y:30,width:560,height:560},{x:30,y:610,width:560,height:560},{x:610,y:610,width:560,height:560}]) },
  { name: 'Grid 3 Horizontal', thumbnail_path: 'assets/thumbnails/grid_3_horizontal.png', overlay_path: 'assets/templates/grid_3_horizontal.png', canvas_width: 1800, canvas_height: 800, photo_slots_json: JSON.stringify([{x:30,y:30,width:560,height:740},{x:620,y:30,width:560,height:740},{x:1210,y:30,width:560,height:740}]) },
  { name: 'Grid 1+2 Layout', thumbnail_path: 'assets/thumbnails/grid_1_2_layout.png', overlay_path: 'assets/templates/grid_1_2_layout.png', canvas_width: 1200, canvas_height: 1800, photo_slots_json: JSON.stringify([{x:40,y:40,width:1120,height:880},{x:40,y:950,width:545,height:800},{x:615,y:950,width:545,height:800}]) },
  { name: 'Grid 2+1 Layout', thumbnail_path: 'assets/thumbnails/grid_2_1_layout.png', overlay_path: 'assets/templates/grid_2_1_layout.png', canvas_width: 1200, canvas_height: 1800, photo_slots_json: JSON.stringify([{x:40,y:40,width:545,height:800},{x:615,y:40,width:545,height:800},{x:40,y:870,width:1120,height:880}]) },
  { name: 'Grid 6 Panel', thumbnail_path: 'assets/thumbnails/grid_6_panel.png', overlay_path: 'assets/templates/grid_6_panel.png', canvas_width: 1200, canvas_height: 1800, photo_slots_json: JSON.stringify([{x:25,y:25,width:375,height:560},{x:412,y:25,width:375,height:560},{x:800,y:25,width:375,height:560},{x:25,y:610,width:375,height:560},{x:412,y:610,width:375,height:560},{x:800,y:610,width:375,height:560}]) },
  // Collage / Mixed
  { name: 'Birthday Frame', thumbnail_path: 'assets/thumbnails/birthday_frame.png', overlay_path: 'assets/templates/birthday_frame.png', canvas_width: 1200, canvas_height: 1800, photo_slots_json: JSON.stringify([{x:60,y:80,width:540,height:700},{x:600,y:80,width:540,height:700},{x:180,y:840,width:840,height:700}]) },
  { name: 'Fun Colorful', thumbnail_path: 'assets/thumbnails/fun_colorful.png', overlay_path: 'assets/templates/fun_colorful.png', canvas_width: 1200, canvas_height: 1800, photo_slots_json: JSON.stringify([{x:40,y:40,width:560,height:420},{x:620,y:40,width:560,height:420},{x:40,y:500,width:560,height:420},{x:620,y:500,width:560,height:420}]) },
  { name: 'Mosaic Mix', thumbnail_path: 'assets/thumbnails/mosaic_mix.png', overlay_path: 'assets/templates/mosaic_mix.png', canvas_width: 1200, canvas_height: 1200, photo_slots_json: JSON.stringify([{x:30,y:30,width:760,height:560},{x:810,y:30,width:360,height:270},{x:810,y:320,width:360,height:270},{x:30,y:610,width:560,height:560},{x:610,y:610,width:560,height:560}]) },
];

/**
 * Default settings
 */
const DEFAULT_SETTINGS = {
  brand_name: 'ARCHANA PHOTOBOOTH',
  admin_pin: '1234',
  countdown_duration: '3',
  default_print_count: '1',
  printer_name: '',
  output_folder: 'output',
  auto_print: '0',
};

/**
 * Initialize the SQLite database
 */
function initDatabase() {
  const dbDir = path.join(__dirname, '..', 'database');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const dbPath = path.join(dbDir, 'photobooth.sqlite');
  db = new Database(dbPath);

  // Enable WAL mode for better performance
  db.pragma('journal_mode = WAL');

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      print_count INTEGER DEFAULT 0,
      is_digital_only INTEGER DEFAULT 0,
      price REAL DEFAULT 0,
      is_active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      thumbnail_path TEXT,
      overlay_path TEXT,
      canvas_width INTEGER DEFAULT 1200,
      canvas_height INTEGER DEFAULT 1800,
      photo_slots_json TEXT,
      is_active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      package_name TEXT,
      template_name TEXT,
      total_photos INTEGER DEFAULT 0,
      print_count INTEGER DEFAULT 0,
      final_image_path TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      status TEXT DEFAULT 'active'
    );

    CREATE TABLE IF NOT EXISTS photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER,
      photo_path TEXT,
      slot_index INTEGER,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);

  // Seed default data
  seedDefaults();

  console.log('[Database] Initialized at:', dbPath);
  return db;
}

/**
 * Seed default packages, templates, and settings
 * Templates use name-based check to add new ones without duplicating
 */
function seedDefaults() {
  // Seed packages
  const packageCount = db.prepare('SELECT COUNT(*) as count FROM packages').get();
  if (packageCount.count === 0) {
    const insertPackage = db.prepare(
      'INSERT INTO packages (name, print_count, is_digital_only, price) VALUES (?, ?, ?, ?)'
    );
    const insertMany = db.transaction((packages) => {
      for (const pkg of packages) {
        insertPackage.run(pkg.name, pkg.print_count, pkg.is_digital_only, pkg.price);
      }
    });
    insertMany(DEFAULT_PACKAGES);
    console.log('[Database] Seeded default packages');
  }

  // Seed templates - check by name to add missing ones (allows adding new templates to existing DB)
  const existingNames = db.prepare('SELECT name FROM templates').all().map(r => r.name);
  const insertTemplate = db.prepare(
    'INSERT INTO templates (name, thumbnail_path, overlay_path, canvas_width, canvas_height, photo_slots_json) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insertTemplates = db.transaction((templates) => {
    let added = 0;
    for (const tmpl of templates) {
      if (!existingNames.includes(tmpl.name)) {
        insertTemplate.run(
          tmpl.name,
          tmpl.thumbnail_path,
          tmpl.overlay_path,
          tmpl.canvas_width,
          tmpl.canvas_height,
          tmpl.photo_slots_json
        );
        added++;
      }
    }
    if (added > 0) {
      console.log(`[Database] Added ${added} new templates`);
    }
  });
  insertTemplates(DEFAULT_TEMPLATES);

  // Update existing templates with new paths if they were empty or mismatching
  const updateTemplatePaths = db.prepare(`
    UPDATE templates 
    SET thumbnail_path = ?, overlay_path = ? 
    WHERE name = ? AND (thumbnail_path = '' OR thumbnail_path IS NULL OR thumbnail_path LIKE '%placeholder%')
  `);
  const updateMany = db.transaction((templates) => {
    let updated = 0;
    for (const tmpl of templates) {
      const result = updateTemplatePaths.run(tmpl.thumbnail_path, tmpl.overlay_path, tmpl.name);
      if (result.changes > 0) {
        updated += result.changes;
      }
    }
    if (updated > 0) {
      console.log(`[Database] Migrated/Updated ${updated} templates with asset paths`);
    }
  });
  updateMany(DEFAULT_TEMPLATES);

  // Seed settings
  const settingsCount = db.prepare('SELECT COUNT(*) as count FROM settings').get();
  if (settingsCount.count === 0) {
    const insertSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
    const insertMany = db.transaction((settings) => {
      for (const [key, value] of Object.entries(settings)) {
        insertSetting.run(key, value);
      }
    });
    insertMany(DEFAULT_SETTINGS);
    console.log('[Database] Seeded default settings');
  }
}

/**
 * Get the database instance
 */
function getDb() {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

module.exports = { initDatabase, getDb };
