// 16-bit sprites drawn pixel by pixel: icons, gesture arrows, flames and tiny animated boards.
// Every sprite gets an automatic 1 px ink outline, like hand-made pixel art.
export const INK = '#111111';
const C = {k:INK, o:'#ff7a1a', O:'#c45200', y:'#ffd23f', Y:'#fff2a0', w:'#fffaf0', m:'#8fe3c0', M:'#4fb894', g:'#a5a9ae', G:'#6b7078', d:'#2c2f36', b:'#d8ad74', B:'#a97c48', r:'#e8321a'};

// fn(x, y) -> colour key or hex, or null for empty. Returns a canvas at 1 px per pixel.
export function sprite(w, h, fn, outline = true){
  const grid = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) grid.push(fn(x, y) || null);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
    let v = grid[y*w + x];
    if (!v && outline){
      const n = (dx, dy) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < w && Y < h && grid[Y*w + X] && grid[Y*w + X] !== 'k'; };
      if (n(1, 0) || n(-1, 0) || n(0, 1) || n(0, -1)) v = 'k';
    }
    if (v){ g.fillStyle = C[v] || v; g.fillRect(x, y, 1, 1); }
  }
  return c;
}
export const url = c => c.toDataURL();

// ---------- icons ----------
export const icons = {
  board: () => sprite(28, 28, (x, y) => {
    // the workshop: a deck upright, seen from below (graphic, trucks, wheels), and a spray can to paint it
    if (x >= 21 && x <= 26 && y >= 13 && y <= 26){
      if (y === 13) return x >= 23 && x <= 24 ? 'k' : null;                      // nozzle
      if (y <= 15) return x >= 22 && x <= 25 ? (x === 22 ? 'w' : 'g') : null;  // cap
      if (y === 16 || y === 26) return 'G';
      return x === 21 ? 'Y' : x === 26 ? 'O' : (y >= 19 && y <= 22 ? 'w' : 'o');
    }
    for (const ty of [6, 21]){
      if ((x >= 1 && x <= 3 || x >= 18 && x <= 20) && y >= ty - 2 && y <= ty + 2) return x === 2 || x === 19 ? 'g' : 'w';  // wheels
      if (x >= 4 && x <= 17 && y >= ty - 1 && y <= ty) return y === ty - 1 ? 'g' : 'G';                                   // trucks
    }
    const row = y < 1 || y > 26 ? null : y === 1 || y === 26 ? [8, 13] : y === 2 || y === 25 ? [7, 14] : [6, 15];
    if (!row || x < row[0] || x > row[1]) return null;
    if (y >= 12 && y <= 15) return y === 12 || y === 15 ? 'O' : 'y';            // stripe
    if (x === row[0]) return 'Y';
    if (x === row[1]) return 'O';
    return (x + y) % 7 === 0 && y > 2 && y < 25 ? 'r' : 'o';
  }),
  trophy: () => sprite(20, 20, (x, y) => {
    const cx = 9.5;
    if (y >= 2 && y <= 9){ const hw = 6 - Math.max(0, y - 6)*1.2; if (Math.abs(x - cx) <= hw) return x < cx - hw + 2 ? 'Y' : (x === 13 && y < 8 ? 'Y' : 'y'); }
    if (y >= 3 && y <= 6 && (x === 2 || x === 17)) return 'y';
    if ((y === 3 || y === 7) && (x === 3 || x === 16)) return 'y';
    if (y >= 10 && y <= 12 && Math.abs(x - cx) <= 1) return 'O';
    if (y >= 13 && y <= 14 && Math.abs(x - cx) <= 4) return 'y';
    if (y >= 15 && y <= 16 && Math.abs(x - cx) <= 5) return 'd';
    return null;
  }),
  gear: () => sprite(20, 20, (x, y) => {
    const dx = x - 9.5, dy = y - 9.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const tooth = ((a/(Math.PI/4)) % 1 + 1) % 1 < .5;
    if (r < 2.6) return null;
    if (r <= 5.8) return r < 3.7 ? 'M' : (dx + dy < -3 ? 'Y' : 'm');
    if (r <= 8.4 && tooth) return dx + dy < -3 ? 'Y' : 'm';
    return null;
  }),
  warn: () => sprite(16, 15, (x, y) => {
    const hw = (y + 1)*.55; if (y < 1 || y > 13 || Math.abs(x - 7.5) > hw) return null;
    if (Math.abs(x - 7.5) < 1 && ((y >= 4 && y <= 8) || (y >= 10 && y <= 11))) return 'k';
    return 'y';
  }),
  phone: () => sprite(12, 18, (x, y) => {
    if (x < 1 || x > 10 || y < 1 || y > 16) return null;
    if (x >= 2 && x <= 9 && y >= 3 && y <= 13) return (x + y) % 5 === 0 ? 'M' : 'm';
    if (y === 15 && x >= 5 && x <= 6) return 'g';
    return 'd';
  }),
  medal: (done) => sprite(18, 18, (x, y) => {
    const dx = x - 8.5, dy = y - 8.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + Math.PI/2;
    const star = 4.4 + 3.6*Math.pow(Math.abs(Math.cos(a*2.5)), 3);
    if (r > star) return null;
    if (!done) return r < 2.8 && (Math.abs(dx) < .8 || r < 1) ? 'G' : 'g';
    return dx + dy < -3 ? 'Y' : r < 2.4 ? 'o' : 'y';
  })
};

