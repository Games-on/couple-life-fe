const fs = require('fs');
const path = require('path');

const publicDir = path.resolve(__dirname, '../public/assets');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

ensureDir(path.join(publicDir, 'houses'));
ensureDir(path.join(publicDir, 'characters'));
ensureDir(path.join(publicDir, 'vehicles'));
ensureDir(path.join(publicDir, 'furniture'));
ensureDir(path.join(publicDir, 'decor'));

// 1. House Level 1: Starter Cozy Wood Cabin (SVG)
const houseLevel1Svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="400" height="320">
  <defs>
    <filter id="drop-shadow" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#000000" flood-opacity="0.35"/>
    </filter>
    <linearGradient id="roofLeft" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#8b5a2b"/>
      <stop offset="100%" stop-color="#5c3818"/>
    </linearGradient>
    <linearGradient id="roofRight" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#b07238"/>
      <stop offset="100%" stop-color="#7a461b"/>
    </linearGradient>
    <linearGradient id="wallLeft" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#96613d"/>
      <stop offset="100%" stop-color="#6d4224"/>
    </linearGradient>
    <linearGradient id="wallRight" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#b88358"/>
      <stop offset="100%" stop-color="#8c5832"/>
    </linearGradient>
    <radialGradient id="windowGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fffae0"/>
      <stop offset="70%" stop-color="#f6ad55"/>
      <stop offset="100%" stop-color="#dd6b20"/>
    </radialGradient>
  </defs>

  <!-- Ground Shadow -->
  <polygon points="200,290 340,220 200,160 60,220" fill="#000000" opacity="0.3" filter="blur(6px)"/>

  <!-- Stone Foundation Base -->
  <polygon points="200,270 320,210 320,225 200,285" fill="#4a5568"/>
  <polygon points="200,270 80,210 80,225 200,285" fill="#2d3748"/>

  <!-- Left Wall (Shadow side) -->
  <polygon points="80,210 200,270 200,150 80,90" fill="url(#wallLeft)"/>
  <!-- Right Wall (Light side) -->
  <polygon points="200,270 320,210 320,90 200,150" fill="url(#wallRight)"/>

  <!-- Log Planks Lines Left -->
  <line x1="80" y1="120" x2="200" y2="180" stroke="#4a2e19" stroke-width="2"/>
  <line x1="80" y1="150" x2="200" y2="210" stroke="#4a2e19" stroke-width="2"/>
  <line x1="80" y1="180" x2="200" y2="240" stroke="#4a2e19" stroke-width="2"/>

  <!-- Log Planks Lines Right -->
  <line x1="200" y1="180" x2="320" y2="120" stroke="#5a381f" stroke-width="2"/>
  <line x1="200" y1="210" x2="320" y2="150" stroke="#5a381f" stroke-width="2"/>
  <line x1="200" y1="240" x2="320" y2="180" stroke="#5a381f" stroke-width="2"/>

  <!-- Stone Chimney -->
  <polygon points="120,70 140,60 140,110 120,120" fill="#718096"/>
  <polygon points="140,60 155,67 155,115 140,110" fill="#a0aec0"/>
  <polygon points="120,70 140,60 155,67 135,77" fill="#4a5568"/>
  <!-- Smoke puff -->
  <ellipse cx="138" cy="45" rx="12" ry="8" fill="#e2e8f0" opacity="0.65" filter="blur(2px)"/>
  <ellipse cx="148" cy="30" rx="18" ry="10" fill="#edf2f7" opacity="0.45" filter="blur(3px)"/>

  <!-- Gabled Roof Left -->
  <polygon points="60,90 200,155 200,20 60,90" fill="url(#roofLeft)" filter="url(#drop-shadow)"/>
  <!-- Gabled Roof Right -->
  <polygon points="200,20 340,90 340,105 200,155" fill="url(#roofRight)"/>
  <!-- Roof Overhang Edge & Ridge -->
  <line x1="200" y1="20" x2="200" y2="155" stroke="#f6ad55" stroke-width="3"/>
  <polyline points="60,90 200,155 340,90" stroke="#fbd38d" stroke-width="3" fill="none"/>

  <!-- Front Door on Right Wall -->
  <polygon points="230,230 260,215 260,165 230,180" fill="#3b2314"/>
  <polygon points="232,228 258,215 258,168 232,181" fill="#744210"/>
  <circle cx="253" cy="195" r="3" fill="#ecc94b"/>
  <!-- Porch Step -->
  <polygon points="225,238 265,218 265,224 225,244" fill="#a0aec0"/>

  <!-- Sunlit Window with Warm Glow on Left Wall -->
  <polygon points="110,175 160,200 160,155 110,130" fill="url(#windowGlow)"/>
  <polygon points="110,175 160,200 160,155 110,130" stroke="#fefcbf" stroke-width="3" fill="none"/>
  <line x1="135" y1="142" x2="135" y2="187" stroke="#ffffff" stroke-width="2"/>
  <line x1="110" y1="152" x2="160" y2="177" stroke="#ffffff" stroke-width="2"/>

  <!-- Window Flower Box with Blossoms -->
  <polygon points="106,183 164,212 164,219 106,190" fill="#5c3818"/>
  <circle cx="118" cy="183" r="4" fill="#f687b3"/>
  <circle cx="128" cy="188" r="4.5" fill="#f6e05e"/>
  <circle cx="140" cy="194" r="4" fill="#f687b3"/>
  <circle cx="152" cy="200" r="4.5" fill="#68d391"/>

  <!-- Porch Warm Lantern -->
  <polygon points="270,180 278,176 278,190 270,194" fill="#ecc94b" filter="drop-shadow(0 0 8px #f6ad55)"/>
