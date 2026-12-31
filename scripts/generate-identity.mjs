/**
 * Zodiac  ai — repository identity asset generator.
 *
 * Builds the animated SVG assets used by the repository README from the
 * committed vector glyph outlines (assets/wordmark-paths.json) and brush mark
 * (assets/zodiac-mark.png). No runtime dependencies: the SVGs are self-contained
 * (embedded vector paths + embedded mark) so they animate inside GitHub's
 * <img> sanitizer with zero external requests or JavaScript.
 *
 * Run: node scripts/generate-identity.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = path.join(ROOT, "assets");

const DATA = JSON.parse(
  fs.readFileSync(path.join(ASSETS, "wordmark-paths.json"), "utf8"),
);
const MARK_B64 = fs
  .readFileSync(path.join(ASSETS, "zodiac-mark.png"))
  .toString("base64");
const MARK_HREF = `data:image/png;base64,${MARK_B64}`;

const BLUE = "#1d62ff";
const BLUE_LIGHT = "#62a3ff";
const BLUE_DEEP = "#0a2a75";
const BLACK = "#02050b";
const WHITE = "#edf4ff";
const MONO = "IBM Plex Mono, ui-monospace, SFMono-Regular, Menlo, monospace";

const BASE = DATA.baseline;
const VB = DATA.viewBox;
const AI = DATA.aiOffset;

/* ------------------------------------------------------------------ *
 * Shared <defs> and <style>
 * ------------------------------------------------------------------ */

function sharedDefs(prefix) {
  const p = (name) => `${prefix}-${name}`;
  return `<defs>
  <linearGradient id="${p("ink")}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#ffffff"/>
    <stop offset="68%" stop-color="${WHITE}"/>
    <stop offset="100%" stop-color="#bdd4ff"/>
  </linearGradient>
  <linearGradient id="${p("ai")}" x1="0" y1="0" x2="0.25" y2="1">
    <stop offset="0%" stop-color="#79b4ff"/>
    <stop offset="45%" stop-color="${BLUE}"/>
    <stop offset="100%" stop-color="#1247c8"/>
  </linearGradient>
  <linearGradient id="${p("trace")}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="${BLUE_LIGHT}"/>
    <stop offset="55%" stop-color="${BLUE}"/>
    <stop offset="100%" stop-color="#9cc8ff"/>
  </linearGradient>
  <linearGradient id="${p("sheen")}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
    <stop offset="46%" stop-color="#ffffff" stop-opacity="0.6"/>
    <stop offset="54%" stop-color="#9cc8ff" stop-opacity="0.75"/>
    <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="${p("halo")}" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="${BLUE}" stop-opacity="0.24"/>
    <stop offset="65%" stop-color="${BLUE}" stop-opacity="0.06"/>
    <stop offset="100%" stop-color="${BLUE}" stop-opacity="0"/>
  </radialGradient>
  <filter id="${p("tint")}" x="-10%" y="-10%" width="120%" height="120%">
    <feFlood flood-color="#4d92ff" result="flood"/>
    <feComposite in="flood" in2="SourceAlpha" operator="in"/>
  </filter>
  <pattern id="${p("grid")}" width="40" height="40" patternUnits="userSpaceOnUse">
    <path d="M40 0H0V40" fill="none" stroke="${BLUE}" stroke-opacity="0.07" stroke-width="0.7"/>
  </pattern>
</defs>`;
}

