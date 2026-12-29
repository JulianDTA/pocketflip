// PocketFlip: board looks (deck bottom, wheels, grip) and the 16-bit pixel editor.
// All artwork is original. Decks and wheels are SVG drawn to canvases; grips are procedural.

export const PAL = ['#0e0f12','#1d1f24','#2c2f36','#3d4149','#525760','#6b7078','#878c93','#a5a9ae','#c3c5c6','#e4e2dc','#f7f4ea','#9aa6b4','#3a332c','#5a2a22','#8c3b2b','#b5573a','#a4521f','#f2c230','#ff6a1a','#2fcf9c'];
// pixel canvases match the 3D parts: the deck is 0.84 x 3.2 (24 x 92 px), the wheel face is a disc
export const SZ = {deck:{w:24, h:92}, wheel:{w:24, h:24}, grip:{w:24, h:92}};
export const BASE = {deck:'#d8ad74', wheel:'#efe6d2', grip:'#1a1a1c'};
export function inside(t, c, r){
  const x = c + .5, y = r + .5;
  if (t === 'wheel'){ const d = Math.hypot(x - 12, y - 12); return d <= 12 && d >= 3.6; }
  if (y < 12) return (x - 12)**2 + (y - 12)**2 <= 144;
  if (y > 80) return (x - 12)**2 + (y - 80)**2 <= 144;
  return true;
}
export function makePx(t, f){
  const {w, h} = SZ[t], a = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) a.push(inside(t, c, r) ? f(c, r) : -1);
  return a;
}
export const TPL = {
  deck: [
    ['Llamas', (c, r) => { const top = 92 - (34 + 8*Math.sin(c*.9) + 4*Math.cos(c*2.3)); return r < top ? 0 : r < top + 5 ? 17 : r < top + 12 ? 18 : 14; }],
    ['Damero', (c, r) => ((c >> 2) + (r >> 2)) % 2 ? 0 : 10],
    ['Vacía', () => -1]],
  wheel: [
    ['Diana', (c, r) => { const d = Math.hypot(c + .5 - 12, r + .5 - 12); return d > 10 ? 18 : d > 7 ? 10 : d > 5 ? 0 : 17; }],
    ['Mitades', c => c < 12 ? 19 : 10],
    ['Vacía', () => -1]],
  grip: [
    ['Camo', (c, r) => { const v = Math.sin((c >> 2)*1.7 + (r >> 2)*.9) + Math.cos((r >> 2)*1.3 - (c >> 2)); return v > .9 ? 19 : v > 0 ? 3 : 1; }],
    ['Franjas', (c, r) => (c + r) % 12 < 4 ? 17 : 1],
    ['Vacía', () => -1]]
};