</svg>`;

// 2. House Level 2: Modern Townhouse & Garden (SVG)
const houseLevel2Svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 360" width="460" height="360">
  <defs>
    <filter id="shadow2" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#000000" flood-opacity="0.4"/>
    </filter>
    <linearGradient id="stoneWall" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#edf2f7"/>
      <stop offset="100%" stop-color="#cbd5e0"/>
    </linearGradient>
    <linearGradient id="woodPanel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#b7791f"/>
      <stop offset="100%" stop-color="#744210"/>
    </linearGradient>
    <linearGradient id="warmGlass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fefcbf"/>
      <stop offset="60%" stop-color="#fbd38d"/>
      <stop offset="100%" stop-color="#dd6b20"/>
    </linearGradient>
  </defs>

  <!-- Paved Yard & Driveway -->
  <polygon points="230,340 430,240 230,140 30,240" fill="#2d3748" opacity="0.4"/>
  <!-- Stepping Stones & Lawn -->
  <polygon points="230,320 390,240 230,160 70,240" fill="#2f855a"/>

  <!-- Main House Left Wall -->
  <polygon points="120,230 240,290 240,160 120,100" fill="#a0aec0"/>
  <!-- Main House Right Wall -->
  <polygon points="240,290 360,230 360,100 240,160" fill="url(#stoneWall)"/>

  <!-- Wood Siding Accent on Upper Right -->
  <polygon points="240,160 360,100 360,135 240,195" fill="url(#woodPanel)"/>

  <!-- Flat Modern Roof with Overhang -->
  <polygon points="100,100 240,170 380,100 240,30" fill="#2d3748" filter="url(#shadow2)"/>
  <polygon points="100,100 240,170 240,180 100,110" fill="#1a202c"/>
  <polygon points="240,170 380,100 380,110 240,180" fill="#4a5568"/>

  <!-- Grand Glass Patio Windows -->
  <polygon points="260,260 340,220 340,150 260,190" fill="url(#warmGlass)"/>
  <polygon points="260,260 340,220 340,150 260,190" stroke="#ffffff" stroke-width="3" fill="none"/>
  <line x1="300" y1="170" x2="300" y2="240" stroke="#ffffff" stroke-width="2"/>
  <line x1="260" y1="215" x2="340" y2="175" stroke="#ffffff" stroke-width="2"/>

  <!-- Modern Entrance Porch on Left -->
  <polygon points="150,225 210,255 210,185 150,155" fill="#718096"/>
  <polygon points="170,235 200,250 200,195 170,180" fill="#2c5282"/>
  <circle cx="195" cy="225" r="2.5" fill="#f6e05e"/>

  <!-- Driveway Section Left with Red Hatchback -->
  <polygon points="70,250 140,285 170,270 100,235" fill="#4a5568"/>
  <!-- Mini Hatchback on Driveway -->
  <ellipse cx="125" cy="265" rx="36" ry="16" fill="#000000" opacity="0.3"/>
  <polygon points="100,260 140,280 155,270 115,250" fill="#e53e3e"/>
  <polygon points="110,255 135,268 145,262 120,248" fill="#90cdf4"/>
  <circle cx="115" cy="272" r="5" fill="#1a202c"/>
  <circle cx="142" cy="278" r="5" fill="#1a202c"/>

  <!-- Flower Garden Hedge -->
  <ellipse cx="260" cy="295" rx="20" ry="10" fill="#38a169"/>
  <ellipse cx="295" cy="275" rx="22" ry="10" fill="#48bb78"/>
  <circle cx="255" cy="292" r="3" fill="#f56565"/>
  <circle cx="265" cy="294" r="3" fill="#f6e05e"/>
  <circle cx="290" cy="272" r="3.5" fill="#ed64a6"/>
  <circle cx="305" cy="274" r="3" fill="#9f7aea"/>
</svg>`;

