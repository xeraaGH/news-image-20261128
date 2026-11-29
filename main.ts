// News image: Saturday 28 November 2026 — 47 verified stories, 33 countries.
// Draws one 1024x1024 PNG with stdlib only (node:zlib). Deterministic.
import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";

const W = 1024, H = 1024;
const buf = new Uint8Array(W * H * 3);
const INK = [20, 33, 61];
const PAPER = [247, 243, 232];
const WHITE = [255, 255, 255];
const NAVY = [20, 33, 61];
const RED = [193, 18, 31];
const GOLD = [180, 140, 20];

function px(x: number, y: number, c: number[]) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: number[]) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c);
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: number[]) {
  for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) {
    if ((i * i) / (rx * rx) + (j * j) / (ry * ry) <= 1) px(cx + i, cy + j, c);
  }
}
function circle(cx: number, cy: number, r: number, c: number[]) { ellipse(cx, cy, r, r, c); }
function ring(cx: number, cy: number, r: number, t: number, c: number[]) {
  for (let a = 0; a < 360; a += 2) {
    const rad = (a * Math.PI) / 180;
    for (let k = 0; k < t; k++) px(Math.round(cx + (r + k) * Math.cos(rad)), Math.round(cy + (r + k) * Math.sin(rad)), c);
  }
}
function line(x0: number, y0: number, x1: number, y1: number, c: number[]) {
  const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy));
  for (let i = 0; i <= n; i++) px(Math.round(x0 + (dx * i) / n), Math.round(y0 + (dy * i) / n), c);
}
function tri(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: number[]) {
  const minX = Math.min(x0, x1, x2), maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
  const d = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    const a = ((x1 - x) * (y2 - y) - (y1 - y) * (x2 - x)) / d;
    const b = ((x2 - x) * (y0 - y) - (y2 - y) * (x0 - x)) / d;
    const g = 1 - a - b;
    if (a >= 0 && b >= 0 && g >= 0) px(x, y, c);
  }
}

