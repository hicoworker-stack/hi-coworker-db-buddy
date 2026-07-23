import { Resvg } from "@resvg/resvg-js";
import fs from "node:fs";
import path from "node:path";

const logosDir = path.join(process.cwd(), "public", "logos");
if (!fs.existsSync(logosDir)) {
  fs.mkdirSync(logosDir, { recursive: true });
}

// Escudo Nacional del Perú SVG Path Group
const escudoNacionalPath = `
  <g transform="translate(35, 30)">
    <!-- Flags behind shield -->
    <path d="M 25,60 L -15,15 L 55,35 Z M 125,60 L 165,15 L 95,35 Z" fill="#666666" opacity="0.4" />
    <path d="M 15,90 L -25,55 L 45,65 Z M 135,90 L 175,55 L 105,65 Z" fill="#666666" opacity="0.4" />
    <path d="M -15,15 L 75,140 M 165,15 L 75,140" stroke="#333333" stroke-width="4" stroke-linecap="round" />
    
    <!-- Laurel crown on top -->
    <path d="M 75,20 C 60,10 60,2 75,0 C 90,2 90,10 75,20 Z" fill="#222222" />
    
    <!-- Main Shield -->
    <path d="M 30,28 H 120 V 85 C 120 115, 75 138, 75 138 C 75 138, 30 115, 30 85 Z" fill="#ffffff" stroke="#111111" stroke-width="6" />
    <path d="M 30,75 H 120 M 75,28 V 75" stroke="#111111" stroke-width="4" />
    
    <!-- Vicuña top left -->
    <path d="M 42,62 C 42,50 48,40 58,42 L 62,34 L 66,38 L 62,48 C 62,54 56,60 50,60 Z" fill="#111111" />
    
    <!-- Quina tree top right -->
    <path d="M 90,56 C 86,42 98,32 102,38 C 108,38 110,48 104,56 Z M 97,56 V 64" fill="#111111" stroke="#111111" stroke-width="3" />
    
    <!-- Cornucopia bottom -->
    <path d="M 48,98 C 54,90 78,90 84,98 L 76,112 C 68,106 58,106 48,98 Z" fill="#111111" />
    <circle cx="54" cy="116" r="3.5" fill="#111111" />
    <circle cx="63" cy="120" r="3.5" fill="#111111" />
    <circle cx="72" cy="116" r="3.5" fill="#111111" />
    <circle cx="81" cy="112" r="3.5" fill="#111111" />
  </g>
`;

// 1. MINEDU PNG & SVG
const mineduSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="800" height="800">
  <rect width="500" height="500" fill="#ffffff" rx="20"/>
  ${escudoNacionalPath}
  <text
    x="35"
    y="380"
    font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    font-weight="900"
    font-size="125"
    letter-spacing="-1.5"
    fill="#000000"
  >MINEDU</text>