// 3. House Level 3: Contemporary 2-Story Luxury Villa (SVG)
const houseLevel3Svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 440" width="540" height="440">
  <defs>
    <filter id="shadow3" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="12" stdDeviation="10" flood-color="#000000" flood-opacity="0.45"/>
    </filter>
    <linearGradient id="poolWater" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#38b2ac"/>
      <stop offset="50%" stop-color="#319795"/>
      <stop offset="100%" stop-color="#285e61"/>
    </linearGradient>
    <linearGradient id="goldInterior" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fefcbf"/>
      <stop offset="50%" stop-color="#f6ad55"/>
      <stop offset="100%" stop-color="#dd6b20"/>
    </linearGradient>
  </defs>

  <!-- Ground Plot Platform -->
  <polygon points="270,420 510,300 270,180 30,300" fill="#1a202c" opacity="0.4"/>
  <polygon points="270,400 480,295 270,190 60,295" fill="#2d3748"/>

  <!-- Plunge Swimming Pool at Front Deck -->
  <polygon points="210,370 330,310 330,280 210,340" fill="url(#poolWater)" filter="url(#shadow3)"/>
  <!-- Pool Water Ripples -->
  <ellipse cx="270" cy="325" rx="35" ry="12" fill="none" stroke="#e6fffa" stroke-width="2" opacity="0.75"/>
  <ellipse cx="270" cy="325" rx="20" ry="6" fill="none" stroke="#b2f5ea" stroke-width="1.5" opacity="0.85"/>
  <!-- Pool Ladder & Deck Chairs -->
  <line x1="320" y1="290" x2="320" y2="305" stroke="#cbd5e0" stroke-width="2"/>
  <line x1="325" y1="287" x2="325" y2="302" stroke="#cbd5e0" stroke-width="2"/>

  <!-- Villa Level 1 (Ground Floor) -->
  <polygon points="120,290 270,365 270,225 120,150" fill="#4a5568"/>
  <polygon points="270,365 420,290 420,150 270,225" fill="#edf2f7"/>

  <!-- Ground Floor Full Height Panoramic Window -->
  <polygon points="290,320 390,270 390,180 290,230" fill="url(#goldInterior)"/>
  <polygon points="290,320 390,270 390,180 290,230" stroke="#ffffff" stroke-width="3" fill="none"/>
  <line x1="340" y1="205" x2="340" y2="295" stroke="#ffffff" stroke-width="2"/>

  <!-- Villa Level 2 (Second Floor Cantilevered Master Suite) -->
  <polygon points="140,190 290,265 290,135 140,60" fill="#2d3748"/>
  <polygon points="290,265 440,190 440,60 290,135" fill="#f7fafc"/>

  <!-- Level 2 Balcony with Glass Railing -->
  <polygon points="280,275 420,205 420,190 280,260" fill="#63b3ed" opacity="0.75"/>
  <line x1="280" y1="260" x2="420" y2="190" stroke="#ffffff" stroke-width="3"/>

  <!-- Level 2 Window Glowing Warmly -->
  <polygon points="310,185 410,135 410,85 310,135" fill="url(#goldInterior)"/>
  <polygon points="310,185 410,135 410,85 310,135" stroke="#ffffff" stroke-width="2.5" fill="none"/>

  <!-- Rooftop Garden Terrace & Pergola -->
  <polygon points="130,65 290,145 450,65 290,-15" fill="#2d3748" filter="url(#shadow3)"/>
  <!-- Pergola Beams -->
  <line x1="320" y1="95" x2="400" y2="55" stroke="#744210" stroke-width="4"/>
  <line x1="340" y1="105" x2="420" y2="65" stroke="#744210" stroke-width="4"/>
  <line x1="360" y1="115" x2="440" y2="75" stroke="#744210" stroke-width="4"/>
  <!-- String Fairy Lights on Pergola -->
  <circle cx="340" cy="80" r="3" fill="#fefcbf" filter="drop-shadow(0 0 4px #ecc94b)"/>
  <circle cx="370" cy="75" r="3" fill="#fefcbf" filter="drop-shadow(0 0 4px #ecc94b)"/>
  <circle cx="400" cy="70" r="3" fill="#fefcbf" filter="drop-shadow(0 0 4px #ecc94b)"/>

  <!-- Car Port with Luxury Blue SUV -->
  <ellipse cx="140" cy="330" rx="42" ry="18" fill="#000000" opacity="0.35"/>
  <!-- Blue SUV Body -->
  <polygon points="105,325 155,350 180,335 130,310" fill="#2b6cb0"/>
  <polygon points="115,318 145,333 165,323 135,308" fill="#90cdf4"/>
  <circle cx="125" cy="340" r="6" fill="#1a202c"/>
  <circle cx="160" cy="345" r="6" fill="#1a202c"/>