const DECK_ART = ["<rect width=\"120\" height=\"384\" fill=\"#111\"/><g fill=\"#fffaf0\" stroke=\"#111\" stroke-width=\"3\"><g transform=\"rotate(32 60 192)\"><rect x=\"53\" y=\"96\" width=\"14\" height=\"192\" rx=\"6\"/><circle cx=\"53\" cy=\"96\" r=\"11\"/><circle cx=\"67\" cy=\"96\" r=\"11\"/><circle cx=\"53\" cy=\"288\" r=\"11\"/><circle cx=\"67\" cy=\"288\" r=\"11\"/></g><g transform=\"rotate(-32 60 192)\"><rect x=\"53\" y=\"96\" width=\"14\" height=\"192\" rx=\"6\"/><circle cx=\"53\" cy=\"96\" r=\"11\"/><circle cx=\"67\" cy=\"96\" r=\"11\"/><circle cx=\"53\" cy=\"288\" r=\"11\"/><circle cx=\"67\" cy=\"288\" r=\"11\"/></g></g><rect x=\"-4\" y=\"176\" width=\"128\" height=\"32\" fill=\"#ff7a1a\" stroke=\"#111\" stroke-width=\"3\"/><text x=\"60\" y=\"198\" text-anchor=\"middle\" font-family=\"Archivo Black\" font-size=\"15\" fill=\"#111\">POCKETFLIP</text><g fill=\"#ffd23f\"><circle cx=\"30\" cy=\"40\" r=\"3\"/><circle cx=\"92\" cy=\"58\" r=\"2\"/><circle cx=\"24\" cy=\"336\" r=\"2\"/><circle cx=\"94\" cy=\"330\" r=\"3\"/></g>", "<rect width=\"120\" height=\"384\" fill=\"#111\"/><path d=\"M0 384 L0 230 C12 262 20 214 22 180 C30 220 36 232 42 210 C46 176 40 140 54 104 C58 150 66 176 72 190 C78 156 86 132 82 88 C96 132 102 178 102 212 C108 196 114 176 120 166 L120 384 Z\" fill=\"#ffd23f\" stroke=\"#111\" stroke-width=\"3\"/><path d=\"M0 384 L0 284 C10 300 18 274 22 254 C30 280 38 286 44 266 C48 240 46 220 56 196 C62 230 70 246 74 252 C80 230 88 214 88 190 C98 222 104 250 104 270 C110 262 116 250 120 244 L120 384 Z\" fill=\"#ff7a1a\" stroke=\"#111\" stroke-width=\"3\"/><path d=\"M0 384 L0 330 C14 344 24 328 30 312 C38 330 46 334 54 318 C58 300 60 290 64 276 C70 300 78 312 84 314 C90 300 96 292 98 280 C106 300 112 316 120 312 L120 384 Z\" fill=\"#e8401c\" stroke=\"#111\" stroke-width=\"3\"/><text x=\"60\" y=\"64\" text-anchor=\"middle\" font-family=\"Archivo Black\" font-size=\"30\" fill=\"#ffd23f\">FLIP</text>", "<defs><pattern id=\"chk\" width=\"24\" height=\"24\" patternUnits=\"userSpaceOnUse\"><rect width=\"24\" height=\"24\" fill=\"#fffaf0\"/><rect width=\"12\" height=\"12\" fill=\"#111\"/><rect x=\"12\" y=\"12\" width=\"12\" height=\"12\" fill=\"#111\"/></pattern></defs><rect width=\"120\" height=\"384\" fill=\"url(#chk)\"/><g transform=\"rotate(-24 60 192)\"><rect x=\"-60\" y=\"164\" width=\"240\" height=\"56\" fill=\"#8fe3c0\" stroke=\"#111\" stroke-width=\"3\"/><text x=\"60\" y=\"201\" text-anchor=\"middle\" font-family=\"Archivo Black\" font-size=\"24\" fill=\"#111\">CHECK</text></g>", "<rect width=\"120\" height=\"384\" fill=\"#8fe3c0\"/><g fill=\"none\" stroke=\"#111\" stroke-width=\"2\"><circle cx=\"60\" cy=\"192\" r=\"88\" stroke-dasharray=\"4 8\"/><circle cx=\"60\" cy=\"192\" r=\"108\" stroke-dasharray=\"2 10\"/></g><path d=\"M8 192 C30 140 90 140 112 192 C90 244 30 244 8 192 Z\" fill=\"#fffaf0\" stroke=\"#111\" stroke-width=\"4\"/><g stroke=\"#e8401c\" stroke-width=\"1.6\" fill=\"none\"><path d=\"M16 192 C24 186 28 194 34 188\"/><path d=\"M104 192 C96 198 92 190 86 196\"/><path d=\"M22 204 C28 202 30 208 36 204\"/></g><circle cx=\"60\" cy=\"192\" r=\"30\" fill=\"#ff7a1a\" stroke=\"#111\" stroke-width=\"4\"/><circle cx=\"60\" cy=\"192\" r=\"13\" fill=\"#111\"/><circle cx=\"68\" cy=\"183\" r=\"5\" fill=\"#fffaf0\"/><g stroke=\"#111\" stroke-width=\"4\" stroke-linecap=\"round\"><path d=\"M24 160 L16 146\"/><path d=\"M42 150 L38 134\"/><path d=\"M60 147 L60 130\"/><path d=\"M78 150 L82 134\"/><path d=\"M96 160 L104 146\"/></g>", "<rect width=\"120\" height=\"384\" fill=\"#fffaf0\"/><circle cx=\"84\" cy=\"96\" r=\"30\" fill=\"#ff7a1a\"/><text transform=\"translate(98 330) rotate(-90)\" font-family=\"Archivo Black\" font-size=\"76\" fill=\"#111\" letter-spacing=\"-2\">FLIP</text><g stroke=\"#111\" stroke-width=\"2\"><path d=\"M14 40 H106\"/><path d=\"M14 346 H106\"/></g><text x=\"14\" y=\"34\" font-family=\"Archivo Black\" font-size=\"8\" fill=\"#111\">Nº 07</text><text x=\"106\" y=\"358\" text-anchor=\"end\" font-family=\"Archivo Black\" font-size=\"8\" fill=\"#111\">8.0 × 31.8</text>", "<defs><pattern id=\"ht1\" width=\"10\" height=\"10\" patternUnits=\"userSpaceOnUse\"><circle cx=\"5\" cy=\"5\" r=\"1.4\" fill=\"#ff7a1a\"/></pattern><pattern id=\"ht2\" width=\"10\" height=\"10\" patternUnits=\"userSpaceOnUse\"><circle cx=\"5\" cy=\"5\" r=\"2.8\" fill=\"#ff7a1a\"/></pattern><pattern id=\"ht3\" width=\"10\" height=\"10\" patternUnits=\"userSpaceOnUse\"><circle cx=\"5\" cy=\"5\" r=\"4.4\" fill=\"#ff7a1a\"/></pattern></defs><rect width=\"120\" height=\"384\" fill=\"#ffd23f\"/><rect y=\"100\" width=\"120\" height=\"90\" fill=\"url(#ht1)\"/><rect y=\"190\" width=\"120\" height=\"90\" fill=\"url(#ht2)\"/><rect y=\"280\" width=\"120\" height=\"104\" fill=\"url(#ht3)\"/><g transform=\"rotate(-10 60 120)\"><text x=\"63\" y=\"133\" text-anchor=\"middle\" font-family=\"Archivo Black\" font-size=\"42\" fill=\"#111\">POP!</text><text x=\"60\" y=\"130\" text-anchor=\"middle\" font-family=\"Archivo Black\" font-size=\"42\" fill=\"#fffaf0\" stroke=\"#111\" stroke-width=\"2\">POP!</text></g>", "<rect width=\"120\" height=\"384\" fill=\"#2a1f4d\"/><rect y=\"120\" width=\"120\" height=\"40\" fill=\"#6b2f6e\"/><rect y=\"160\" width=\"120\" height=\"40\" fill=\"#c2406a\"/><rect y=\"200\" width=\"120\" height=\"30\" fill=\"#ff7a1a\"/><circle cx=\"60\" cy=\"214\" r=\"44\" fill=\"#ffd23f\"/><g fill=\"#2a1f4d\"><rect y=\"206\" width=\"120\" height=\"4\"/><rect y=\"218\" width=\"120\" height=\"5\"/><rect y=\"231\" width=\"120\" height=\"6\"/></g><rect y=\"236\" width=\"120\" height=\"148\" fill=\"#111\"/><g stroke=\"#ff7a1a\" stroke-width=\"1.5\"><path d=\"M0 260 H120\"/><path d=\"M0 290 H120\"/><path d=\"M0 330 H120\"/><path d=\"M60 236 L60 384\"/><path d=\"M60 236 L10 384\"/><path d=\"M60 236 L110 384\"/><path d=\"M60 236 L-40 384\"/><path d=\"M60 236 L160 384\"/></g><g fill=\"#111\"><path d=\"M22 236 L26 150 L29 150 L28 236 Z\"/><path d=\"M27 150 C14 142 6 146 0 156 C10 148 20 150 27 152 Z\"/><path d=\"M27 150 C36 136 46 138 54 146 C44 142 36 146 28 153 Z\"/><path d=\"M27 150 C22 132 26 124 34 118 C30 128 30 140 29 151 Z\"/></g><text x=\"60\" y=\"70\" text-anchor=\"middle\" font-family=\"Archivo Black\" font-size=\"20\" fill=\"#ffd23f\">VHS 88</text>", "<rect width=\"120\" height=\"384\" fill=\"#3d4149\"/><rect width=\"120\" height=\"168\" fill=\"#2fcf9c\"/><rect y=\"168\" width=\"120\" height=\"16\" fill=\"#8fe3c0\"/><g fill=\"#f7f4ea\"><rect x=\"16\" y=\"48\" width=\"24\" height=\"8\"/><rect x=\"8\" y=\"56\" width=\"40\" height=\"8\"/><rect x=\"72\" y=\"88\" width=\"32\" height=\"8\"/><rect x=\"64\" y=\"96\" width=\"48\" height=\"8\"/></g><g fill=\"#ffd23f\"><rect x=\"80\" y=\"24\" width=\"16\" height=\"16\"/><rect x=\"76\" y=\"28\" width=\"24\" height=\"8\"/></g><g fill=\"#111\"><rect x=\"0\" y=\"136\" width=\"24\" height=\"88\"/><rect x=\"24\" y=\"112\" width=\"16\" height=\"112\"/><rect x=\"40\" y=\"152\" width=\"24\" height=\"72\"/><rect x=\"64\" y=\"128\" width=\"24\" height=\"96\"/><rect x=\"88\" y=\"144\" width=\"32\" height=\"80\"/></g><g fill=\"#ffd23f\"><rect x=\"4\" y=\"144\" width=\"4\" height=\"4\"/><rect x=\"12\" y=\"160\" width=\"4\" height=\"4\"/><rect x=\"28\" y=\"120\" width=\"4\" height=\"4\"/><rect x=\"28\" y=\"136\" width=\"4\" height=\"4\"/><rect x=\"72\" y=\"136\" width=\"4\" height=\"4\"/><rect x=\"80\" y=\"152\" width=\"4\" height=\"4\"/><rect x=\"96\" y=\"152\" width=\"4\" height=\"4\"/><rect x=\"108\" y=\"168\" width=\"4\" height=\"4\"/></g><rect y=\"224\" width=\"120\" height=\"8\" fill=\"#878c93\"/><g fill=\"#a5a9ae\"><rect x=\"0\" y=\"264\" width=\"120\" height=\"8\"/><rect x=\"0\" y=\"304\" width=\"120\" height=\"8\"/></g><g fill=\"#ff6a1a\"><rect x=\"0\" y=\"240\" width=\"8\" height=\"144\"/><rect x=\"8\" y=\"272\" width=\"8\" height=\"112\"/><rect x=\"16\" y=\"296\" width=\"8\" height=\"88\"/><rect x=\"24\" y=\"312\" width=\"8\" height=\"72\"/><rect x=\"32\" y=\"328\" width=\"16\" height=\"56\"/><rect x=\"48\" y=\"336\" width=\"72\" height=\"48\"/></g><rect x=\"0\" y=\"232\" width=\"12\" height=\"8\" fill=\"#f7f4ea\"/>"];
const WHEEL_ART = [["#fffaf0", "<circle cx=\"60\" cy=\"60\" r=\"60\" fill=\"#fffaf0\"/><circle cx=\"60\" cy=\"60\" r=\"46\" fill=\"none\" stroke=\"#e4ddcc\" stroke-width=\"2\"/><g fill=\"#ff7a1a\" stroke=\"#111\" stroke-width=\"2\"><path d=\"M60 14 C66 26 70 30 64 38 L56 38 C50 30 54 26 60 14 Z\"/><path d=\"M60 106 C54 94 50 90 56 82 L64 82 C70 90 66 94 60 106 Z\"/><path d=\"M14 60 C26 54 30 50 38 56 L38 64 C30 70 26 66 14 60 Z\"/><path d=\"M106 60 C94 66 90 70 82 64 L82 56 C90 50 94 54 106 60 Z\"/></g><circle cx=\"60\" cy=\"60\" r=\"20\" fill=\"#ffd23f\" stroke=\"#111\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"60\" r=\"8\" fill=\"#111\"/>"], ["#fffaf0", "<circle cx=\"60\" cy=\"60\" r=\"60\" fill=\"#fffaf0\"/><path d=\"M14 60 C30 30 90 30 106 60 C90 90 30 90 14 60 Z\" fill=\"#fff\" stroke=\"#111\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"60\" r=\"22\" fill=\"#ff7a1a\" stroke=\"#111\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"60\" r=\"9\" fill=\"#111\"/><circle cx=\"67\" cy=\"52\" r=\"4\" fill=\"#fffaf0\"/><g stroke=\"#e8401c\" stroke-width=\"1.4\" fill=\"none\"><path d=\"M20 60 C26 56 28 62 32 58\"/><path d=\"M100 60 C94 64 92 58 88 62\"/></g>"], ["#ff7a1a", "<defs><path id=\"arc3\" d=\"M60 60 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0\"/></defs><circle cx=\"60\" cy=\"60\" r=\"60\" fill=\"#ff7a1a\"/><text font-family=\"Archivo Black\" font-size=\"11\" fill=\"#111\" letter-spacing=\"1\"><textPath href=\"#arc3\">POCKETFLIP · 54 MM · 101A · POCKETFLIP ·</textPath></text><circle cx=\"60\" cy=\"60\" r=\"24\" fill=\"#fffaf0\" stroke=\"#111\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"60\" r=\"8\" fill=\"#111\"/>"], ["#8fe3c0", "<circle cx=\"60\" cy=\"60\" r=\"60\" fill=\"#8fe3c0\"/><circle cx=\"60\" cy=\"60\" r=\"56\" fill=\"#fffaf0\" opacity=\".35\"/><g fill=\"#ffd23f\" stroke=\"#111\" stroke-width=\"2\"><circle cx=\"60\" cy=\"60\" r=\"32\"/></g><g stroke=\"#111\" stroke-width=\"2\"><path d=\"M60 28 V44\"/><path d=\"M60 76 V92\"/><path d=\"M28 60 H44\"/><path d=\"M76 60 H92\"/></g><circle cx=\"60\" cy=\"60\" r=\"14\" fill=\"#fffaf0\" stroke=\"#111\" stroke-width=\"2\"/><circle cx=\"60\" cy=\"60\" r=\"7\" fill=\"#111\"/><path d=\"M26 34 C34 24 46 18 58 18\" fill=\"none\" stroke=\"#fffaf0\" stroke-width=\"4\" stroke-linecap=\"round\"/>"], ["#fffaf0", "<circle cx=\"60\" cy=\"60\" r=\"60\" fill=\"#fffaf0\"/><circle cx=\"60\" cy=\"60\" r=\"38\" fill=\"none\" stroke=\"#111\" stroke-width=\"16\" stroke-dasharray=\"9.95 9.95\"/><circle cx=\"60\" cy=\"60\" r=\"30\" fill=\"none\" stroke=\"#111\" stroke-width=\"2\"/><circle cx=\"60\" cy=\"60\" r=\"46\" fill=\"none\" stroke=\"#111\" stroke-width=\"2\"/><circle cx=\"60\" cy=\"60\" r=\"18\" fill=\"#8fe3c0\" stroke=\"#111\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"60\" r=\"8\" fill=\"#111\"/>"], ["#ffd23f", "<circle cx=\"60\" cy=\"60\" r=\"60\" fill=\"#ffd23f\"/><path d=\"M60 60 m0 -6 a6 6 0 0 1 6 6 a12 12 0 0 1 -12 12 a18 18 0 0 1 -18 -18 a24 24 0 0 1 24 -24 a30 30 0 0 1 30 30 a36 36 0 0 1 -36 36 a42 42 0 0 1 -42 -42 a48 48 0 0 1 48 -48\" fill=\"none\" stroke=\"#111\" stroke-width=\"6\" stroke-linecap=\"round\"/><circle cx=\"60\" cy=\"60\" r=\"7\" fill=\"#111\"/>"], ["#1d1f24", "<circle cx=\"60\" cy=\"60\" r=\"60\" fill=\"#1d1f24\"/><g fill=\"#ffd23f\"><rect x=\"44\" y=\"28\" width=\"32\" height=\"8\"/><rect x=\"36\" y=\"36\" width=\"48\" height=\"8\"/><rect x=\"28\" y=\"44\" width=\"64\" height=\"32\"/><rect x=\"36\" y=\"76\" width=\"48\" height=\"8\"/><rect x=\"44\" y=\"84\" width=\"32\" height=\"8\"/></g><g fill=\"#111\"><rect x=\"44\" y=\"44\" width=\"8\" height=\"8\"/><rect x=\"68\" y=\"44\" width=\"8\" height=\"8\"/><rect x=\"40\" y=\"64\" width=\"8\" height=\"4\"/><rect x=\"72\" y=\"64\" width=\"8\" height=\"4\"/><rect x=\"48\" y=\"68\" width=\"24\" height=\"4\"/></g><rect x=\"56\" y=\"56\" width=\"8\" height=\"8\" fill=\"#3d4149\"/>"], ["#111", "<circle cx=\"60\" cy=\"60\" r=\"60\" fill=\"#111\"/><g fill=\"#fffaf0\" stroke=\"#111\" stroke-width=\"2\"><g transform=\"rotate(45 60 60)\"><rect x=\"55\" y=\"20\" width=\"10\" height=\"80\" rx=\"4\"/><circle cx=\"55\" cy=\"20\" r=\"7\"/><circle cx=\"65\" cy=\"20\" r=\"7\"/><circle cx=\"55\" cy=\"100\" r=\"7\"/><circle cx=\"65\" cy=\"100\" r=\"7\"/></g><g transform=\"rotate(-45 60 60)\"><rect x=\"55\" y=\"20\" width=\"10\" height=\"80\" rx=\"4\"/><circle cx=\"55\" cy=\"20\" r=\"7\"/><circle cx=\"65\" cy=\"20\" r=\"7\"/><circle cx=\"55\" cy=\"100\" r=\"7\"/><circle cx=\"65\" cy=\"100\" r=\"7\"/></g></g><circle cx=\"60\" cy=\"60\" r=\"16\" fill=\"#ff7a1a\" stroke=\"#111\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"60\" r=\"7\" fill=\"#111\"/>"]];
export const DECKS = [
  ['huesos', 'Huesos 86', 'Huesos cruzados sobre negro, como los gráficos de los 80.'],
  ['llama', 'Llama 93', 'Llamas de revista de los 90 que suben desde la cola.'],
  ['damero', 'Damero', 'El cuadriculado de zapatilla clásica, roto por una banda.'],
  ['ojo', 'Ojo pop', 'Un ojo gigante como los de las pegatinas de los 80.'],
  ['suizo', 'Suizo', 'Tipografía enorme y un solo color, minimal de los 2000.'],
  ['puntos', 'Puntos pop', 'Trama de cómic que se va engordando hacia la cola.'],
  ['vhs', 'Atardecer VHS', 'Sol en franjas y rejilla de neón, el verano de los 80.'],
  ['pixel', 'Pixel 16', 'Ciudad y rampa en pixel art, con la paleta del spot.']
].map(([id, name, info], i) => ({id, name, info, svg:DECK_ART[i]}));
export const WHEELS = [
  ['llama', 'Llama', '52 mm · 99A · clásica'], ['ojo', 'Ojo', '53 mm · 99A · clásica'],
  ['conica', 'Cónica', '54 mm · 101A · cónica'], ['menta', 'Menta cruiser', '58 mm · 78A · cruiser'],
  ['damero', 'Damero', '52 mm · 99A · clásica'], ['espiral', 'Espiral', '53 mm · 101A · radial'],
  ['sonrisa', 'Sonrisa 16', '51 mm · 99A · clásica'], ['huesos', 'Huesos', '54 mm · 101A · cónica']
].map(([id, name, info], i) => ({id, name, info, tread:WHEEL_ART[i][0], svg:WHEEL_ART[i][1]}));

