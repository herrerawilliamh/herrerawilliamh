// Genera las imágenes de los perfiles de GitHub con el kit de marca WillEdTech (BRAND.md).
//
//   node tools/generar.mjs --brand <checkout de willedtech/brand> [--org <checkout de willedtech/.github>]
//
// Escribe, en modo claro y oscuro:
//   assets/banner-*.svg            cabecera del perfil personal
//   assets/familia-*.svg           los productos de la familia WillEdTech
//   <org>/profile/assets/banner-*.svg y familia-*.svg   lo mismo para la organización
//
// Todo el texto va convertido a trazos con los contornos de tools/fonts/*.json del kit,
// porque GitHub muestra los SVG como imagen y no carga fuentes externas. Los logos y
// monogramas se insertan tal cual, sin redibujarlos.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? resolve(process.argv[i + 1]) : null; };
const BRAND = arg('--brand');
const ORG = arg('--org');
if (!BRAND) { console.error('Falta --brand <ruta al checkout de willedtech/brand>'); process.exit(1); }
const AQUI = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = (p) => readFileSync(join(BRAND, p), 'utf8');
const version = leer('VERSION').trim();

// ── Tokens (tokens/tailwind.config.js) ─────────────────────────────────────
const v = { 50: '#F4F7FD', 100: '#E6EBFA', 200: '#CAD5F3', 300: '#A7B6E7', 400: '#7E90D6', 500: '#5464BF', 600: '#4550A9', 700: '#363B93', 800: '#2A2C73', 900: '#1E1E54', 950: '#121137' };
const Y = '#F2E205', O = '#F27405', WH = '#FFFFFF', K = 0.3706;
const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'; // --wt-ease-out
const r = (n) => Math.round(n * 10) / 10;

const MODO = {
  oscuro: { bg: v[950], tinta: WH, suave: v[200], tenue: v[300], cristal: v[300], cristalA: 0.14, canto: 0.18, grano: 0.22,
    tarjeta: 'rgba(255,255,255,0.04)', borde: 'rgba(255,255,255,0.14)' },
  claro: { bg: v[50], tinta: v[950], suave: v[800], tenue: v[600], cristal: WH, cristalA: 0.5, canto: 0.55, grano: 0.14, sombra: true, bordeVidrio: v[300],
    tarjeta: WH, borde: v[200] },
};

// ── Texto en trazos ────────────────────────────────────────────────────────
const FUENTE = {
  titulo: JSON.parse(leer('tools/fonts/merriweather-sans-800.json')),
  texto: JSON.parse(leer('tools/fonts/atkinson-hyperlegible-700.json')),
};
function medir(s, f, size, track = 0) {
  const F = FUENTE[f]; let x = 0;
  for (let i = 0; i < s.length; i++) {
    const g = F.glifos[s[i]]; if (!g) throw new Error(`"${s[i]}" no está en la fuente ${f}`);
    x += g.a + (F.kern[s[i] + (s[i + 1] ?? '')] ?? 0) + (i < s.length - 1 ? track * F.upm : 0);
  }
  return (x * size) / F.upm;
}
function trazar(s, f, size, x, y, track = 0) {
  const F = FUENTE[f], k = size / F.upm; let cx = 0, d = '';
  for (let i = 0; i < s.length; i++) {
    const g = F.glifos[s[i]];
    d += g.d.replace(/([MLHVCQZ])([^MLHVCQZ]*)/gi, (_, cmd, args) => {
      const n = args.trim() ? args.trim().split(/[\s,]+/).map(Number) : [];
      const X = (a) => r(x + (cx + a) * k), Yy = (b) => r(y - b * k);
      const c = cmd.toUpperCase();
      if (c === 'Z') return 'Z';
      if (c === 'H') return 'H' + n.map(X).join(' ');
      if (c === 'V') return 'V' + n.map(Yy).join(' ');
      const o = []; for (let j = 0; j < n.length; j += 2) o.push(X(n[j]) + ' ' + Yy(n[j + 1]));
      return c + o.join(' ');
    });
    cx += g.a + (F.kern[s[i] + (s[i + 1] ?? '')] ?? 0) + track * F.upm;
  }
  return d;
}
const texto = (s, f, size, x, y, color, track = 0) => `<path fill="${color}" d="${trazar(s, f, size, x, y, track)}"/>`;
const titulo = (s, size, x, y, color) => texto(s, 'titulo', size, x, y, color, -0.02); // Merriweather Sans 800, −0,02em
function partir(s, f, size, ancho) {
  const lineas = []; let actual = '';
  for (const p of s.split(/ (?!\d)/)) { // no parte antes de una cifra (LTI 1.3)
    const prueba = actual ? actual + ' ' + p : p;
    if (actual && medir(prueba, f, size) > ancho) { lineas.push(actual); actual = p; } else actual = prueba;
  }
  if (actual) lineas.push(actual);
  return lineas;
}