</svg>`;

// 2. SENAJU PNG & SVG
const senajuSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="800" height="800">
  <rect width="500" height="500" fill="#000000" rx="20"/>

  <g fill="#ffffff" transform="translate(10, 10)">
    <!-- Tumbes / Piura -->
    <g transform="translate(180, 45) scale(1.4)">
      <circle cx="0" cy="0" r="2.5" />
      <path d="M-2,2 H2 V11 L1,16 H-1 L0,11 Z" />
      <path d="M-6,3 L6,1 L4,5 L-4,5 Z" />
    </g>
    <g transform="translate(205, 55) scale(1.5)">
      <circle cx="0" cy="0" r="2.5" />
      <path d="M-2,2 H2 V12 L1,17 H-1 L0,12 Z" />
      <path d="M-7,2 L7,0 L5,4 L-5,4 Z" />
    </g>

    <!-- Loreto -->
    <g transform="translate(230, 60) scale(1.4)">
      <circle cx="0" cy="0" r="2.5" />
      <path d="M-2,2 H2 V11 L1,16 H-1 L0,11 Z" />
      <path d="M-5,4 L5,2 L3,6 L-3,6 Z" />
    </g>
    <g transform="translate(255, 75) scale(1.3)">
      <circle cx="0" cy="0" r="2.2" />
      <path d="M-2,2 H2 V10 L1,15 H-1 L0,10 Z" />
      <path d="M-4,2 L4,4 L2,6 L-2,6 Z" />
    </g>
    <g transform="translate(275, 92) scale(1.4)">
      <circle cx="0" cy="0" r="2.5" />
      <path d="M-2,2 H2 V11 L1,16 H-1 L0,11 Z" />
      <path d="M-6,2 L6,2 L4,5 L-4,5 Z" />
    </g>

    <!-- Central Andes -->
    <g transform="translate(220, 90) scale(1.6)">
      <circle cx="0" cy="0" r="2.8" />
      <path d="M-3,3 H3 V13 L1.2,19 H-1.2 L0,13 Z" />
      <path d="M-8,2 L8,2 L6,5 L-6,5 Z" />
    </g>
    <g transform="translate(245, 110) scale(1.5)">
      <circle cx="0" cy="0" r="2.5" />
      <path d="M-2,2 H2 V12 L1,17 H-1 L0,12 Z" />
      <path d="M-7,0 L7,3 L5,6 L-5,3 Z" />
    </g>

    <!-- Lima / Junin -->
    <g transform="translate(235, 135) scale(1.5)">
      <circle cx="0" cy="0" r="2.5" />
      <path d="M-2,2 H2 V12 L1,17 H-1 L0,12 Z" />
      <path d="M-6,3 L6,1 L4,5 L-4,5 Z" />
    </g>
    <g transform="translate(260, 142) scale(1.5)">
      <circle cx="0" cy="0" r="2.5" />
      <path d="M-2,2 H2 V12 L1,17 H-1 L0,12 Z" />
      <path d="M-6,1 L6,4 L4,6 L-4,4 Z" />
    </g>

    <!-- South -->
    <g transform="translate(250, 170) scale(1.4)">
      <circle cx="0" cy="0" r="2.3" />
      <path d="M-2,2 H2 V11 L1,16 H-1 L0,11 Z" />
      <path d="M-6,3 L6,1 L4,5 L-4,5 Z" />
    </g>
    <g transform="translate(275, 185) scale(1.35)">
      <circle cx="0" cy="0" r="2.2" />
      <path d="M-2,2 H2 V10 L1,15 H-1 L0,10 Z" />
      <path d="M-5,1 L5,4 L3,6 L-3,4 Z" />
    </g>
    <g transform="translate(288, 215) scale(1.25)">
      <circle cx="0" cy="0" r="2" />
      <path d="M-2,2 H2 V9 L1,13 H-1 L0,9 Z" />
      <path d="M-4,-2 L4,2 L2,4 L-2,2 Z" />
    </g>
  </g>

  <!-- Big SENAJU Text -->
  <text
    x="250"
    y="350"
    text-anchor="middle"
    font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    font-weight="900"
    font-size="115"
    letter-spacing="-1"
    fill="#ffffff"
  >SENAJU</text>

  <!-- Underline Accent -->
  <path d="M 80,370 Q 250,374 420,370" stroke="#ffffff" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.8" />

  <!-- Subtitle -->
  <text
    x="250"
    y="415"
    text-anchor="middle"
    font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    font-weight="700"
    font-size="19"
    letter-spacing="2.2"
    fill="#ffffff"
    opacity="0.95"
  >SECRETARÍA NACIONAL DE LA JUVENTUD</text>
</svg>`;

// 3. MTPE PNG & SVG
const mtpeSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="800" height="800">
  <rect width="500" height="500" fill="#ffffff" rx="20"/>
  ${escudoNacionalPath}
  <text
    x="35"
    y="380"
    font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    font-weight="900"
    font-size="135"
    letter-spacing="2"
    fill="#000000"
  >MTPE</text>