const STYLE = `<style>
  .anim { display: inline; }
  .still { display: none; }
  @media (prefers-reduced-motion: reduce) {
    .anim { display: none; }
    .still { display: inline; }
  }
  .trace {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    opacity: 0;
    animation: zd-trace 0.68s cubic-bezier(0.65,0,0.35,1) forwards;
  }
  .trace-end { stroke-dashoffset: 0; opacity: 0.28; }
  .reticle-pop {
    transform-box: fill-box;
    transform-origin: center;
    opacity: 0;
    animation: zd-pop 0.7s cubic-bezier(0.34,1.4,0.5,1) forwards;
  }
  .iris {
    transform-box: fill-box;
    transform-origin: center;
    clip-path: circle(0% at 50% 50%);
    animation: zd-iris 1.15s cubic-bezier(0.16,1,0.3,1) forwards;
  }
  .dial-ticks { animation: zd-fade 0.9s ease-out 0.35s both; }
  .dial-ring {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    animation: zd-trace 1.1s cubic-bezier(0.76,0,0.24,1) 0.05s forwards;
  }
  .arc-cw { animation: zd-cw 72s linear infinite; }
  .arc-ccw { animation: zd-ccw 104s linear infinite; }
  .sweep { animation: zd-sweep 1.5s cubic-bezier(0.76,0,0.24,1) 0.12s forwards; }
  .sheen { animation: zd-sheen 1.15s cubic-bezier(0.16,1,0.3,1) 1.5s both; }
  .datum { animation: zd-draw 0.7s cubic-bezier(0.65,0,0.35,1) 0.02s both; }
  .blink { animation: zd-blink 1.1s steps(1) infinite; }
  .scan { animation: zd-scan 7s ease-in-out 2.6s infinite; }
  @keyframes zd-trace {
    0% { stroke-dashoffset: 1; opacity: 0; }
    10% { opacity: 1; }
    100% { stroke-dashoffset: 0; opacity: 1; }
  }
  @keyframes zd-fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes zd-pop {
    from { opacity: 0; transform: scale(0) rotate(-90deg); }
    to { opacity: 1; transform: scale(1) rotate(0deg); }
  }
  @keyframes zd-iris {
    from { clip-path: circle(0% at 50% 50%); transform: rotate(-22deg) scale(1.18); }
    to { clip-path: circle(78% at 50% 50%); transform: rotate(0deg) scale(1); }
  }
  @keyframes zd-draw { from { stroke-dashoffset: 1; opacity: 0.9; } to { stroke-dashoffset: 0; opacity: 0.9; } }
  @keyframes zd-cw { to { transform: rotate(360deg); } }
  @keyframes zd-ccw { to { transform: rotate(-360deg); } }
  @keyframes zd-sweep {
    from { transform: rotate(0deg); opacity: 0.9; }
    to { transform: rotate(360deg); opacity: 0; }
  }
  @keyframes zd-sheen {
    from { transform: translateX(-900px); }
    to { transform: translateX(4300px); }
  }
  @keyframes zd-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
  @keyframes zd-scan {
    0%, 100% { transform: translateX(-900px); opacity: 0; }
    8% { opacity: 0.7; }
    92% { opacity: 0.7; }
  }
</style>`;

/* ------------------------------------------------------------------ *
 * Wordmark — animated vector typography
 * ------------------------------------------------------------------ */

function wordmark(prefix, { animated = true, align = "sequence" } = {}) {
  const p = (n) => `${prefix}-${n}`;
  const glyphs = [
    ...DATA.zodiac.glyphs.map((g, i) => ({
      ...g,
      x: g.x,
      delay: 0.16 + i * 0.085,
      fillDelay: 0.48 + i * 0.085,
      fill: `url(#${p("ink")})`,
      strokeW: 6,
      key: `z${i}`,
    })),
    ...DATA.ai.glyphs.map((g, i) => ({
      ...g,
      x: AI + g.x,
      delay: 0.76 + i * 0.1,
      fillDelay: 1.02 + i * 0.1,
      fill: `url(#${p("ai")})`,
      strokeW: 8,
      key: `a${i}`,
    })),
  ];

  if (!animated || align === "lockup") {
    return `<g class="still">
      ${glyphs
        .map(
          (g) =>
            `<path d="${g.d}" transform="translate(${g.x} ${BASE})" fill="${g.fill}" stroke="url(#${p("trace")})" stroke-width="1.5" stroke-opacity="0.25"/>`,
        )
        .join("\n")}
      ${crosshair(DATA.crosshair.x, DATA.crosshair.y, "still")}
    </g>`;
  }

  const animatedGlyphs = glyphs
    .map((g) => {
      const clipId = p(`clip-${g.key}`);
      return `<defs>
        <clipPath id="${clipId}">
          <rect x="${g.x - 40}" y="${BASE}" width="${g.advance + 80}" height="0">
            <animate attributeName="y" values="${BASE};0" begin="${g.fillDelay}s" dur="0.62s"
              fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.16 1 0.3 1"/>
            <animate attributeName="height" values="0;${VB.height}" begin="${g.fillDelay}s" dur="0.62s"
              fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.16 1 0.3 1"/>
          </rect>
        </clipPath>
      </defs>
      <path class="trace" d="${g.d}" transform="translate(${g.x} ${BASE})"
        fill="none" stroke="url(#${p("trace")})" stroke-width="${g.strokeW}"
        stroke-linejoin="round" pathLength="1" style="animation-delay:${g.delay}s"/>
      <g clip-path="url(#${clipId})">
        <path d="${g.d}" transform="translate(${g.x} ${BASE})" fill="${g.fill}"/>
      </g>`;
    })
    .join("\n");

  const silhouette = glyphs
    .map(
      (g) =>
        `<path d="${g.d}" transform="translate(${g.x} ${BASE})"/>`,
    )
    .join("");

  return `<g class="anim">
    <line class="datum" x1="0" y1="${BASE + 42}" x2="${VB.width}" y2="${BASE + 42}"
      stroke="${BLUE}" stroke-width="3" stroke-dasharray="1" pathLength="1"/>
    ${animatedGlyphs}
    ${crosshair(DATA.crosshair.x, DATA.crosshair.y, "animated")}
    <defs><clipPath id="${p("silhouette")}">${silhouette}</clipPath></defs>
    <g clip-path="url(#${p("silhouette")})">
      <rect class="sheen" x="-900" y="0" width="820" height="${VB.height}" fill="url(#${p("sheen")})"/>
    </g>
    <g opacity="0.55" stroke="#3a7bff" stroke-width="3">
      <line x1="0" y1="42" x2="0" y2="86"/>
      <line x1="${VB.width}" y1="42" x2="${VB.width}" y2="86"/>
      <line x1="${AI - 150}" y1="42" x2="${AI - 150}" y2="86"/>
    </g>
    <text x="0" y="32" fill="#5f89cc" font-family="${MONO}" font-size="26" letter-spacing="6">ZD—01</text>
    <text x="${VB.width}" y="32" text-anchor="end" fill="#5f89cc" font-family="${MONO}" font-size="26" letter-spacing="6">1000U / VECTOR</text>
  </g>
  ${wordmark(prefix, { animated: false, align: "lockup" })}`;
}