// grips: drawn straight onto a 256 x 1024 canvas that covers the whole deck top
function grit(x, w, h, light, dark, n = 26000){
  for (let i = 0; i < n; i++){ x.fillStyle = Math.random() < .5 ? light : dark; x.fillRect(Math.random()*w, Math.random()*h, 1.5, 1.5); }
}
const solid = (base, light, dark) => (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); grit(x, w, h, light, dark); };
export const GRIPS = [
  {id:'negra', name:'Negra', info:'La de siempre.', draw:solid('#1a1a1c', '#2e2e33', '#0c0c0e')},
  {id:'carbon', name:'Carbón', info:'Gris de asfalto, se funde con el spot.', draw:solid('#4a4d55', '#62666e', '#33353b')},
  {id:'naranja', name:'Naranja', info:'El naranja de PocketFlip, se ve desde lejos.', draw:solid('#ff7a1a', '#ff9a50', '#c85a08')},
  {id:'menta', name:'Menta', info:'Fresca; va con la rueda Menta cruiser.', draw:solid('#8fe3c0', '#b8f0d8', '#5fb894')},
  {id:'amarilla', name:'Amarilla', info:'Como la pintura del ledge del spot.', draw:solid('#ffd23f', '#ffe27a', '#d4a91a')},
  {id:'clear', name:'Transparente', info:'Agarra igual y deja ver la madera.', draw:(x, w, h) => {
    x.fillStyle = '#d8ad74'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#b98a52'; x.lineWidth = 3;
    for (let k = 0; k < 9; k++){ const x0 = 14 + k*29; x.beginPath(); x.moveTo(x0, 0); x.bezierCurveTo(x0 + 14, h*.3, x0 - 12, h*.6, x0 + 6, h); x.stroke(); }
    grit(x, w, h, '#e6c494', '#a97c48', 14000);
  }},
  {id:'cortes', name:'Cortes', info:'Franjas cortadas a cuchilla sobre la negra.', draw:(x, w, h) => {
    x.fillStyle = '#1a1a1c'; x.fillRect(0, 0, w, h);
    x.save(); x.rotate(-35*Math.PI/180); x.fillStyle = '#d8ad74';
    for (let k = -60; k < 60; k++) x.fillRect(-w*2, k*60, w*6, 18);
    x.restore(); grit(x, w, h, '#2e2e33', '#0c0c0e', 16000);
  }},
  {id:'camo', name:'Camo 16', info:'Camuflaje en bloques de pixel.', draw:(x, w, h) => {
    const px = makePx('grip', TPL.grip[0][1]); drawPixels(x, 'grip', px, w, h); grit(x, w, h, '#ffffff22', '#00000033', 14000);
  }}
];