// ---- 5x7 bitmap font (rows of 5 bits) ----
const FONT: Record<string, string[]> = {
  A: ["01110","10001","10001","11111","10001","10001","10001"],
  B: ["11110","10001","10001","11110","10001","10001","11110"],
  C: ["01110","10001","10000","10000","10000","10001","01110"],
  D: ["11110","10001","10001","10001","10001","10001","11110"],
  E: ["11111","10000","10000","11110","10000","10000","11111"],
  F: ["11111","10000","10000","11110","10000","10000","10000"],
  G: ["01110","10001","10000","10111","10001","10001","01111"],
  H: ["10001","10001","10001","11111","10001","10001","10001"],
  I: ["01110","00100","00100","00100","00100","00100","01110"],
  J: ["00111","00010","00010","00010","00010","10010","01100"],
  K: ["10001","10010","10100","11000","10100","10010","10001"],
  L: ["10000","10000","10000","10000","10000","10000","11111"],
  M: ["10001","11011","10101","10101","10001","10001","10001"],
  N: ["10001","11001","10101","10011","10001","10001","10001"],
  O: ["01110","10001","10001","10001","10001","10001","01110"],
  P: ["11110","10001","10001","11110","10000","10000","10000"],
  Q: ["01110","10001","10001","10001","10101","10010","01101"],
  R: ["11110","10001","10001","11110","10100","10010","10001"],
  S: ["01111","10000","10000","01110","00001","00001","11110"],
  T: ["11111","00100","00100","00100","00100","00100","00100"],
  U: ["10001","10001","10001","10001","10001","10001","01110"],
  V: ["10001","10001","10001","10001","10001","01010","00100"],
  W: ["10001","10001","10001","10101","10101","10101","01010"],
  X: ["10001","10001","01010","00100","01010","10001","10001"],
  Y: ["10001","10001","01010","00100","00100","00100","00100"],
  Z: ["11111","00001","00010","00100","01000","10000","11111"],
  "0": ["01110","10001","10011","10101","11001","10001","01110"],
  "1": ["00100","01100","00100","00100","00100","00100","01110"],
  "2": ["01110","10001","00001","00110","01000","10000","11111"],
  "3": ["11111","00010","00100","00010","00001","10001","01110"],
  "4": ["00010","00110","01010","10010","11111","00010","00010"],
  "5": ["11111","10000","11110","00001","00001","10001","01110"],
  "6": ["00110","01000","10000","11110","10001","10001","01110"],
  "7": ["11111","00001","00010","00100","01000","01000","01000"],
  "8": ["01110","10001","10001","01110","10001","10001","01110"],
  "9": ["01110","10001","10001","01111","00001","00010","01100"],
  " ": ["00000","00000","00000","00000","00000","00000","00000"],
  ".": ["00000","00000","00000","00000","00000","01100","01100"],
  ",": ["00000","00000","00000","00000","01100","00100","01000"],
  ":": ["00000","01100","01100","00000","01100","01100","00000"],
  ";": ["00000","01100","01100","00000","01100","00100","01000"],
  "!": ["00100","00100","00100","00100","00100","00000","00100"],
  "?": ["01110","10001","00001","00110","00100","00000","00100"],
  "'": ["00100","00100","01000","00000","00000","00000","00000"],
  "-": ["00000","00000","00000","01110","00000","00000","00000"],
  "+": ["00000","00100","00100","01110","00100","00100","00000"],
  "/": ["00001","00010","00010","00100","01000","01000","10000"],
  "(": ["00010","00100","01000","01000","01000","00100","00010"],
  ")": ["01000","00100","00010","00010","00010","00100","01000"],
  "%": ["11001","11010","00010","00100","01000","01011","10011"],
  "$": ["00100","01111","10100","01110","00101","11110","00100"],
  "&": ["01100","10010","10100","01000","10101","10010","01101"],
  "=": ["00000","00000","01110","00000","01110","00000","00000"],
  "*": ["00000","10101","01110","11111","01110","10101","00000"],
  '"': ["01010","01010","00000","00000","00000","00000","00000"],
  "#": ["01010","01010","11111","01010","11111","01010","01010"],
  "<": ["00001","00010","00100","01000","00100","00010","00001"],
  ">": ["10000","01000","00100","00010","00100","01000","10000"],
  "|": ["00100","00100","00100","00100","00100","00100","00100"],
};
function drawText(s: string, x: number, y: number, scale: number, c: number[]) {
  let cx = x;
  for (const ch of s.toUpperCase()) {
    const g = FONT[ch] || FONT["?"];
    for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++) {
      if (g[r][col] === "1") rect(cx + col * scale, y + r * scale, scale, scale, c);
    }
    cx += 6 * scale;
  }
  return cx;
}
function textWidth(s: string, scale: number) { return s.length * 6 * scale - scale; }
function centerText(s: string, y: number, scale: number, c: number[]) {
  drawText(s, Math.round((W - textWidth(s, scale)) / 2), y, scale, c);
}
function wrapWords(text: string, maxChars: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length <= maxChars) cur = (cur + " " + w).trim();
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---- category colours ----
const CAT: Record<string, number[]> = {
  vote: [29, 78, 216], conflict: [193, 18, 31], econ: [180, 83, 9], sport: [21, 128, 61],
  sci: [14, 116, 144], disaster: [124, 58, 237], tech: [71, 85, 105], justice: [146, 64, 14],
  health: [190, 24, 93], society: [109, 40, 217],
};