</svg>`;

// 4. Vehicles: Hatchback, SUV, Supercar (SVG)
const carHatchbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120" width="180" height="120">
  <ellipse cx="90" cy="85" rx="70" ry="24" fill="#000000" opacity="0.35" filter="blur(4px)"/>
  <!-- Red Hatchback Body -->
  <polygon points="30,75 110,115 155,85 75,45" fill="#e53e3e"/>
  <!-- Body Shading -->
  <polygon points="30,75 110,115 110,105 30,65" fill="#9b2c2c"/>
  <polygon points="110,115 155,85 155,75 110,105" fill="#c53030"/>
  <!-- Cabin & Glass -->
  <polygon points="55,60 100,82 135,62 90,40" fill="#2d3748"/>
  <polygon points="60,60 98,79 130,60 92,42" fill="#bee3f8" opacity="0.85"/>
  <!-- Headlights -->
  <polygon points="104,111 114,115 116,110 106,106" fill="#fefcbf" filter="drop-shadow(0 0 4px #ecc94b)"/>
  <polygon points="150,83 156,85 154,80 148,78" fill="#fefcbf"/>
  <!-- Wheels -->
  <ellipse cx="60" cy="85" rx="10" ry="14" fill="#1a202c"/>
  <ellipse cx="60" cy="85" rx="5" ry="8" fill="#a0aec0"/>
  <ellipse cx="125" cy="98" rx="10" ry="14" fill="#1a202c"/>
  <ellipse cx="125" cy="98" rx="5" ry="8" fill="#a0aec0"/>
</svg>`;

const carSuvSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140" width="200" height="140">
  <ellipse cx="100" cy="100" rx="80" ry="26" fill="#000000" opacity="0.35" filter="blur(4px)"/>
  <!-- Navy Blue SUV Body -->
  <polygon points="30,85 125,132 175,98 80,50" fill="#2b6cb0"/>
  <polygon points="30,85 125,132 125,120 30,72" fill="#1a365d"/>
  <polygon points="125,132 175,98 175,86 125,120" fill="#2c5282"/>
  <!-- Tall SUV Cabin -->
  <polygon points="50,65 110,95 155,70 95,40" fill="#2d3748"/>
  <polygon points="55,65 108,92 150,68 97,42" fill="#90cdf4" opacity="0.85"/>
  <!-- Roof Rack Rails -->
  <line x1="70" y1="48" x2="135" y2="62" stroke="#e2e8f0" stroke-width="3"/>
  <!-- Headlights -->
  <polygon points="118,127 130,132 132,126 120,121" fill="#ffffff" filter="drop-shadow(0 0 6px #63b3ed)"/>
  <!-- Rugged Big Wheels -->
  <ellipse cx="65" cy="98" rx="12" ry="18" fill="#171923"/>
  <ellipse cx="65" cy="98" rx="6" ry="10" fill="#718096"/>
  <ellipse cx="140" cy="115" rx="12" ry="18" fill="#171923"/>
  <ellipse cx="140" cy="115" rx="6" ry="10" fill="#718096"/>
