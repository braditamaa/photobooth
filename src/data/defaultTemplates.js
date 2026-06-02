/**
 * Default templates data with grid layouts
 * Each template defines canvas size, photo slot positions, and category
 * Categories: single, duo, strip, grid, collage
 */
const defaultTemplates = [
  // ==========================================
  // Single Photo Templates
  // ==========================================
  {
    id: 1,
    name: 'Classic 4R',
    category: 'single',
    thumbnail_path: 'assets/thumbnails/classic_4r.png',
    overlay_path: 'assets/templates/classic_4r.png',
    canvas_width: 1200,
    canvas_height: 1800,
    photo_slots_json: JSON.stringify([
      { x: 60, y: 60, width: 1080, height: 1440 },
    ]),
    is_active: 1,
    icon: '🖼️',
  },
  {
    id: 2,
    name: 'Minimalist White',
    category: 'single',
    thumbnail_path: 'assets/thumbnails/minimalist_white.png',
    overlay_path: 'assets/templates/minimalist_white.png',
    canvas_width: 1200,
    canvas_height: 1800,
    photo_slots_json: JSON.stringify([
      { x: 100, y: 100, width: 1000, height: 1400 },
    ]),
    is_active: 1,
    icon: '⬜',
  },
  {
    id: 3,
    name: 'Corporate Event',
    category: 'single',
    thumbnail_path: 'assets/thumbnails/corporate_event.png',
    overlay_path: 'assets/templates/corporate_event.png',
    canvas_width: 1200,
    canvas_height: 1800,
    photo_slots_json: JSON.stringify([
      { x: 60, y: 200, width: 1080, height: 1200 },
    ]),
    is_active: 1,
    icon: '🏢',
  },

  // ==========================================
  // Duo (2 Photos) Templates
  // ==========================================
  {
    id: 4,
    name: 'Wedding Frame',
    category: 'duo',
    thumbnail_path: 'assets/thumbnails/wedding_frame.png',
    overlay_path: 'assets/templates/wedding_frame.png',
    canvas_width: 1200,
    canvas_height: 1800,
    photo_slots_json: JSON.stringify([
      { x: 60, y: 100, width: 1080, height: 700 },
      { x: 60, y: 860, width: 1080, height: 700 },
    ]),
    is_active: 1,
    icon: '💒',
  },
  {
    id: 5,
    name: 'Black Gold Premium',
    category: 'duo',
    thumbnail_path: 'assets/thumbnails/black_gold_premium.png',
    overlay_path: 'assets/templates/black_gold_premium.png',
    canvas_width: 1200,
    canvas_height: 1800,
    photo_slots_json: JSON.stringify([
      { x: 60, y: 120, width: 1080, height: 680 },
      { x: 60, y: 860, width: 1080, height: 680 },
    ]),
    is_active: 1,
    icon: '✨',
  },
  {
    id: 6,
    name: 'Duo Side by Side',
    category: 'duo',
    thumbnail_path: 'assets/thumbnails/duo_side_by_side.png',
    overlay_path: 'assets/templates/duo_side_by_side.png',
    canvas_width: 1800,
    canvas_height: 1200,
    photo_slots_json: JSON.stringify([
      { x: 40, y: 40, width: 850, height: 1120 },
      { x: 920, y: 40, width: 850, height: 1120 },
    ]),
    is_active: 1,
    icon: '📐',
  },

  // ==========================================
  // Strip Templates
  // ==========================================
  {
    id: 7,
    name: 'Strip 2x6',
    category: 'strip',
    thumbnail_path: 'assets/thumbnails/strip_2x6.png',
    overlay_path: 'assets/templates/strip_2x6.png',
    canvas_width: 600,
    canvas_height: 1800,
    photo_slots_json: JSON.stringify([
      { x: 30, y: 30, width: 540, height: 390 },
      { x: 30, y: 450, width: 540, height: 390 },
      { x: 30, y: 870, width: 540, height: 390 },
      { x: 30, y: 1290, width: 540, height: 390 },
    ]),
    is_active: 1,
    icon: '📸',
  },
  {
    id: 8,
    name: 'Strip 3 Panel',
    category: 'strip',
    thumbnail_path: 'assets/thumbnails/strip_3_panel.png',
    overlay_path: 'assets/templates/strip_3_panel.png',
    canvas_width: 600,
    canvas_height: 1800,
    photo_slots_json: JSON.stringify([
      { x: 30, y: 40, width: 540, height: 540 },
      { x: 30, y: 620, width: 540, height: 540 },
      { x: 30, y: 1200, width: 540, height: 540 },
    ]),
    is_active: 1,
    icon: '📋',
  },

  // ==========================================
  // Grid Templates
  // ==========================================
  {
    id: 9,
    name: 'Grid 2x2',
    category: 'grid',
    thumbnail_path: 'assets/thumbnails/grid_2x2.png',
    overlay_path: 'assets/templates/grid_2x2.png',
    canvas_width: 1200,
    canvas_height: 1200,
    photo_slots_json: JSON.stringify([
      { x: 30, y: 30, width: 560, height: 560 },
      { x: 610, y: 30, width: 560, height: 560 },
      { x: 30, y: 610, width: 560, height: 560 },
      { x: 610, y: 610, width: 560, height: 560 },
    ]),
    is_active: 1,
    icon: '⊞',
  },
  {
    id: 10,
    name: 'Grid 3 Horizontal',
    category: 'grid',
    thumbnail_path: 'assets/thumbnails/grid_3_horizontal.png',
    overlay_path: 'assets/templates/grid_3_horizontal.png',
    canvas_width: 1800,
    canvas_height: 800,
    photo_slots_json: JSON.stringify([
      { x: 30, y: 30, width: 560, height: 740 },
      { x: 620, y: 30, width: 560, height: 740 },
      { x: 1210, y: 30, width: 560, height: 740 },
    ]),
    is_active: 1,
    icon: '▤',
  },
  {
    id: 11,
    name: 'Grid 1+2 Layout',
    category: 'grid',
    thumbnail_path: 'assets/thumbnails/grid_1_2_layout.png',
    overlay_path: 'assets/templates/grid_1_2_layout.png',
    canvas_width: 1200,
    canvas_height: 1800,
    photo_slots_json: JSON.stringify([
      { x: 40, y: 40, width: 1120, height: 880 },
      { x: 40, y: 950, width: 545, height: 800 },
      { x: 615, y: 950, width: 545, height: 800 },
    ]),
    is_active: 1,
    icon: '🔲',
  },
  {
    id: 12,
    name: 'Grid 2+1 Layout',
    category: 'grid',
    thumbnail_path: 'assets/thumbnails/grid_2_1_layout.png',
    overlay_path: 'assets/templates/grid_2_1_layout.png',
    canvas_width: 1200,
    canvas_height: 1800,
    photo_slots_json: JSON.stringify([
      { x: 40, y: 40, width: 545, height: 800 },
      { x: 615, y: 40, width: 545, height: 800 },
      { x: 40, y: 870, width: 1120, height: 880 },
    ]),
    is_active: 1,
    icon: '🔳',
  },
  {
    id: 13,
    name: 'Grid 6 Panel',
    category: 'grid',
    thumbnail_path: 'assets/thumbnails/grid_6_panel.png',
    overlay_path: 'assets/templates/grid_6_panel.png',
    canvas_width: 1200,
    canvas_height: 1800,
    photo_slots_json: JSON.stringify([
      { x: 25, y: 25, width: 375, height: 560 },
      { x: 412, y: 25, width: 375, height: 560 },
      { x: 800, y: 25, width: 375, height: 560 },
      { x: 25, y: 610, width: 375, height: 560 },
      { x: 412, y: 610, width: 375, height: 560 },
      { x: 800, y: 610, width: 375, height: 560 },
    ]),
    is_active: 1,
    icon: '⊡',
  },

  // ==========================================
  // Collage / Mixed Layout Templates
  // ==========================================
  {
    id: 14,
    name: 'Birthday Frame',
    category: 'collage',
    thumbnail_path: 'assets/thumbnails/birthday_frame.png',
    overlay_path: 'assets/templates/birthday_frame.png',
    canvas_width: 1200,
    canvas_height: 1800,
    photo_slots_json: JSON.stringify([
      { x: 60, y: 80, width: 540, height: 700 },
      { x: 600, y: 80, width: 540, height: 700 },
      { x: 180, y: 840, width: 840, height: 700 },
    ]),
    is_active: 1,
    icon: '🎂',
  },
  {
    id: 15,
    name: 'Fun Colorful',
    category: 'collage',
    thumbnail_path: 'assets/thumbnails/fun_colorful.png',
    overlay_path: 'assets/templates/fun_colorful.png',
    canvas_width: 1200,
    canvas_height: 1800,
    photo_slots_json: JSON.stringify([
      { x: 40, y: 40, width: 560, height: 420 },
      { x: 620, y: 40, width: 560, height: 420 },
      { x: 40, y: 500, width: 560, height: 420 },
      { x: 620, y: 500, width: 560, height: 420 },
    ]),
    is_active: 1,
    icon: '🌈',
  },
  {
    id: 16,
    name: 'Mosaic Mix',
    category: 'collage',
    thumbnail_path: 'assets/thumbnails/mosaic_mix.png',
    overlay_path: 'assets/templates/mosaic_mix.png',
    canvas_width: 1200,
    canvas_height: 1200,
    photo_slots_json: JSON.stringify([
      { x: 30, y: 30, width: 760, height: 560 },
      { x: 810, y: 30, width: 360, height: 270 },
      { x: 810, y: 320, width: 360, height: 270 },
      { x: 30, y: 610, width: 560, height: 560 },
      { x: 610, y: 610, width: 560, height: 560 },
    ]),
    is_active: 1,
    icon: '🧩',
  },
];

export default defaultTemplates;