// ---- small icons (18x18 box) ----
function burst(cx: number, cy: number, r: number, c: number[]) {
  for (let a = 0; a < 16; a++) {
    const rad = (a * Math.PI) / 8;
    line(cx, cy, Math.round(cx + r * Math.cos(rad)), Math.round(cy + r * Math.sin(rad)), c);
  }
  circle(cx, cy, Math.max(2, r / 3), c);
}
function drawIcon(code: string, x: number, y: number, c: number[]) {
  switch (code) {
    case "vote": rect(x + 2, y + 8, 14, 8, c); rect(x + 6, y + 4, 6, 4, WHITE); line(x + 7, y + 5, x + 9, y + 8, [21, 128, 61]); line(x + 9, y + 8, x + 13, y + 3, [21, 128, 61]); break;
    case "blast": burst(x + 9, y + 9, 8, c); break;
    case "jet": tri(x + 2, y + 9, x + 16, y + 5, x + 16, y + 13, c); tri(x + 8, y + 9, x + 12, y + 3, x + 12, y + 9, c); break;
    case "ball": circle(x + 9, y + 9, 7, c); circle(x + 9, y + 9, 2, WHITE); break;
    case "money": rect(x + 2, y + 5, 14, 9, c); drawText("$", x + 7, y + 6, 1, WHITE); break;
    case "chart": rect(x + 2, y + 11, 3, 6, c); rect(x + 7, y + 7, 3, 10, c); rect(x + 12, y + 3, 3, 14, c); break;
    case "health": rect(x + 7, y + 2, 4, 14, c); rect(x + 2, y + 7, 14, 4, c); break;
    case "court": rect(x + 2, y + 3, 14, 2, c); rect(x + 3, y + 5, 2, 9, c); rect(x + 8, y + 5, 2, 9, c); rect(x + 13, y + 5, 2, 9, c); rect(x + 2, y + 14, 14, 2, c); break;
    case "flood": line(x + 1, y + 5, x + 6, y + 8, c); line(x + 6, y + 8, x + 11, y + 5, c); line(x + 11, y + 5, x + 16, y + 8, c); line(x + 1, y + 11, x + 6, y + 14, c); line(x + 6, y + 14, x + 11, y + 11, c); line(x + 11, y + 11, x + 16, y + 14, c); break;
    case "tech": rect(x + 4, y + 4, 10, 10, c); rect(x + 7, y + 7, 4, 4, WHITE); line(x + 6, y + 1, x + 6, y + 4, c); line(x + 11, y + 1, x + 11, y + 4, c); line(x + 6, y + 14, x + 6, y + 17, c); line(x + 11, y + 14, x + 11, y + 17, c); break;
    case "quake": line(x + 1, y + 12, x + 5, y + 5, c); line(x + 5, y + 5, x + 9, y + 13, c); line(x + 9, y + 13, x + 13, y + 4, c); line(x + 13, y + 4, x + 17, y + 12, c); break;
    case "ship": tri(x + 2, y + 10, x + 16, y + 10, x + 13, y + 16, c); rect(x + 8, y + 2, 2, 8, c); tri(x + 10, y + 3, x + 10, y + 8, x + 15, y + 8, c); break;
    case "flag": rect(x + 3, y + 2, 2, 15, c); tri(x + 5, y + 2, x + 15, y + 5, x + 5, y + 8, c); break;
    case "flask": rect(x + 7, y + 2, 4, 4, c); tri(x + 4, y + 6, x + 14, y + 6, x + 9, y + 16, c); break;
    case "storm": ellipse(x + 9, y + 6, 7, 4, c); line(x + 8, y + 10, x + 6, y + 14, c); line(x + 6, y + 14, x + 10, y + 14, c); line(x + 10, y + 14, x + 8, y + 17, c); break;
    case "crown": tri(x + 2, y + 12, x + 2, y + 5, x + 6, y + 10, c); tri(x + 6, y + 10, x + 9, y + 3, x + 12, y + 10, c); tri(x + 12, y + 10, x + 16, y + 5, x + 16, y + 12, c); rect(x + 2, y + 13, 14, 2, c); break;
    case "scale": rect(x + 8, y + 2, 2, 13, c); line(x + 2, y + 4, x + 16, y + 4, c); tri(x + 1, y + 4, x + 5, y + 4, x + 3, y + 9, c); tri(x + 13, y + 4, x + 17, y + 4, x + 15, y + 9, c); break;
    case "oil": tri(x + 9, y + 2, x + 4, y + 10, x + 14, y + 10, c); ellipse(x + 9, y + 11, 5, 4, c); break;
    case "plane": tri(x + 1, y + 9, x + 17, y + 6, x + 17, y + 11, c); tri(x + 7, y + 9, x + 11, y + 2, x + 11, y + 9, c); break;
    case "ring": ring(x + 9, y + 9, 6, 2, c); break;
    default: circle(x + 9, y + 9, 6, c);
  }
}