</svg>`;

const carSupercarSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 130" width="220" height="130">
  <ellipse cx="110" cy="92" rx="90" ry="24" fill="#000000" opacity="0.4" filter="blur(5px)"/>
  <!-- Sleek Titanium Gold & Crimson Supercar -->
  <polygon points="25,82 135,125 195,85 85,42" fill="#d69e2e"/>
  <!-- Aerodynamic Lower Skirt -->
  <polygon points="25,82 135,125 135,116 25,73" fill="#744210"/>
  <polygon points="135,125 195,85 195,76 135,116" fill="#b7791f"/>
  <!-- Low Profile Cockpit Canopy -->
  <polygon points="65,65 120,88 160,65 105,42" fill="#1a202c"/>
  <polygon points="70,64 118,85 155,63 107,43" fill="#4a5568"/>
  <polygon points="80,60 115,75 145,58 110,43" fill="#63b3ed" opacity="0.9"/>
  <!-- Rear GT Wing Spoiler -->
  <line x1="35" y1="72" x2="60" y2="58" stroke="#1a202c" stroke-width="4"/>
  <!-- LED DRL Matrix Headlights -->
  <polygon points="128,121 142,125 145,118 131,114" fill="#63b3ed" filter="drop-shadow(0 0 8px #3182ce)"/>
  <polygon points="188,83 195,85 192,80 185,78" fill="#63b3ed"/>
  <!-- Performance Wheels & Golden Calipers -->
  <ellipse cx="65" cy="88" rx="11" ry="16" fill="#0f172a"/>
  <ellipse cx="65" cy="88" rx="5" ry="9" fill="#d69e2e"/>
  <ellipse cx="155" cy="103" rx="11" ry="16" fill="#0f172a"/>
  <ellipse cx="155" cy="103" rx="5" ry="9" fill="#d69e2e"/>
</svg>`;

// 5. Props: Fountain, Study Desk, Pet Dragon (SVG)
const stoneFountainSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
  <defs>
    <radialGradient id="fountainWater" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#e6fffa"/>
      <stop offset="60%" stop-color="#38b2ac"/>
      <stop offset="100%" stop-color="#234e52"/>
    </radialGradient>
  </defs>
  <!-- Ground Cobblestone Base -->
  <ellipse cx="80" cy="120" rx="65" ry="32" fill="#718096" stroke="#4a5568" stroke-width="3"/>
  <ellipse cx="80" cy="120" rx="55" ry="26" fill="url(#fountainWater)"/>
  <ellipse cx="80" cy="120" rx="40" ry="18" fill="none" stroke="#e6fffa" stroke-width="2" opacity="0.8"/>

  <!-- Tier 1 Pedestal -->
  <cylinder>
  <path d="M 68,115 L 68,90 L 92,90 L 92,115 Z" fill="#a0aec0"/>
  <!-- Upper Water Basin -->
  <ellipse cx="80" cy="85" rx="36" ry="16" fill="#cbd5e0" stroke="#718096" stroke-width="2"/>
  <ellipse cx="80" cy="85" rx="30" ry="12" fill="url(#fountainWater)"/>

  <!-- Tier 2 Center Spout -->
  <path d="M 74,80 L 74,60 L 86,60 L 86,80 Z" fill="#e2e8f0"/>
  <ellipse cx="80" cy="58" rx="14" ry="7" fill="#edf2f7"/>

  <!-- Water Jet Spray -->
  <path d="M 80,55 Q 70,30 60,65" stroke="#e6fffa" stroke-width="2.5" fill="none" opacity="0.85"/>
  <path d="M 80,55 Q 80,22 80,68" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.95"/>
  <path d="M 80,55 Q 90,30 100,65" stroke="#e6fffa" stroke-width="2.5" fill="none" opacity="0.85"/>
  <!-- Water Drops -->
  <circle cx="62" cy="62" r="2.5" fill="#e6fffa"/>
  <circle cx="80" cy="20" r="3" fill="#ffffff" filter="drop-shadow(0 0 4px #b2f5ea)"/>
  <circle cx="98" cy="62" r="2.5" fill="#e6fffa"/>
</svg>`;

const studyDeskSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 140" width="160" height="140">
  <ellipse cx="80" cy="105" rx="60" ry="24" fill="#000000" opacity="0.3" filter="blur(3px)"/>
  <!-- Solid Oak Desk Top -->
  <polygon points="30,70 100,105 140,85 70,50" fill="#975a16"/>
  <!-- Desk Trim Front -->
  <polygon points="30,70 100,105 100,114 30,79" fill="#744210"/>
  <polygon points="100,105 140,85 140,94 100,114" fill="#5c3818"/>
  <!-- Desk Legs -->
  <line x1="33" y1="78" x2="33" y2="108" stroke="#2d3748" stroke-width="4"/>
  <line x1="97" y1="112" x2="97" y2="135" stroke="#2d3748" stroke-width="4"/>
  <line x1="137" y1="92" x2="137" y2="120" stroke="#2d3748" stroke-width="4"/>

  <!-- Open Laptop with Code Editor Glowing Screen -->
  <polygon points="65,72 90,84 105,76 80,64" fill="#4a5568"/>
  <polygon points="78,63 103,75 103,55 78,43" fill="#2d3748"/>
  <polygon points="80,61 101,72 101,56 80,45" fill="#3182ce" filter="drop-shadow(0 0 6px #63b3ed)"/>

  <!-- Glowing Desk Lamp -->
  <path d="M 120,75 L 120,55 Q 120,45 110,50" stroke="#d69e2e" stroke-width="3" fill="none"/>
  <ellipse cx="110" cy="50" rx="8" ry="5" fill="#ecc94b"/>
  <!-- Light Cone -->
  <polygon points="110,52 85,85 125,75" fill="#fefcbf" opacity="0.25"/>

  <!-- Colorful Sticky Notes -->
  <polygon points="45,68 55,73 55,67 45,62" fill="#fef08a"/>
  <polygon points="56,73 66,78 66,72 56,67" fill="#fbcfe8"/>
  <!-- Coffee Mug -->
  <cylinder>
  <ellipse cx="125" cy="78" rx="4" ry="2.5" fill="#ffffff"/>
  <path d="M 121,78 L 121,85 L 129,85 L 129,78 Z" fill="#e2e8f0"/>
</svg>`;

const petDragonSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 150" width="160" height="150">
  <!-- Round Velvet Cushion Nest -->
  <ellipse cx="80" cy="105" rx="55" ry="25" fill="#553c9a" opacity="0.95"/>
  <ellipse cx="80" cy="102" rx="46" ry="19" fill="#805ad5"/>
  <ellipse cx="80" cy="99" rx="38" ry="14" fill="#9f7aea"/>

  <!-- Golden Dragon Egg with Fire Veins -->
  <ellipse cx="108" cy="90" rx="14" ry="18" fill="#dd6b20"/>
  <ellipse cx="107" cy="89" rx="12" ry="16" fill="#f6ad55"/>
  <path d="M 104,80 L 108,88 L 105,94 L 110,100" stroke="#c53030" stroke-width="1.8" fill="none"/>

  <!-- Baby Fire Dragon Body -->
  <ellipse cx="68" cy="85" rx="20" ry="16" fill="#dd6b20"/>
  <ellipse cx="68" cy="87" rx="16" ry="12" fill="#ed8936"/>
  <!-- Dragon Belly (Pale Yellow) -->
  <ellipse cx="66" cy="90" rx="10" ry="8" fill="#fefcbf"/>

  <!-- Dragon Head -->
  <circle cx="58" cy="70" r="15" fill="#ed8936"/>
  <!-- Cute Horns -->
  <polygon points="50,60 44,48 54,56" fill="#ecc94b"/>
  <polygon points="62,58 66,46 68,56" fill="#ecc94b"/>

  <!-- Big Sparkling Anime Eyes -->
  <ellipse cx="52" cy="68" rx="4" ry="5.5" fill="#1a202c"/>
  <circle cx="51" cy="66" r="1.8" fill="#ffffff"/>
  <ellipse cx="62" cy="70" rx="3" ry="4.5" fill="#1a202c"/>
  <circle cx="61" cy="69" r="1.4" fill="#ffffff"/>

  <!-- Cute Blush Cheeks -->
  <circle cx="48" cy="74" r="3" fill="#f56565" opacity="0.65"/>
  <circle cx="66" cy="75" r="3" fill="#f56565" opacity="0.65"/>

  <!-- Tiny Dragon Wings (Teal/Green) -->
  <path d="M 74,75 Q 92,62 86,85 Z" fill="#38a169"/>

  <!-- Tail curled with flame -->
  <path d="M 85,92 Q 95,95 90,82" stroke="#dd6b20" stroke-width="4" fill="none"/>
  <!-- Little flame tip -->
  <polygon points="90,80 94,72 87,74" fill="#f6ad55" filter="drop-shadow(0 0 4px #ecc94b)"/>