function crosshair(cx, cy, kind) {
  const cls = kind === "animated" ? 'class="reticle-pop"' : "";
  const style = kind === "animated" ? 'style="animation-delay:1.32s"' : "";
  return `<g transform="translate(${cx} ${cy})"><g ${cls} ${style}>
    <rect x="-62" y="-62" width="124" height="124" transform="rotate(45)"
      fill="none" stroke="#8dc2ff" stroke-width="13"/>
    <line x1="-108" y1="0" x2="108" y2="0" stroke="${BLUE_LIGHT}" stroke-width="10"/>
    <line x1="0" y1="-108" x2="0" y2="108" stroke="${BLUE_LIGHT}" stroke-width="10"/>
    <circle r="17" fill="#eaf4ff"/>
  </g></g>`;
}

/* ------------------------------------------------------------------ *
 * Emblem — brush crosshair inside calibrated optical reticle
 * ------------------------------------------------------------------ */

function mark(prefix, cx, cy, size, { animated = true, tintId = `${prefix}-tint` } = {}) {
  const R = size * 0.758; // outer dial radius relative to brush core
  const p = (n) => `${prefix}-${n}`;
  const ticks = Array.from({ length: 72 }, (_, i) => {
    const deg = i * 5;
    const rad = (deg * Math.PI) / 180;
    const major = i % 6 === 0;
    const r1 = R * (major ? 0.864 : 0.92);
    const r2 = R * 0.977;
    return `<line x1="${(cx + r1 * Math.sin(rad)).toFixed(2)}" y1="${(cy - r1 * Math.cos(rad)).toFixed(2)}"
      x2="${(cx + r2 * Math.sin(rad)).toFixed(2)}" y2="${(cy - r2 * Math.cos(rad)).toFixed(2)}"
      stroke="${BLUE_LIGHT}" stroke-width="${major ? 1.1 : 0.55}" stroke-opacity="${major ? 0.7 : 0.28}"/>`;
  }).join("");

  const brush = `<image href="${MARK_HREF}" x="${cx - size / 2}" y="${cy - size / 2}"
    width="${size}" height="${size}" filter="url(#${tintId})" preserveAspectRatio="xMidYMid meet"/>`;

  const dial = `
    <circle cx="${cx}" cy="${cy}" r="${R.toFixed(2)}" fill="none" stroke="${BLUE}"
      stroke-width="0.8" stroke-opacity="0.45" ${animated ? 'class="dial-ring" pathLength="1"' : ""}/>
    <g ${animated ? 'class="dial-ticks"' : ""}>${ticks}</g>
    <g style="transform-origin:${cx}px ${cy}px" ${animated ? 'class="arc-cw"' : ""}>
      <circle cx="${cx}" cy="${cy}" r="${(R * 0.795).toFixed(2)}" fill="none"
        stroke="${BLUE}" stroke-width="1.6" stroke-opacity="0.8"
        stroke-dasharray="${(R * 0.73).toFixed(1)} ${(R * 4.27).toFixed(1)}" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="${(R * 0.795).toFixed(2)}" fill="none"
        stroke="${BLUE_LIGHT}" stroke-width="0.9" stroke-opacity="0.35"
        stroke-dasharray="8 20 2 ${(R * 3.4).toFixed(1)}" stroke-linecap="round"/>
    </g>
    <g style="transform-origin:${cx}px ${cy}px" ${animated ? 'class="arc-ccw"' : ""}>
      <circle cx="${cx}" cy="${cy}" r="${(R * 0.705).toFixed(2)}" fill="none"
        stroke="${BLUE_LIGHT}" stroke-width="1" stroke-opacity="0.45"
        stroke-dasharray="${(R * 0.48).toFixed(1)} ${(R * 3.95).toFixed(1)}" stroke-linecap="round"/>
    </g>
    <g stroke="${BLUE_LIGHT}" stroke-width="0.9" stroke-opacity="0.6">
      <line x1="${cx}" y1="${(cy - R - 10).toFixed(2)}" x2="${cx}" y2="${(cy - R + 1).toFixed(2)}"/>
      <line x1="${cx}" y1="${(cy + R - 1).toFixed(2)}" x2="${cx}" y2="${(cy + R + 10).toFixed(2)}"/>
      <line x1="${(cx - R - 10).toFixed(2)}" y1="${cy}" x2="${(cx - R + 1).toFixed(2)}" y2="${cy}"/>
      <line x1="${(cx + R - 1).toFixed(2)}" y1="${cy}" x2="${(cx + R + 10).toFixed(2)}" y2="${cy}"/>
    </g>`;

  const sweep = animated
    ? `<g class="sweep" style="transform-origin:${cx}px ${cy}px">
        <path d="M${cx} ${cy} L${cx} ${(cy - R).toFixed(2)} A${R.toFixed(2)} ${R.toFixed(2)} 0 0 1 ${(cx + R * 0.7).toFixed(2)} ${(cy - R * 0.7).toFixed(2)} Z"
          fill="${BLUE}" fill-opacity="0.12"/>
        <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${(cy - R).toFixed(2)}"
          stroke="${BLUE_LIGHT}" stroke-width="1.3" stroke-opacity="0.85"/>
      </g>`
    : "";

  if (animated) {
    return `<g class="anim">
      ${dial}
      ${sweep}
      <g class="iris">${brush}</g>
    </g>
    <g class="still">${dial}${brush}</g>`;
  }
  return `<g>${dial}${brush}</g>`;
}