// ---- data: 47 verified stories ----
// heroes: [title lines..., subline, icon]
const HEROES = [
  { tag: "TAIWAN", lines: ["TAIWAN VOTES:", "KMT HOLDS TAIPEI"], sub: "CHIANG 54% BEATS SHEN 46%; DPP GAINS", icon: "vote", col: CAT.vote },
  { tag: "AFGHANISTAN", lines: ["KUNAR SCHOOL BLAST", "KILLS 10, HURTS 110"], sub: "MINING DEPOT BLAST BESIDE SCHOOL", icon: "blast", col: CAT.conflict },
  { tag: "MYANMAR", lines: ["MYANMAR STRIKE HITS", "WEDDING: 21 DEAD"], sub: "MOE BYE, SHAN STATE; MARKET HIT TOO", icon: "jet", col: CAT.conflict },
];
// grid: [region, headline, icon, cat]
const GRID: [string, string, string, keyof typeof CAT][] = [
  ["AUSTRALIA", "LABOR LOSES VICTORIA AFTER 12 YEARS; WILSON TO BE PREMIER", "vote", "vote"],
  ["UKRAINE", "RUSSIA SAYS IT DOWNED 1,246 DRONES; 10 KILLED IN UKRAINE", "jet", "conflict"],
  ["BRAZIL", "PALMEIRAS WIN 4TH LIBERTADORES, 1-0 OVER ESTUDIANTES", "ball", "sport"],
  ["USA", "BLACK FRIDAY ONLINE SALES HIT RECORD $13.1BN", "money", "econ"],
  ["NEW ZEALAND", "HUNG PARLIAMENT: NO BLOC WINS MAJORITY; TALKS BEGIN", "vote", "vote"],
  ["SPAIN", "SPAIN VOTES SUNDAY IN SNAP POLL; RIGHT LEADS POLLS", "vote", "vote"],
  ["SAUDI ARABIA", "HOUTHIS AND SAUDI ARABIA TRADE MISSILE STRIKES", "blast", "conflict"],
  ["IRAN / GULF", "US DISABLES SHIP IT SAYS TRIED TO BREACH IRAN BLOCKADE", "ship", "conflict"],
  ["ISRAEL", "NETANYAHU OFFERS EISENKOT FIRST TURN AS PM IN UNITY DEAL", "flag", "vote"],
  ["GAZA", "ISRAELI STRIKE KILLS TWO MSF GUARDS IN GAZA CITY", "blast", "conflict"],
  ["EUROPE", "EU LEADERS FAIL TO AGREE 2028-2034 BUDGET", "court", "vote"],
  ["UK", "UK ENERGY BILLS TO RISE 26% IN JANUARY", "chart", "econ"],
  ["NORWAY", "NORSE ATLANTIC FILES FOR BANKRUPTCY AS FUEL COSTS SOAR", "plane", "econ"],
  ["USA", "WALL STREET REBOUNDS: S+P 500 UP 1.6% IN SHORT SESSION", "chart", "econ"],
  ["CHINA", "SHANGHAI STOCKS JUMP 3.7%; HANG SENG UP 2.1%", "chart", "econ"],
  ["ENERGY", "OIL NEAR $91 AS HOUTHI ATTACKS TIGHTEN SUPPLY", "oil", "econ"],
  ["IRAQ", "BAGHDAD MOVES TO CONTROL KURDISH OIL AND BORDERS", "oil", "vote"],
  ["UGANDA", "UGANDA STARTS AFRICA'S FIRST MRNA EBOLA VACCINE TRIAL", "health", "health"],
  ["HEALTH", "WHO: MEASLES PROGRESS STALLED; DEATHS AT RECORD LOW", "health", "health"],
  ["KENYA", "CULT LEADER CONVICTED OVER 123 MORE DEATHS", "court", "justice"],
  ["ALBANIA", "PROTESTS IN TIRANA TURN VIOLENT; 30 HURT", "flag", "society"],
  ["CANADA", "TOP COURT UPHOLDS QUEBEC RELIGIOUS SYMBOLS BAN", "court", "justice"],
  ["CHINA", "DENISOVAN REMAINS AND UNKNOWN LINEAGE FOUND IN SOUTH CHINA", "flask", "sci"],
  ["PERU / ECUADOR", "EL NINO RAINS FLOOD CITIES; 34 DEAD IN ECUADOR", "flood", "disaster"],
  ["UK", "PENSIONS DEPARTMENT CONFIRMS CYBER-ATTACK", "tech", "tech"],
  ["NORTH KOREA", "N. KOREAN HACKERS LAUNDER $6.3BN CRYPTO HAUL", "tech", "tech"],
  ["UK", "UK NET MIGRATION FALLS TO 77,000, LOWEST IN 30 YEARS", "chart", "society"],
  ["FRANCE", "S+P CUTS FRANCE OUTLOOK TO NEGATIVE; KEEPS A+ RATING", "chart", "econ"],
  ["EUROPE", "HERNANDEZ DE COS SET TO LEAD EUROPEAN CENTRAL BANK", "court", "econ"],
  ["KUWAIT", "IRANIAN-MADE DRONE KILLED TWO ITALIANS IN KUWAIT", "blast", "conflict"],
  ["GLOBAL", "UN: HUNGER TO DEEPEN IN 16 COUNTRIES", "health", "health"],
  ["BRAZIL", "LULA PICKS BANKER TRABUCO AS FINANCE MINISTER", "flag", "econ"],
  ["USA", "US AIR FORCE CLOUD PLATFORM REPORTEDLY HACKED", "tech", "tech"],
  ["PERU", "EIGHT KILLED IN PERU MILITARY HELICOPTER CRASH", "plane", "disaster"],
  ["GREECE", "1,100 MIGRANTS REACH GREEK ISLANDS IN TWO DAYS; TWO DIE", "ship", "disaster"],
  ["USA", "OPENAI COUNTERSUES APPLE OVER TRADE SECRETS", "tech", "tech"],
  ["SOUTH KOREA", "S. KOREA BREAKS GROUND ON MAJOR AI DATA CENTRE", "tech", "tech"],
  ["GUINEA-BISSAU", "JUNTA DELAYS ELECTIONS TO 2028", "flag", "vote"],
  ["GAZA", "HAMAS SAYS CHIEF'S SON SURVIVED ISRAELI STRIKE", "blast", "conflict"],
  ["ESTONIA", "ESTONIA TO CLOSE BORDER WITH RUSSIA", "flag", "vote"],
  ["MEXICO", "MEXICO COMPLAINS OVER DEA TIP LINES", "flag", "vote"],
  ["COSTA RICA", "COSTA RICA BARS UN RAPPORTEUR ALBANESE", "court", "justice"],
  ["JAPAN", "MALININ SETS SHORT PROGRAM WORLD RECORD 114.81", "crown", "sport"],
  ["RUSSIA", "PUTIN UNVEILS NEW NUCLEAR-POWERED SUBMARINE", "ship", "conflict"],
];