</svg>`;

// 6. Paper-Doll Characters: Alex & Sam (SVG)
function getAlexSvg(outfit) {
  let bodyColor = "#2b6cb0"; // Default cozy navy
  let pantsColor = "#4a5568";
  let accessory = "";

  if (outfit === 'sport') {
    bodyColor = "#38a169"; // Green jersey
    pantsColor = "#1a202c";
    accessory = `<rect x="36" y="24" width="28" height="5" rx="2" fill="#e53e3e"/>`; // Headband
  } else if (outfit === 'academic') {
    bodyColor = "#805ad5"; // Scholar blazer
    pantsColor = "#2d3748";
    accessory = `<circle cx="45" cy="40" r="4.5" fill="none" stroke="#d69e2e" stroke-width="1.5"/>
                 <circle cx="55" cy="40" r="4.5" fill="none" stroke="#d69e2e" stroke-width="1.5"/>
                 <line x1="49.5" y1="40" x2="50.5" y2="40" stroke="#d69e2e" stroke-width="1.5"/>`; // Round glasses
  } else if (outfit === 'gala') {
    bodyColor = "#1a202c"; // Tuxedo black
    pantsColor = "#0f172a";
    accessory = `<polygon points="48,54 52,54 50,56" fill="#e53e3e"/>
                 <polygon points="46,55 50,56 46,57" fill="#e53e3e"/>
                 <polygon points="54,55 50,56 54,57" fill="#e53e3e"/>`; // Red bow tie
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" width="100" height="120">
    <!-- Shadow -->
    <ellipse cx="50" cy="112" rx="28" ry="7" fill="#000000" opacity="0.35"/>
    <!-- Shoes -->
    <rect x="38" y="104" width="10" height="6" rx="3" fill="#ffffff"/>
    <rect x="52" y="104" width="10" height="6" rx="3" fill="#ffffff"/>
    <!-- Legs/Pants -->
    <rect x="39" y="88" width="9" height="18" rx="2" fill="${pantsColor}"/>
    <rect x="52" y="88" width="9" height="18" rx="2" fill="${pantsColor}"/>
    <!-- Torso / Outfit -->
    <rect x="34" y="52" width="32" height="38" rx="6" fill="${bodyColor}"/>
    <!-- Arms -->
    <rect x="26" y="56" width="8" height="24" rx="4" fill="${bodyColor}"/>
    <rect x="66" y="56" width="8" height="24" rx="4" fill="${bodyColor}"/>
    <circle cx="30" cy="82" r="4" fill="#ffdfba"/>
    <circle cx="70" cy="82" r="4" fill="#ffdfba"/>
    <!-- Neck -->
    <rect x="46" y="46" width="8" height="8" fill="#ffdfba"/>
    <!-- Head -->
    <circle cx="50" cy="38" r="18" fill="#ffdfba"/>
    <!-- Cheeks Blush -->
    <circle cx="40" cy="42" r="3.5" fill="#f87171" opacity="0.6"/>
    <circle cx="60" cy="42" r="3.5" fill="#f87171" opacity="0.6"/>
    <!-- Sparkling Eyes -->
    <ellipse cx="44" cy="37" rx="3" ry="4" fill="#1e293b"/>
    <circle cx="43" cy="35.5" r="1.3" fill="#ffffff"/>
    <ellipse cx="56" cy="37" rx="3" ry="4" fill="#1e293b"/>
    <circle cx="55" cy="35.5" r="1.3" fill="#ffffff"/>
    <!-- Friendly Smile -->
    <path d="M 47,44 Q 50,47 53,44" stroke="#78350f" stroke-width="1.8" fill="none"/>
    <!-- Stylish Hair (Brown) -->
    <path d="M 32,36 Q 30,20 50,18 Q 70,20 68,36 Q 60,26 50,28 Q 40,24 32,36 Z" fill="#4a3728"/>
    <!-- Sideburns -->
    <rect x="31" y="32" width="4" height="10" rx="1" fill="#4a3728"/>
    <rect x="65" y="32" width="4" height="10" rx="1" fill="#4a3728"/>
    ${accessory}
  </svg>`;
}