/* ------------------------------------------------------------------ *
 * Assets
 * ------------------------------------------------------------------ */

function heroSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 526" width="1200" height="526" role="img" aria-label="Zodiac  ai — animated identity">
  ${STYLE}
  ${sharedDefs("hero")}
  <rect width="1200" height="526" fill="${BLACK}"/>
  <rect width="1200" height="526" fill="url(#hero-grid)"/>
  <ellipse cx="600" cy="120" rx="540" ry="270" fill="url(#hero-halo)"/>
  <rect x="0.5" y="0.5" width="1199" height="525" fill="none" stroke="#152b53"/>
  <path d="M0 18V0H18 M1182 0H1200V18 M0 508V526H18 M1182 526H1200V508"
    fill="none" stroke="${BLUE_LIGHT}" stroke-width="1.2" stroke-opacity="0.75"/>

  <line x1="0" y1="48" x2="1200" y2="48" stroke="#152b53" stroke-width="1"/>
  <line x1="0" y1="496" x2="1200" y2="496" stroke="#152b53" stroke-width="1"/>
  <text x="28" y="31" fill="#7d9dd4" font-family="${MONO}" font-size="10" letter-spacing="2.6">ZD—01 / IDENTITY SEQUENCE</text>
  <text x="1172" y="31" text-anchor="end" fill="#7d9dd4" font-family="${MONO}" font-size="10" letter-spacing="2.6">TROJAN BLUE / OBSIDIAN BLACK</text>
  <rect x="908" y="22" width="6" height="6" fill="${BLUE}" class="blink"/>
  <text x="28" y="515" fill="#7d9dd4" font-family="${MONO}" font-size="10" letter-spacing="2.6">CONVERSATIONAL ANALYTICS · MULTI-AGENT</text>
  <text x="1172" y="515" text-anchor="end" fill="#7d9dd4" font-family="${MONO}" font-size="10" letter-spacing="2.6">MOTION STUDY 001</text>

  ${mark("hero", 600, 134, 116)}
  <line x1="600" y1="222" x2="600" y2="245" stroke="${BLUE_LIGHT}" stroke-opacity="0.75" stroke-width="1"/>
  <circle cx="600" cy="245" r="2.5" fill="${BLUE_LIGHT}"/>
  <g transform="translate(100 240) scale(0.2564)">
    ${wordmark("hero")}
  </g>

  <rect class="scan" x="0" y="48" width="180" height="448" fill="url(#hero-sheen)" opacity="0"/>