// ---- background ----
rect(0, 0, W, H, PAPER);

// ---- header ----
rect(0, 0, W, 100, NAVY);
rect(0, 100, W, 4, RED);
centerText("SATURDAY 28 NOVEMBER 2026", 14, 4, WHITE);
centerText("THE WORLD IN ONE DAY  -  47 STORIES  -  33 COUNTRIES  -  6 CONTINENTS", 62, 2, [200, 210, 230]);

// ---- hero panels ----
function heroScene(idx: number, x: number, y: number, w: number) {
  const cy = y + 42;
  if (idx === 0) {
    // ballot box + check
    rect(x + 30, y + 30, 110, 58, [29, 78, 216]);
    rect(x + 30, y + 30, 110, 8, [23, 60, 170]);
    rect(x + 62, y + 22, 46, 8, [20, 33, 61]);
    rect(x + 170, y + 8, 120, 74, WHITE);
    rect(x + 170, y + 8, 120, 74, [20, 33, 61]); // border via overwrite below
    rect(x + 172, y + 10, 116, 70, WHITE);
    line(x + 190, y + 45, x + 215, y + 68, [21, 128, 61]);
    line(x + 215, y + 68, x + 258, y + 22, [21, 128, 61]);
    drawText("54%", x + 175, y + 52, 1, [21, 128, 61]);
    drawText("VOTE", x + 62, y + 48, 2, WHITE);
  } else if (idx === 1) {
    // school + blast
    rect(x + 20, y + 38, 130, 50, [146, 120, 80]);
    tri(x + 12, y + 38, x + 85, y + 12, x + 158, y + 38, [120, 40, 30]);
    rect(x + 30, y + 52, 16, 16, [255, 240, 180]);
    rect(x + 62, y + 52, 16, 16, [255, 240, 180]);
    rect(x + 94, y + 52, 16, 16, [255, 240, 180]);
    rect(x + 118, y + 66, 18, 22, [90, 60, 40]);
    burst(x + 230, y + 34, 34, [245, 158, 11]);
    burst(x + 230, y + 34, 20, [193, 18, 31]);
    circle(x + 205, y + 62, 10, [120, 120, 120]);
    circle(x + 228, y + 70, 13, [100, 100, 100]);
    circle(x + 255, y + 60, 9, [120, 120, 120]);
  } else {
    // jet + wedding rings
    tri(x + 20, y + 30, x + 110, y + 18, x + 110, y + 46, [60, 60, 70]);
    tri(x + 60, y + 32, x + 80, y + 8, x + 80, y + 32, [60, 60, 70]);
    line(x + 110, y + 32, x + 130, y + 32, [150, 150, 150]);
    ring(x + 205, y + 48, 22, 4, GOLD);
    ring(x + 245, y + 48, 22, 4, GOLD);
    burst(x + 285, y + 22, 16, [193, 18, 31]);
    drawText("21", x + 195, y + 40, 2, [193, 18, 31]);
  }
}
HEROES.forEach((h, i) => {
  const x = 8 + i * 336, y = 108, w = 328;
  rect(x, y, w, 184, WHITE);
  rect(x, y, w, 6, h.col);
  drawText(h.tag, x + 10, y + 12, 1, h.col);
  heroScene(i, x, y + 22, w);
  let ty = y + 118;
  for (const ln of h.lines) { drawText(ln, x + 10, ty, 2, INK); ty += 18; }
  drawText(h.sub, x + 10, ty + 2, 1, [90, 90, 90]);
});

