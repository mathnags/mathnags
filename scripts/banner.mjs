// Generates assets/banner.svg (original pixel art, neon palette). Run: node scripts/banner.mjs
import { writeFileSync, mkdirSync } from 'node:fs';

const W = 1200, H = 300;
const C = { bg: '#0a0b1e', cyan: '#00f0ff', pink: '#ff2e97', yellow: '#ffe66d', violet: '#7b2fff', green: '#39ff88', dark: '#141633' };

// 5x7 bitmap font, only the glyphs the banner uses
const FONT = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#.#.#', '#..##', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '>': ['#....', '.#...', '..#..', '...#.', '..#..', '.#...', '#....'],
  ' ': Array(7).fill('.....'),
};

const px = (x, y, s) => `M${x} ${y}h${s}v${s}h-${s}z`;

function text(str, x, y, s) {
  let d = '';
  [...str].forEach((ch, i) => {
    const g = FONT[ch];
    if (!g) throw new Error(`glyph missing: ${ch}`);
    g.forEach((row, r) => [...row].forEach((c, k) => {
      if (c === '#') d += px(x + (i * 6 + k) * s, y + r * s, s);
    }));
  });
  return d;
}

// sprite: rows of chars, palette maps char -> color ('.' = empty)
function sprite(rows, x, y, s, pal) {
  const paths = {};
  rows.forEach((row, r) => [...row].forEach((c, k) => {
    if (pal[c]) paths[c] = (paths[c] || '') + px(x + k * s, y + r * s, s);
  }));
  return Object.entries(paths).map(([c, d]) => `<path fill="${pal[c]}" d="${d}"/>`).join('');
}

const BALL = [
  '...####...', '..##s###..', '.##ss####.', '#s##s##ss#', '#s#s##s###',
  '##ss#s####', '#####s##s#', '.####s#ss.', '..##s##s..', '...####...',
];
const MONITOR = [
  'cccccccccccccccc', 'ckkkkkkkkkkkkkkc', 'ckggggkkgggkkkkc', 'ckkkkkkkkkkkkkkc',
  'ckkgggggkggkkkkc', 'ckkkkkkkkkkkkkkc', 'ckkkkkkkkkkkkkkc', 'ckmmkkkkkkkkkkkc',
  'ckkkkkkkkkkkkkkc', 'cccccccccccccccc', '......cccc......', '....cccccccc....',
];

// deterministic stars
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stars = Array.from({ length: 60 }, (_, i) => {
  const x = Math.floor(rnd() * W / 4) * 4, y = Math.floor(rnd() * 210 / 4) * 4;
  const twinkle = i % 6 === 0
    ? `<animate attributeName="opacity" values="1;.15;1" dur="${2 + (i % 5)}s" repeatCount="indefinite"/>` : '';
  return `<rect x="${x}" y="${y}" width="4" height="4" fill="${i % 3 ? '#ffffff' : C.cyan}" opacity="${(.3 + rnd() * .5).toFixed(2)}">${twinkle}</rect>`;
}).join('');

// synthwave floor: horizon at y=232, lines converging to the center
const HZ = 232;
let grid = `<line x1="0" y1="${HZ}" x2="${W}" y2="${HZ}" stroke="${C.pink}" stroke-width="3"/>`;
for (let i = -12; i <= 12; i++) grid += `<line x1="${W / 2}" y1="${HZ}" x2="${W / 2 + i * 110}" y2="${H}" stroke="${C.violet}" stroke-width="2" opacity=".7"/>`;
[6, 14, 26, 44].forEach(dy => grid += `<line x1="0" y1="${HZ + dy}" x2="${W}" y2="${HZ + dy}" stroke="${C.violet}" stroke-width="2" opacity=".7"/>`);

// typing subtitle: clip width grows one glyph at a time, then holds
const SUB = '> APPLIED AI + DATA', S2 = 5, step = 6 * S2;
const steps = SUB.length;
const widths = [...Array(steps + 1).keys()].map(n => n * step);
const typeVals = [...widths, ...Array(8).fill(widths.at(-1))].join(';');
const subX = 64, subY = 160;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" shape-rendering="crispEdges" role="img" aria-label="Matheus Nagano: applied AI + data">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg}"/><stop offset=".78" stop-color="#1d0b3a"/><stop offset="1" stop-color="#2a0a3a"/></linearGradient>
  <filter id="glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" opacity=".22"/></pattern>
  <clipPath id="type"><rect x="${subX}" y="${subY - 4}" height="${7 * S2 + 8}" width="0"><animate attributeName="width" values="${typeVals}" dur="${((steps + 8) * 0.18).toFixed(2)}s" calcMode="discrete" repeatCount="indefinite"/></rect></clipPath>
  <clipPath id="frame"><rect width="${W}" height="${H}" rx="16"/></clipPath>
</defs>
<g clip-path="url(#frame)">
<rect width="${W}" height="${H}" fill="url(#sky)"/>
${stars}
<circle cx="${W / 2}" cy="${HZ}" r="70" fill="${C.pink}" opacity=".18" filter="url(#glow)"/>
${grid}
<g filter="url(#glow)"><path fill="${C.cyan}" d="${text('MATHEUS NAGANO', 60, 60, 8)}"/></g>
<g filter="url(#glow)" clip-path="url(#type)"><path fill="${C.pink}" d="${text(SUB, subX, subY, S2)}"/></g>
<rect x="${subX + steps * step + 4}" y="${subY + 6 * S2}" width="${4 * S2}" height="${S2}" fill="${C.pink}"><animate attributeName="opacity" values="1;0" dur=".8s" calcMode="discrete" repeatCount="indefinite"/></rect>
<g filter="url(#glow)">${sprite(MONITOR, 860, 70, 8, { c: C.cyan, k: C.dark, g: C.green, m: C.pink })}</g>
<rect x="${860 + 5 * 8}" y="${70 + 7 * 8}" width="8" height="8" fill="${C.yellow}"><animate attributeName="opacity" values="1;0" dur="1s" calcMode="discrete" repeatCount="indefinite"/></rect>
<g filter="url(#glow)"><g>${sprite(BALL, 1060, 140, 7, { '#': C.yellow, s: C.pink })}<animateTransform attributeName="transform" type="translate" values="0 0;0 -48;0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".2 .7 .4 1;.6 0 .8 .3" dur="1.4s" repeatCount="indefinite"/></g></g>
<rect width="${W}" height="${H}" fill="url(#scan)"/>
</g>
</svg>
`;

mkdirSync(new URL('../assets/', import.meta.url), { recursive: true });
writeFileSync(new URL('../assets/banner.svg', import.meta.url), svg);
console.log('assets/banner.svg', svg.length, 'bytes');