</svg>`;
}

function wordmarkSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.width} ${VB.height}" width="1200" height="283" role="img" aria-label="Zodiac  ai wordmark">
  ${STYLE}
  ${sharedDefs("wm")}
  ${wordmark("wm")}
</svg>`;
}

function markSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="320" height="320" role="img" aria-label="Zodiac  ai emblem">
  ${STYLE}
  ${sharedDefs("mk")}
  ${mark("mk", 100, 100, 116)}
</svg>`;
}

function architectureSvg() {
  const box = (x, y, w, h, title, sub, accent = false) => `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${accent ? "#071635" : "#050b16"}"
        stroke="${accent ? BLUE : "#1a3462"}" stroke-width="${accent ? 1.4 : 1}"/>
      <path d="M${x} ${y + 10}V${y}H${x + 10} M${x + w - 10} ${y + h}H${x + w}V${y + h - 10}"
        fill="none" stroke="${BLUE_LIGHT}" stroke-width="1" stroke-opacity="0.7"/>
      <text x="${x + 18}" y="${y + 30}" fill="${accent ? WHITE : "#cddcf7"}"
        font-family="${MONO}" font-size="12" font-weight="500" letter-spacing="1.2">${title}</text>
      <text x="${x + 18}" y="${y + 52}" fill="#8194b4" font-family="${MONO}" font-size="10">${sub}</text>
    </g>`;
  const conn = (d, dotX, dotY, label, lx, ly) => `
    <path d="${d}" fill="none" stroke="${BLUE}" stroke-width="1.2" stroke-dasharray="5 4"/>
    <circle cx="${dotX}" cy="${dotY}" r="3" fill="${BLUE_LIGHT}"/>
    <text x="${lx}" y="${ly}" text-anchor="middle" fill="#7d9dd4" font-family="${MONO}" font-size="9" letter-spacing="1.4">${label}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 360" width="960" height="360" role="img" aria-label="Zodiac ai system architecture">
  <defs>
    <pattern id="arch-grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0V32" fill="none" stroke="${BLUE}" stroke-opacity="0.06" stroke-width="0.7"/>
    </pattern>
  </defs>
  <rect width="960" height="360" fill="${BLACK}"/>
  <rect width="960" height="360" fill="url(#arch-grid)"/>
  <rect x="0.5" y="0.5" width="959" height="359" fill="none" stroke="#152b53"/>
  <text x="26" y="30" fill="${BLUE_LIGHT}" font-family="${MONO}" font-size="10" letter-spacing="2.4">SYSTEM ARCHITECTURE / ZD—02</text>
  <text x="934" y="30" text-anchor="end" fill="#6e8dc4" font-family="${MONO}" font-size="10" letter-spacing="2">REST · SQLITE · LLM TOOLS</text>

  ${box(40, 78, 250, 82, "REACT + TYPESCRIPT", "TanStack Router · Plotly · Mermaid", true)}
  ${box(40, 226, 250, 82, "SALES DATASET", "SQLite · data/sales.db")}
  ${box(355, 152, 250, 82, "FASTAPI ENGINE", "POST /chat · backend/main.py", true)}
  ${box(670, 78, 250, 82, "LLM PROVIDERS", "backend/providers.py")}
  ${box(670, 226, 250, 82, "AGENT TOOLS", "schema · query · chart · diagram")}

  ${conn("M290 119 H322 V178 H355", 355, 178, "REST / JSON", 322, 109)}
  ${conn("M355 208 H322 V267 H290", 290, 267, "SQL", 322, 257)}
  ${conn("M605 178 H638 V119 H670", 670, 119, "PLAN", 638, 109)}
  ${conn("M605 208 H638 V267 H670", 670, 267, "EXECUTE", 638, 257)}
  <text x="26" y="342" fill="#6e8dc4" font-family="${MONO}" font-size="9" letter-spacing="2">ZODIAC  AI · CONVERSATIONAL ANALYTICS</text>