// ---- world map strip ----
const MAP_Y = 300, MAP_H = 118;
rect(8, MAP_Y, 1008, MAP_H, [207, 227, 245]);
// continents (schematic blobs)
const LAND = [143, 174, 107];
ellipse(232, 330, 110, 26, LAND); ellipse(300, 322, 60, 20, LAND); // N America
ellipse(344, 382, 42, 38, LAND); // S America
ellipse(554, 320, 46, 16, LAND); // Europe
ellipse(568, 364, 56, 36, LAND); // Africa
ellipse(764, 328, 130, 28, LAND); ellipse(850, 340, 60, 22, LAND); // Asia
ellipse(884, 390, 40, 13, LAND); // Australia
drawText("WHERE IT HAPPENED - WORLD MAP", 16, MAP_Y + 6, 1, NAVY);
function mapXY(lon: number, lat: number): [number, number] {
  return [Math.round(8 + ((lon + 180) / 360) * 1008), Math.round(MAP_Y + ((75 - lat) / 130) * MAP_H)];
}
const DOTS: [number, number, string][] = [
  [121, 25, "1"], [71, 35, "2"], [97, 20, "3"], [145, -38, "4"], [30, 50, "5"],
  [-56, -35, "6"], [-74, 41, "7"], [-4, 40, "9"], [47, 25, "10"], [34, 31, "13"],
  [0, 51, "15"], [175, -41, "8"], [-77, -12, "27"], [37, -1, "23"], [139, 36, "46"],
  [116, 40, "18"], [-76, 45, "25"], [13, 52, "32"],
];
for (const [lon, lat, n] of DOTS) {
  const [dx, dy] = mapXY(lon, lat);
  circle(dx, dy, 7, RED);
  circle(dx, dy, 3, WHITE);
  drawText(n, dx + 9, dy - 3, 1, NAVY);
}
drawText("18 PLACES MARKED  -  1 TAIPEI  2 KUNAR  3 MOE BYE  4 MELBOURNE  5 KYIV  6 MONTEVIDEO  7 NEW YORK", 16, MAP_Y + MAP_H - 12, 1, NAVY);