</svg>`;

// 4. UNCP PNG & SVG
const uncpSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="800" height="800">
  <rect width="500" height="500" fill="#000000" rx="20"/>
  <defs>
    <path id="uncpTopArcLarge" d="M 50,250 A 200,200 0 1,1 450,250" />
    <path id="uncpBottomArcLarge" d="M 70,250 A 180,180 0 0,0 430,250" />
  </defs>

  <!-- Outer Double Circle Emblem -->
  <circle cx="250" cy="250" r="235" fill="none" stroke="#ffffff" stroke-width="8" />
  <circle cx="250" cy="250" r="220" fill="none" stroke="#ffffff" stroke-width="3" />
  <circle cx="250" cy="250" r="155" fill="none" stroke="#ffffff" stroke-width="4.5" />

  <!-- Top Arc Text -->
  <text font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="23.5" letter-spacing="1.8" fill="#ffffff">
    <textPath href="#uncpTopArcLarge" startOffset="50%" text-anchor="middle">
      UNIVERSIDAD NACIONAL DEL CENTRO DEL PERÚ
    </textPath>
  </text>

  <!-- Bottom Arc Text -->
  <text font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="26" letter-spacing="4" fill="#ffffff">
    <textPath href="#uncpBottomArcLarge" startOffset="50%" text-anchor="middle">
      HUANCAYO
    </textPath>
  </text>

  <!-- Central Wanka Pre-Inca Emblem -->
  <g transform="translate(250, 250) scale(2.1)" fill="none" stroke="#ffffff" stroke-linecap="round" stroke-linejoin="round">
    <path d="M-12,-8 C-12,-18 2,-20 12,-12 C18,-8 20,-2 18,6 C16,14 8,18 -4,18 C-12,18 -18,12 -18,2 C-18,-4 -12,-8 -12,-8 Z" fill="#ffffff" opacity="0.2" stroke-width="2" />
    <path d="M-10,-4 C-6,-12 4,-14 10,-8 C14,-4 16,0 14,6 C12,12 6,14 -2,14 C-8,14 -12,10 -12,2 Z" fill="#ffffff" opacity="0.95" stroke="none" />

    <rect x="-2" y="-6" width="5" height="5" fill="none" stroke="#ffffff" stroke-width="1.8" />
    <path d="M 4,-2 L 8,0 L 4,2" stroke-width="1.8" />

    <path d="M-16,4 C-24,8 -28,14 -32,18" stroke-width="3" />
    <path d="M-32,18 L-24,24 M-32,18 L-36,26 M-32,18 L-22,16" stroke-width="2.5" />
    <path d="M-14,-6 C-22,-12 -24,-22 -20,-28 V-36 H-28 V-28 H-20" stroke-width="2.5" />
    <text x="-26" y="-30" font-family="monospace" font-weight="bold" font-size="7" fill="#ffffff" stroke="none">#0</text>

    <path d="M12,4 C20,8 24,14 28,24 V34" stroke-width="3" />
    <path d="M22,-8 C22,-18 28,-26 32,-28 C34,-26 34,-20 30,-14 Z" fill="#ffffff" opacity="0.9" stroke-width="2" />
    <circle cx="27" cy="-20" r="1.5" fill="none" stroke="#ffffff" stroke-width="1.2" />
    <path d="M22,10 H28 M22,14 H28 M22,18 H28" stroke-width="1.8" />

    <path d="M-8,14 L-6,18 L-4,14 M2,14 L4,18 L6,14" stroke-width="2.5" />
  </g>
</svg>`;

async function renderAndSave(svgString, name) {
  const resvg = new Resvg(svgString, { fitTo: { mode: "width", value: 800 } });
  const pngBuffer = resvg.render().asPng();

  fs.writeFileSync(path.join(logosDir, `${name}.png`), pngBuffer);
  fs.writeFileSync(path.join(logosDir, `${name}.svg`), svgString);
  console.log(`Saved ${name}.png (${pngBuffer.length} bytes) and ${name}.svg`);
}

async function main() {
  await renderAndSave(mineduSvg, "minedu");
  await renderAndSave(senajuSvg, "senaju");
  await renderAndSave(mtpeSvg, "mtpe");
  await renderAndSave(uncpSvg, "uncp");
  console.log("Logos generated!");
}

main().catch(console.error);