</svg>`;
}

function socialSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 640" width="1280" height="640" role="img" aria-label="Zodiac  ai repository preview">
  <style>.anim { display: none; } .still { display: inline; }</style>
  ${sharedDefs("soc")}
  <rect width="1280" height="640" fill="${BLACK}"/>
  <rect width="1280" height="640" fill="url(#soc-grid)"/>
  <ellipse cx="640" cy="160" rx="620" ry="320" fill="url(#soc-halo)"/>
  <rect x="0.5" y="0.5" width="1279" height="639" fill="none" stroke="#152b53"/>
  <path d="M0 20V0H20 M1260 0H1280V20 M0 620V640H20 M1260 640H1280V620"
    fill="none" stroke="${BLUE_LIGHT}" stroke-width="1.5" stroke-opacity="0.75"/>
  <text x="34" y="44" fill="#7d9dd4" font-family="${MONO}" font-size="12" letter-spacing="3">ZD—01 / CONVERSATIONAL ANALYTICS</text>
  <text x="1246" y="44" text-anchor="end" fill="#7d9dd4" font-family="${MONO}" font-size="12" letter-spacing="3">TROJAN BLUE / OBSIDIAN</text>
  <line x1="0" y1="66" x2="1280" y2="66" stroke="#152b53"/>
  ${mark("soc", 640, 180, 148)}
  <line x1="640" y1="282" x2="640" y2="310" stroke="${BLUE_LIGHT}" stroke-opacity="0.75"/>
  <g transform="translate(90 320) scale(0.282)">
    ${wordmark("soc", { animated: false, align: "lockup" })}
  </g>
  <line x1="0" y1="588" x2="1280" y2="588" stroke="#152b53"/>
  <text x="34" y="616" fill="#7d9dd4" font-family="${MONO}" font-size="11" letter-spacing="2.6">ASK YOUR DATA ANYTHING · TABLES, CHARTS &amp; DIAGRAMS</text>
  <text x="1246" y="616" text-anchor="end" fill="#7d9dd4" font-family="${MONO}" font-size="11" letter-spacing="2.6">REACT · FASTAPI · SQLITE</text>
</svg>`;
}

function ruleSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 24" width="1200" height="24" role="presentation">
  <defs>
    <linearGradient id="rule-grad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${BLUE}" stop-opacity="0"/>
      <stop offset="20%" stop-color="${BLUE}" stop-opacity="0.65"/>
      <stop offset="50%" stop-color="${BLUE_LIGHT}" stop-opacity="0.95"/>
      <stop offset="80%" stop-color="${BLUE}" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="${BLUE}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <line x1="0" y1="12" x2="1200" y2="12" stroke="url(#rule-grad)" stroke-width="1"/>
  <path d="M600 5 L607 12 L600 19 L593 12 Z" fill="none" stroke="${BLUE_LIGHT}" stroke-width="1"/>
  <circle cx="600" cy="12" r="1.5" fill="${BLUE_LIGHT}"/>
  <line x1="40" y1="8" x2="40" y2="16" stroke="${BLUE}" stroke-opacity="0.5"/>
  <line x1="1160" y1="8" x2="1160" y2="16" stroke="${BLUE}" stroke-opacity="0.5"/>
</svg>`;
}

const outputs = {
  "rule.svg": ruleSvg(),
  "zodiac-hero.svg": heroSvg(),
  "zodiac-wordmark.svg": wordmarkSvg(),
  "zodiac-mark.svg": markSvg(),
  "zodiac-architecture.svg": architectureSvg(),
  "social-preview.svg": socialSvg(),
};

for (const [name, content] of Object.entries(outputs)) {
  const target = path.join(ASSETS, name);
  fs.writeFileSync(target, content);
  console.log(`wrote assets/${name} (${(content.length / 1024).toFixed(1)} kB)`);
}