// ---- story grid: 44 tiles, 4 cols x 11 rows ----
GRID.forEach((s, i) => {
  const [region, headline, icon, cat] = s;
  const col = i % 4, row = Math.floor(i / 4);
  const x = 8 + col * 254, y = 426 + row * 46;
  const num = i + 4;
  rect(x, y, 246, 44, WHITE);
  rect(x, y, 5, 44, CAT[cat]);
  drawIcon(icon, x + 8, y + 13, CAT[cat]);
  const full = region + ": " + headline;
  const lines = wrapWords(full, 31).slice(0, 2);
  drawText(String(num), x + 226, y + 4, 1, [150, 150, 150]);
  drawText(lines[0] || "", x + 30, y + 7, 1, INK);
  if (lines[1]) drawText(lines[1], x + 30, y + 20, 1, [70, 70, 70]);
  else drawText("", x + 30, y + 20, 1, INK);
  rect(x, y + 43, 246, 1, [220, 220, 220]);
});

// ---- UTC timeline ----
const TL_Y = 936, TL_H = 42;
rect(8, TL_Y, 1008, TL_H, NAVY);
drawText("UTC", 16, TL_Y + 6, 1, [200, 210, 230]);
const TL: [string, string, number, number][] = [
  ["05:30", "KUNAR BLAST", 0, -10], ["07:35", "1,246 DRONES", 1, -10], ["12:36", "TAIWAN RESULT", 0, -10],
  ["15:59", "MYANMAR WEDDING", 1, -95], ["16:53", "BBC: DOZENS DEAD", 0, 8], ["22:32", "BLACK FRIDAY $13.1BN", 1, -125],
];
for (const [t, label, stagger, ldx] of TL) {
  const [hh, mm] = t.split(":").map(Number);
  const tx = 60 + Math.round(((hh + mm / 60) / 24) * 930);
  rect(tx, TL_Y + 2, 2, 8, GOLD);
  const lx = Math.max(60, Math.min(tx + ldx, 1016 - textWidth(label, 1)));
  if (stagger === 0) { drawText(t, tx - 15, TL_Y + 12, 1, GOLD); drawText(label, lx, TL_Y + 24, 1, WHITE); }
  else { drawText(label, lx, TL_Y + 12, 1, WHITE); drawText(t, tx - 15, TL_Y + 24, 1, GOLD); }
}

// ---- footer ----
rect(0, 984, W, 40, NAVY);
centerText("47 STORIES  |  33 COUNTRIES  |  6 CONTINENTS  -  ALL REPORTED SAT 28 NOV 2026", 990, 2, WHITE);
centerText("SOURCES: AP  BBC  REUTERS  AL JAZEERA  AFP  -  EVERY FACT AS REPORTED THAT DAY", 1008, 1, [180, 190, 205]);

// ---- PNG encode (stdlib zlib, filter 0) ----
function crc32(b: Buffer): number {
  let table = (crc32 as any)._t as Int32Array;
  if (!table) {
    table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c;
    }
    (crc32 as any)._t = table;
  }
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = table[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  raw.set(buf.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + "/entry.png", png);
console.log("wrote " + outDir + "/entry.png " + png.length + " bytes, 47 stories");