// ---------- SVG -> canvas, with the display font embedded so text renders inside the image ----------
let FONT = '';
export const fontReady = fetch('fonts/block.woff2').then(r => r.arrayBuffer()).then(b => {
  let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
  FONT = `<style>@font-face{font-family:'Archivo Black';src:url(data:font/woff2;base64,${btoa(s)}) format('woff2')}</style>`;
}).catch(() => {});
export function svgURL(vb, inner){
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${FONT}${inner}</svg>`);
}
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export const deckThumb = d => svgURL('0 0 120 384', `<defs><clipPath id="k"><rect x="2" y="2" width="116" height="380" rx="58"/></clipPath></defs><g clip-path="url(#k)">${d.svg}</g><rect x="2" y="2" width="116" height="380" rx="58" fill="none" stroke="#111" stroke-width="4"/>`);
export const wheelThumb = d => svgURL('0 0 120 120', `<circle cx="60" cy="60" r="58" fill="${d.tread}"/>${d.svg}<circle cx="60" cy="60" r="57" fill="none" stroke="#111" stroke-width="4"/>`);

export function drawPixels(x, t, px, w, h){
  const {w:pw, h:ph} = SZ[t], sx = w/pw, sy = h/ph;
  x.fillStyle = BASE[t]; x.fillRect(0, 0, w, h);
  for (let r = 0; r < ph; r++) for (let c = 0; c < pw; c++){
    const v = px[r*pw + c]; if (v < 0) continue;
    x.fillStyle = PAL[v]; x.fillRect(Math.floor(c*sx), Math.floor(r*sy), Math.ceil(sx) + 1, Math.ceil(sy) + 1);
  }
}
// the tread takes the colour that fills most of the outer ring of a painted wheel
export function treadOf(px){
  const n = {};
  for (let r = 0; r < 24; r++) for (let c = 0; c < 24; c++){
    const d = Math.hypot(c + .5 - 12, r + .5 - 12); if (d < 10 || d > 12) continue;
    const v = px[r*24 + c]; const k = v < 0 ? BASE.wheel : PAL[v]; n[k] = (n[k] || 0) + 1;
  }
  return Object.entries(n).sort((a, b) => b[1] - a[1])[0][0];
}
// deck bottom: the 120 x 384 art scaled to the deck's full length (the sides fall off the rounded outline)
export async function deckCanvas(c, look, custom){
  const x = c.getContext('2d'), w = c.width, h = c.height;
  if (look === 'custom' && custom){ x.imageSmoothingEnabled = false; drawPixels(x, 'deck', custom, w, h); return; }
  const d = DECKS.find(d => d.id === look) || DECKS[0];
  await fontReady;
  const img = await loadImg(svgURL('0 0 120 384', d.svg));
  const dw = h*120/384; x.clearRect(0, 0, w, h); x.drawImage(img, (w - dw)/2, 0, dw, h);
}
export async function wheelCanvas(c, look, custom){
  const x = c.getContext('2d'), w = c.width, h = c.height;
  if (look === 'custom' && custom){ drawPixels(x, 'wheel', custom, w, h); return treadOf(custom); }
  const d = WHEELS.find(d => d.id === look) || WHEELS[0];
  await fontReady;
  const img = await loadImg(svgURL('0 0 120 120', d.svg));
  x.fillStyle = d.tread; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
  return d.tread;
}
export function gripCanvas(c, look, custom){
  const x = c.getContext('2d'), w = c.width, h = c.height;
  if (look === 'custom' && custom){ drawPixels(x, 'grip', custom, w, h); grit(x, w, h, '#ffffff1f', '#0000002e', 16000); return; }
  (GRIPS.find(g => g.id === look) || GRIPS[0]).draw(x, w, h);
}