// ── Logos tal cual ─────────────────────────────────────────────────────────
/** Inserta un SVG oficial en (x, y) con la altura dada; currentColor toma `color`. */
function logo(ruta, x, y, alto, color) {
  const src = leer(ruta);
  const [, , vw, vh] = src.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const cuerpo = src.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return { ancho: (vw * alto) / vh, svg: `<g style="color:${color}"><svg x="${r(x)}" y="${r(y)}" width="${r((vw * alto) / vh)}" height="${alto}" viewBox="0 0 ${vw} ${vh}">${cuerpo}</svg></g>` };
}

// ── Fondo "Luz y vidrio" (BRAND.md §12), adaptado a una cabecera ────────────
function fondo(W, H, m, { animar = true } = {}) {
  const M = MODO[m], d = m === 'oscuro', defs = [], capas = [];
  const luz = (id, cx, cy, rx, ry, color, a) => {
    defs.push(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${cx} ${cy}) scale(${rx} ${ry}) translate(${-cx} ${-cy})"><stop offset="0" stop-color="${color}" stop-opacity="${a}"/><stop offset=".45" stop-color="${color}" stop-opacity="${r(a * 0.45)}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`);
    capas.push(`<rect width="${W}" height="${H}" fill="url(#${id})"/>`);
  };
  luz('lv', W * 0.08, -60, 900, 520, v[500], d ? 0.5 : 0.36);
  luz('lp', W - 520, H - 120, 620, 420, d ? v[400] : v[300], d ? 0.34 : 0.45);
  luz('lo', W - 160, H + 40, 640, 380, O, d ? 0.55 : 0.2);
  luz('ly', W - 40, H + 60, 340, 220, Y, 0.22);
  if (M.sombra) defs.push(`<filter id="sombra" x="-30%" y="-10%" width="160%" height="130%"><feDropShadow dx="-10" dy="14" stdDeviation="16" flood-color="${v[600]}" flood-opacity=".22"/></filter>`);
  // Tres pilares de vidrio a la derecha, de menor a mayor, con el techo en el corte de 20,3°.
  const PW = 150, PG = 38, c = H + 0.3706 * (W - 3 * PW - 2 * PG - 60) - 90, x0 = W - 3 * PW - 2 * PG - 60;
  [0, 1, 2].forEach((i) => {
    const x = x0 + i * (PW + PG), w = i === 2 ? W + 20 - x : PW, y0 = c - K * x, y1 = c - K * (x + w), base = H + 20;
    const a = M.cristalA + i * 0.05;
    defs.push(`<linearGradient id="v${i}" x1="0" y1="${r(Math.min(y0, y1))}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${M.cristal}" stop-opacity="${a}"/><stop offset="1" stop-color="${M.cristal}" stop-opacity="${r(a * 0.25)}"/></linearGradient>`);
    const filo = i === 2 ? Y : WH, filoA = i === 2 ? 1 : d ? 0.55 : 0.95, grosor = i === 2 ? 5 : 2;
    capas.push(`<g class="pilar p${i}"><path fill="url(#v${i})"${M.sombra ? ' filter="url(#sombra)"' : ''} d="M${r(x)} ${r(y0)}L${r(x + w)} ${r(y1)}V${base}H${r(x)}Z"/><path fill="none" stroke="${M.bordeVidrio || WH}" stroke-opacity="${M.canto}" stroke-width="1.5" d="M${r(x + 0.75)} ${base}V${r(y0)}"/><path fill="none" stroke="${filo}" stroke-opacity="${filoA}" stroke-width="${grosor}" stroke-linecap="round" d="M${r(x)} ${r(y0)}L${r(x + w)} ${r(y1)}"/></g>`);
  });
  defs.push(`<filter id="grano" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1 0"/></filter>`);
  capas.push(`<rect width="${W}" height="${H}" filter="url(#grano)" opacity="${M.grano}" style="mix-blend-mode:overlay"/>`);
  // Movimiento A (BRAND.md §8): los pilares suben escalonados una sola vez. Solo transform y opacidad.
  const estilo = animar ? `<style>@media (prefers-reduced-motion: no-preference){.pilar{animation:sube 700ms ${EASE} both}.p1{animation-delay:120ms}.p2{animation-delay:240ms}.entra{animation:entra 600ms ${EASE} 200ms both}}@keyframes sube{from{transform:translateY(60px);opacity:0}to{transform:none;opacity:1}}@keyframes entra{from{transform:translateY(8px);opacity:0}to{transform:none;opacity:1}}</style>` : '';
  return { defs: estilo + defs.join(''), capas: `<rect width="${W}" height="${H}" fill="${M.bg}"/>` + capas.join('') };
}

const envolver = (W, H, etiqueta, defs, cuerpo) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${etiqueta}">\n<!-- Generado por tools/generar.mjs con WillEdTech Brand ${version}. No se edita a mano. -->\n<defs>${defs}</defs>\n${cuerpo}\n</svg>\n`;

// ── Cabeceras ──────────────────────────────────────────────────────────────
const W = 1600, H = 420, X = 88;

function bannerPersonal(m) {
  const M = MODO[m], f = fondo(W, H, m);
  const marca = logo('logo/willedtech-horizontal.svg', X, 64, 40, M.tinta);
  const cuerpo = [
    f.capas,
    `<g class="entra">`,
    marca.svg,
    titulo('William Herrera', 92, X - 4, 222, M.tinta),
    texto('Docente de tecnología. Construyo herramientas para enseñar y aprender.', 'texto', 30, X, 284, M.suave),
    texto('Colombia · Moodle · LTI 1.3 · Reveal.js · IoT · IA aplicada al aula', 'texto', 22, X, 338, M.tenue),
    `</g>`,
  ].join('');
  return envolver(W, H, 'William Herrera · Docente de tecnología · WillEdTech', f.defs, cuerpo);
}

function bannerOrg(m) {
  const M = MODO[m], f = fondo(W, H, m);
  const marca = logo('logo/willedtech-horizontal-lema.svg', X, 64, 92, M.tinta);
  const cuerpo = [
    f.capas,
    `<g class="entra">`,
    marca.svg,
    titulo('Tecnología educativa que se', 58, X - 3, 262, M.tinta),
    titulo('construye en vivo', 58, X - 3, 330, M.tinta),
    texto('Plataformas, recursos y talleres abiertos para docentes y estudiantes', 'texto', 24, X, 380, M.tenue),
    `</g>`,
  ].join('');
  return envolver(W, H, 'WillEdTech · Tecnología educativa que se construye en vivo', f.defs, cuerpo);
}

// ── Familia de productos (BRAND.md §2) ─────────────────────────────────────
const PRODUCTOS = [
  ['learning', 'WillEdTech Learning', 'Aprendizaje en tu LMS · LTI 1.3'],
  ['campus', 'WillEdTech Campus', 'Tu aula virtual'],
  ['author', 'WillEdTech Author', 'Crea presentaciones interactivas'],
  ['interact', 'WillEdTech Interact', 'Interacción en vivo con tu audiencia'],
  ['forge', 'WillEdTech Forge', 'Fábrica de recursos interactivos'],
  ['platform-studio', 'WillEdTech Platform Studio', 'Generador de contenido'],
  ['pad', 'Pad by WillEdTech', 'Escritura colaborativa en tiempo real'],
  ['livecodes', 'LiveCodes by WillEdTech', 'Programación en vivo en el navegador'],
  ['openproject', 'OpenProject by WillEdTech', 'Planea y sigue tus proyectos'],
  ['iot', 'IoT by WillEdTech', 'Sensores y datos en tiempo real'],
];

/** Rectángulo con radios asimétricos 1:3 (token `rounded-asym`: 1rem 3rem 1rem 3rem). */
const asim = (x, y, w, h, a = 12, b = 36) =>
  `M${x + a} ${y}H${x + w - b}A${b} ${b} 0 0 1 ${x + w} ${y + b}V${y + h - a}A${a} ${a} 0 0 1 ${x + w - a} ${y + h}H${x + b}A${b} ${b} 0 0 1 ${x} ${y + h - b}V${y + a}A${a} ${a} 0 0 1 ${x + a} ${y}Z`;

function familia(m) {
  const M = MODO[m], cols = 5, gap = 20, pad = 28, cw = (W - 2 * pad - (cols - 1) * gap) / cols, ch = 230;
  const filas = Math.ceil(PRODUCTOS.length / cols), FH = filas * ch + (filas - 1) * gap + 2 * pad;
  const piezas = [`<path fill="${M.bg}" d="${asim(0, 0, W, FH, 16, 48)}"/>`];
  PRODUCTOS.forEach(([slug, nombre, desc], i) => {
    const x = pad + (i % cols) * (cw + gap), y = pad + Math.floor(i / cols) * (ch + gap), ix = x + 28;
    piezas.push(`<path fill="${M.tarjeta}" stroke="${M.borde}" stroke-width="1.5" d="${asim(x + 0.75, y + 0.75, cw - 1.5, ch - 1.5)}"/>`);
    piezas.push(logo(`products/${slug}/${slug}-marca.svg`, ix, y + 28, 64, M.tinta).svg);
    let size = 22; while (medir(nombre, 'texto', size) > cw - 56) size -= 0.5;
    piezas.push(texto(nombre, 'texto', size, ix, y + 136, M.tinta));
    partir(desc, 'texto', 18, cw - 56).forEach((l, j) => piezas.push(texto(l, 'texto', 18, ix, y + 170 + j * 24, M.tenue)));
  });
  const alt = 'Familia WillEdTech: ' + PRODUCTOS.map(([, n, d]) => `${n} (${d})`).join(', ');
  return envolver(W, FH, alt, '', piezas.join(''));
}

// ── Escritura ──────────────────────────────────────────────────────────────
function escribir(dir, archivos) {
  mkdirSync(dir, { recursive: true });
  for (const [n, t] of Object.entries(archivos)) writeFileSync(join(dir, n), t);
  console.log(`${Object.keys(archivos).length} archivos en ${dir}`);
}
const ambos = (fn, base) => Object.fromEntries(['claro', 'oscuro'].map((m) => [`${base}-${m}.svg`, fn(m)]));

escribir(join(AQUI, 'assets'), { ...ambos(bannerPersonal, 'banner'), ...ambos(familia, 'familia') });
if (ORG) escribir(join(ORG, 'profile/assets'), { ...ambos(bannerOrg, 'banner'), ...ambos(familia, 'familia') });
