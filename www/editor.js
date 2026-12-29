// 16-bit pixel editor for the deck bottom, the wheels and the grip
import { PAL, SZ, BASE, inside, makePx, TPL } from './look.js';

const $ = id => document.getElementById(id);
const NAME = {deck:'ABAJO', wheel:'RUEDAS', grip:'LIJA'};
let st = null;

function layout(){
  const {w, h} = SZ[st.t], ov = $('editor'), wide = st.t === 'wheel';
  ov.classList.toggle('stack', wide);
  const box = $('edStage').getBoundingClientRect();
  const s = Math.max(2, Math.floor(Math.min(box.width/w, box.height/h)));
  st.s = s; const c = $('edCanvas'); c.width = w*s; c.height = h*s;
  draw();
}
function draw(){
  const {w, h} = SZ[st.t], s = st.s, g = $('edCanvas').getContext('2d');
  g.clearRect(0, 0, w*s, h*s);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++){
    if (!inside(st.t, c, r)) continue;
    const v = st.px[r*w + c]; g.fillStyle = v < 0 ? BASE[st.t] : PAL[v]; g.fillRect(c*s, r*s, s, s);
  }
  if (s >= 5){ g.fillStyle = 'rgba(17,17,17,.12)'; for (let c = 1; c < w; c++) g.fillRect(c*s, 0, 1, h*s); for (let r = 1; r < h; r++) g.fillRect(0, r*s, w*s, 1); }
  if (st.cur){ g.strokeStyle = '#ff7a1a'; g.lineWidth = 3; g.strokeRect(st.cur.x*s + 1.5, st.cur.y*s + 1.5, s - 3, s - 3); }
}
function ui(){
  for (const b of document.querySelectorAll('#editor [data-tool]')) b.setAttribute('aria-pressed', b.dataset.tool === st.tool);
  $('edMirror').setAttribute('aria-checked', st.mirror);
  $('edSize').textContent = st.big ? '3 px' : '1 px';
  $('edUndo').disabled = !st.hist.length;
  for (const b of $('edPal').children) b.setAttribute('aria-pressed', +b.dataset.i === st.color);
}
function snap(){ st.hist.push(st.px.slice()); if (st.hist.length > 40) st.hist.shift(); ui(); }
function put(c, r, v){ const {w} = SZ[st.t]; if (c >= 0 && c < w && inside(st.t, c, r)) st.px[r*w + c] = v; }
function apply(c, r){
  const {w, h} = SZ[st.t];
  if (c < 0 || r < 0 || c >= w || r >= h || !inside(st.t, c, r)) return;
  if (st.tool === 'pick'){ const v = st.px[r*w + c]; if (v >= 0) st.color = v; st.tool = 'pen'; ui(); return; }
  if (st.tool === 'fill'){
    const from = st.px[r*w + c], v = st.color; if (from === v) return;
    const stack = [[c, r]];
    while (stack.length){
      const [x, y] = stack.pop();
      if (x < 0 || y < 0 || x >= w || y >= h || !inside(st.t, x, y) || st.px[y*w + x] !== from) continue;
      st.px[y*w + x] = v; stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
  } else {
    const v = st.tool === 'erase' ? -1 : st.color, k = st.big ? 1 : 0;
    for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++){
      put(c + dx, r + dy, v); if (st.mirror) put(w - 1 - c - dx, r + dy, v);
    }
  }
  draw();
}
function cell(e){ const b = $('edCanvas').getBoundingClientRect(), {w, h} = SZ[st.t]; return [Math.floor((e.clientX - b.left)/b.width*w), Math.floor((e.clientY - b.top)/b.height*h)]; }

export function openEditor(t, px, onSave){
  st = {t, px:(px && px.length === SZ[t].w*SZ[t].h ? px : makePx(t, TPL[t][0][1])).slice(), tool:'pen', color:18, mirror:true, big:false, hist:[], cur:null, s:4, onSave};
  $('edTitle').textContent = 'PINTA · ' + NAME[t];
  $('edTpl').innerHTML = TPL[t].map(([n], i) => `<button class="chip" data-tpl="${i}">${n}</button>`).join('');
  $('editor').hidden = false;
  requestAnimationFrame(() => { layout(); ui(); $('edCanvas').focus({preventScroll:true}); });
}
function close(){ $('editor').hidden = true; st = null; }

// one-time wiring
$('edPal').innerHTML = PAL.map((c, i) => `<button class="swc" data-i="${i}" style="background:${c}" aria-label="Color ${c}"></button>`).join('');
$('edPal').onclick = e => { const i = e.target.dataset && e.target.dataset.i; if (i != null && st){ st.color = +i; if (st.tool === 'erase' || st.tool === 'pick') st.tool = 'pen'; ui(); } };
for (const b of document.querySelectorAll('#editor [data-tool]')) b.onclick = () => { st.tool = b.dataset.tool; ui(); };
$('edMirror').onclick = () => { st.mirror = !st.mirror; ui(); };
$('edSize').onclick = () => { st.big = !st.big; ui(); };
$('edUndo').onclick = () => { if (!st.hist.length) return; st.px = st.hist.pop(); draw(); ui(); };
$('edClear').onclick = () => { snap(); st.px = makePx(st.t, () => -1); draw(); };
$('edTpl').onclick = e => { const i = e.target.dataset && e.target.dataset.tpl; if (i == null) return; snap(); st.px = makePx(st.t, TPL[st.t][+i][1]); draw(); };
$('edClose').onclick = close;
$('edSave').onclick = () => { const s = st; close(); s.onSave(s.px); };
const cv = $('edCanvas');
let drawing = false;
cv.addEventListener('pointerdown', e => { if (!st) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch(_) {} snap(); drawing = true; apply(...cell(e)); });
cv.addEventListener('pointermove', e => { if (drawing && st && (st.tool === 'pen' || st.tool === 'erase')) apply(...cell(e)); });
const up = () => { drawing = false; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('keydown', e => {
  if (!st) return;
  const d = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1]}[e.key];
  if (e.key === 'Escape'){ close(); return; }
  if (!d && e.key !== ' ' && e.key !== 'Enter') return;
  e.preventDefault(); const {w, h} = SZ[st.t];
  if (!st.cur) st.cur = {x:w >> 1, y:h >> 1};
  if (d){ st.cur = {x:Math.max(0, Math.min(w - 1, st.cur.x + d[0])), y:Math.max(0, Math.min(h - 1, st.cur.y + d[1]))}; draw(); }
  else { snap(); apply(st.cur.x, st.cur.y); }
});
cv.addEventListener('blur', () => { if (st){ st.cur = null; draw(); } });
addEventListener('resize', () => { if (st) layout(); });