// gesture arrow, pointing toward angle deg (0 = right, 90 = up); long = double head
export function arrow(deg, long){
  const a = deg*Math.PI/180, ca = Math.cos(a), sa = Math.sin(a);
  return sprite(18, 18, (x, y) => {
    // rotate the sample back into an arrow that points up
    const X = x + .5 - 9, Y = y + .5 - 9;
    const u = X*sa + Y*ca, v = -X*ca + Y*sa; // v: up axis (negative = tip), u: across
    const head = (v0) => v >= v0 && v <= v0 + 5.2 && Math.abs(u) <= (v - v0)*1.05 + .5;
    if (head(-8) || (long && head(-3.4))) return Math.abs(u) < .9 && v < (long ? 1 : -4) ? 'y' : 'o';
    if (v > (long ? 1 : -3.6) && v <= 7.5 && Math.abs(u) <= 1.6) return 'o';
    return null;
  });
}

// flame by tier: layers from outer to core in the tier's colours
export function flame(pal){
  return sprite(12, 16, (x, y) => {
    const X = x + .5 - 6, Y = y + .5;
    const w = Y < 4 ? 0 : Math.min(5.2, (Y - 3)*.9) * (1 - Math.max(0, Y - 12.5)/3.5);
    const lick = Math.sin(Y*1.3)*.7;
    const d = Math.abs(X - lick*.5);
    if (Y < 2 || d > w) return (y === 2 && x === 5) ? pal[2] : null;
    const k = d/w;
    return k > .72 ? pal[1] : k > .45 ? pal[2] : Y > 9 && k < .25 ? pal[4] : pal[3];
  });
}

// ---------- tiny animated board doing a trick (seen from above, 32 x 32) ----------
const GRIP = [29, 31, 36], GRIP2 = [52, 56, 64], BOT = [255, 122, 26], BAND = [255, 210, 63], WOOD = [216, 173, 116], WHEEL = [255, 250, 240], SH = [17, 17, 17];
export function trickFrame(img, f, s, p, ms){
  const N = 32, d = img.data; d.fill(0);
  const T = 1700, t = ms % T, u = Math.min(1, Math.max(0, (t - 250)/750));
  const e = u < .5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2)/2;
  const roll = f*Math.PI*2*e, spin = s*Math.PI*e, pitch = p*Math.PI*2*e;
  const lift = Math.sin(Math.PI*u), scale = 1 + .22*lift;
  const cr = Math.cos(roll), cp = Math.cos(pitch), cs = Math.cos(spin), ss = Math.sin(spin);
  const W = 4.2, L = 12.5, R = 4.2;
  const mask = new Int8Array(N*N);
  const put = (i, c, a = 255) => { d[i*4] = c[0]; d[i*4 + 1] = c[1]; d[i*4 + 2] = c[2]; d[i*4 + 3] = a; };
  // shadow on the floor: stays put and shrinks as the board rises
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++){
    const x = (px + .5 - 16), y = (py + .5 - 17.5);
    const xr = x*cs + y*ss, yr = -x*ss + y*cs;
    if (Math.abs(xr) < W*.9*(1 - lift*.25) && Math.abs(yr) < L*(1 - lift*.25)*Math.max(.35, Math.abs(cp))) put(py*N + px, SH, 60);
  }
  const ew = Math.max(.55, W*Math.abs(cr)), el = Math.max(.55, L*Math.abs(cp));
  const top = cr*cp > 0, edge = Math.abs(cr) < .16 || Math.abs(cp) < .1;
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++){
    const x = (px + .5 - 16)/scale, y = (py + .5 - 16 + lift*3)/scale;
    const xr = x*cs + y*ss, yr = -x*ss + y*cs;
    const xn = xr/ew*W, yn = yr/el*L; // back into the flat board's coordinates
    const body = Math.abs(xn) <= W && (Math.abs(yn) <= L - R || Math.hypot(Math.abs(yn) - (L - R), xn) <= R);
    if (!body) continue;
    const i = py*N + px; mask[i] = 1;
    if (edge){ put(i, WOOD); continue; }
    if (top) put(i, (px*7 + py*3) % 5 === 0 ? GRIP2 : GRIP);
    else {
      const wheel = Math.abs(Math.abs(yn) - 8) < 1.3 && Math.abs(xn) > 2.2;
      put(i, wheel ? WHEEL : Math.abs(yn) < 2 ? BAND : BOT);
    }
  }
  // outline
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++){
    const i = py*N + px; if (mask[i]) continue;
    if ((px > 0 && mask[i - 1]) || (px < N - 1 && mask[i + 1]) || (py > 0 && mask[i - N]) || (py < N - 1 && mask[i + N])) put(i, SH);
  }
}