function getSamSvg(outfit) {
  let bodyColor = "#f472b6"; // Default cozy pastel pink
  let skirtColor = "#3182ce";
  let accessory = `<circle cx="34" cy="24" r="5" fill="#f43f5e"/>`; // Ribbon

  if (outfit === 'sport') {
    bodyColor = "#38b2ac"; // Teal sporty top
    skirtColor = "#ffffff"; // Tennis skirt
    accessory = `<rect x="36" y="22" width="28" height="4" rx="2" fill="#ffffff"/>`;
  } else if (outfit === 'academic') {
    bodyColor = "#dd6b20"; // Smart cardigan
    skirtColor = "#4a5568";
    accessory = `<circle cx="45" cy="40" r="4.5" fill="none" stroke="#d69e2e" stroke-width="1.5"/>
                 <circle cx="55" cy="40" r="4.5" fill="none" stroke="#d69e2e" stroke-width="1.5"/>
                 <line x1="49.5" y1="40" x2="50.5" y2="40" stroke="#d69e2e" stroke-width="1.5"/>`;
  } else if (outfit === 'gala') {
    bodyColor = "#be185d"; // Shimmering rose gala gown
    skirtColor = "#9d174d";
    accessory = `<circle cx="31" cy="42" r="2.5" fill="#fef08a"/>
                 <circle cx="69" cy="42" r="2.5" fill="#fef08a"/>`; // Earrings
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" width="100" height="120">
    <!-- Shadow -->
    <ellipse cx="50" cy="112" rx="28" ry="7" fill="#000000" opacity="0.35"/>
    <!-- Shoes -->
    <rect x="38" y="104" width="10" height="6" rx="3" fill="#ffffff"/>
    <rect x="52" y="104" width="10" height="6" rx="3" fill="#ffffff"/>
    <!-- Legs -->
    <rect x="40" y="88" width="7" height="18" rx="2" fill="#ffdfba"/>
    <rect x="53" y="88" width="7" height="18" rx="2" fill="#ffdfba"/>
    <!-- Skirt -->
    <polygon points="32,88 68,88 72,74 28,74" fill="${skirtColor}"/>
    <!-- Torso / Sweater -->
    <rect x="33" y="52" width="34" height="26" rx="6" fill="${bodyColor}"/>
    <!-- Arms -->
    <rect x="25" y="56" width="8" height="24" rx="4" fill="${bodyColor}"/>
    <rect x="67" y="56" width="8" height="24" rx="4" fill="${bodyColor}"/>
    <circle cx="29" cy="82" r="4" fill="#ffdfba"/>
    <circle cx="71" cy="82" r="4" fill="#ffdfba"/>
    <!-- Neck -->
    <rect x="46" y="46" width="8" height="8" fill="#ffdfba"/>
    <!-- Head -->
    <circle cx="50" cy="38" r="18" fill="#ffdfba"/>
    <!-- Cheeks Blush -->
    <circle cx="39" cy="42" r="4" fill="#f43f5e" opacity="0.65"/>
    <circle cx="61" cy="42" r="4" fill="#f43f5e" opacity="0.65"/>
    <!-- Big Sparkling Anime Eyes -->
    <ellipse cx="43" cy="37" rx="3.5" ry="4.5" fill="#1e293b"/>
    <circle cx="42" cy="35" r="1.5" fill="#ffffff"/>
    <ellipse cx="57" cy="37" rx="3.5" ry="4.5" fill="#1e293b"/>
    <circle cx="56" cy="35" r="1.5" fill="#ffffff"/>
    <!-- Cheerful Sweet Smile -->
    <path d="M 46,44 Q 50,48 54,44" stroke="#9d174d" stroke-width="2" fill="none"/>
    <!-- Long Wavy Hair (Auburn) -->
    <path d="M 30,38 Q 28,18 50,16 Q 72,18 70,38 Q 62,26 50,28 Q 38,26 30,38 Z" fill="#7c3f00"/>
    <!-- Side Curly Locks -->
    <rect x="28" y="34" width="7" height="32" rx="3" fill="#7c3f00"/>
    <rect x="65" y="34" width="7" height="32" rx="3" fill="#7c3f00"/>
    ${accessory}
  </svg>`;
}

// Write files
const filesToWrite = [
  { path: 'houses/house_level1.svg', content: houseLevel1Svg },
  { path: 'houses/house_level2.svg', content: houseLevel2Svg },
  { path: 'houses/house_level3.svg', content: houseLevel3Svg },
  { path: 'vehicles/car_hatchback_red.svg', content: carHatchbackSvg },
  { path: 'vehicles/car_suv_blue.svg', content: carSuvSvg },
  { path: 'vehicles/car_supercar.svg', content: carSupercarSvg },
  { path: 'decor/stone_fountain.svg', content: stoneFountainSvg },
  { path: 'furniture/study_desk.svg', content: studyDeskSvg },
  { path: 'furniture/pet_dragon.svg', content: petDragonSvg },
  { path: 'characters/alex_cozy.svg', content: getAlexSvg('cozy') },
  { path: 'characters/alex_sport.svg', content: getAlexSvg('sport') },
  { path: 'characters/alex_academic.svg', content: getAlexSvg('academic') },
  { path: 'characters/alex_gala.svg', content: getAlexSvg('gala') },
  { path: 'characters/sam_cozy.svg', content: getSamSvg('cozy') },
  { path: 'characters/sam_sport.svg', content: getSamSvg('sport') },
  { path: 'characters/sam_academic.svg', content: getSamSvg('academic') },
  { path: 'characters/sam_gala.svg', content: getSamSvg('gala') },
];

filesToWrite.forEach(f => {
  const fullPath = path.join(publicDir, f.path);
  fs.writeFileSync(fullPath, f.content, 'utf8');
  console.log('Generated:', f.path);
});
console.log('All SVG game assets generated successfully!');
