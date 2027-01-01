// Street life of Anuradhapura: power lines, stalls, bus halts, Buddhist flags, and the animals
// (Stalls, halts, flags and animals are put in by the game. They are not from the map.)
const stallT = {}; const board = (si, bg, fg = '#fff', w = 256, h = 72) => stallT[si + bg] || (stallT[si + bg] = MT({ map: tex(cvs(w, h, (g, W, H_) => { g.fillStyle = bg; g.fillRect(0, 0, W, H_); g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 40; i++) g.fillRect(rnd(W), rnd(H_), rnd(2, 14), 2); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let z = H_ * .66; do g.font = `800 ${z}px "Gemunu Libre","Noto Sans Sinhala",sans-serif`; while (g.measureText(si).width > W - 18 && (z -= 2) > 10); g.fillText(si, W / 2, H_ * .53); })), side: T.DoubleSide, roughness: .7 }));
const posts = (w, d, h, c = '#6b4a2c') => [[-w, -d], [w, -d], [-w, d], [w, d]].map(p => [CYL, c, p[0], h / 2, p[1], .035, h, .035]);
const pile = (col, n, r, x, y, z, w, d, s = 1) => { const R = seeded(n * 31 + Math.round(x * 50)), o = []; for (let i = 0; i < n; i++) o.push([SPL, col[i % col.length], x + (R() - .5) * w, y + R() * r * .9, z + (R() - .5) * d, r, r * s, r]); return o; };
let PROP = null; const PW = {};
function propGeo() {
  const nutB = (x, y, z) => [0, 1, 2, 3, 4, 5, 6].map(i => [SPL, i % 2 ? '#e8902a' : '#d97a1c', x + Math.cos(i * .9) * .13, y - (i % 3) * .1, z + Math.sin(i * .9) * .13, .105, .125, .105]);
  PROP = {
    thambili: mg([...posts(.95, .5, 2.2), [BOX, '#8d7a52', 0, 2.25, 0, 2.3, .06, 1.5, .1], ...[...Array(9)].map((_, i) => [BOX, i % 2 ? '#a08a5c' : '#7c6a44', -1.05 + i * .26, 2.3, 0, .2, .05, 1.6, .1]), [BOX, '#7a5733', 0, .78, .1, 1.9, .06, .8], [BOX, '#6a4a2a', 0, .4, .48, 1.8, .7, .03], ...nutB(-.7, 1.95, .5), ...nutB(-.25, 1.9, .55), ...nutB(.25, 1.95, .5), ...nutB(.7, 1.9, .5), ...pile(['#e8902a', '#d97a1c', '#c9701a'], 22, .115, 0, .9, .1, 1.5, .5, 1.15), ...pile(['#e8902a', '#b9651a'], 18, .115, 1.5, .1, .2, .8, .8, 1.15)]),
    fruit: mg([...posts(1.25, .6, 2.15, '#8a8d8f'), [BOX, '#2f6f9c', 0, 2.2, 0, 2.9, .04, 1.9, .14], [BOX, '#e9e4d6', 0, 2.06, .95, 2.9, .2, .03], ...[0, 1, 2].map(i => [BOX, '#8a6238', 0, .5 + i * .24, .45 - i * .32, 2.5, .05, .4, .22]), ...pile(['#e8b83a', '#d9a02a', '#c9c04a'], 26, .07, -.8, .58, .45, .7, .3), ...pile(['#c8332a', '#a82a22'], 26, .06, 0, .58, .45, .7, .3), ...pile(['#e88a2e', '#f0a03a'], 26, .06, .8, .58, .45, .7, .3), ...pile(['#6f9a3a', '#8ab04a'], 14, .11, -.8, .84, .13, .7, .2, 1.3), ...pile(['#4f7f34', '#3f6f2c'], 8, .15, .1, .86, .13, .8, .2), ...pile(['#9a5a8a', '#6a3a6a'], 26, .045, .85, .84, .13, .6, .25), ...[...Array(5)].flatMap((_, i) => [0, 1, 2, 3].map(k => [SPH, k % 2 ? '#e9c62c' : '#c9b02a', -1 + i * .5 + k * .04, 1.85 - k * .1, .75, .035, .1, .035, .4]))]),
    lottery: mg([[BOX, '#c9a02a', 0, .55, 0, 1.1, 1.1, .7], [BOX, '#a31b22', 0, 1.12, 0, 1.2, .05, .8], ...posts(.52, .32, 2.1, '#a31b22'), [BOX, '#a31b22', 0, 2.1, 0, 1.5, .06, 1.2, .08], ...[...Array(18)].map((_, i) => [BOX, ['#e84a5a', '#3a8ad0', '#f0c030', '#4aa85a', '#d070c0'][i % 5], -.45 + (i % 6) * .18, 1.5 + (i / 6 | 0) * .17, .33, .15, .12, .01])]),
    flowers: mg([...posts(1.1, .45, 2, '#7a6244'), [BOX, '#e9e2cf', 0, 2.05, 0, 2.5, .04, 1.5, .12], [BOX, '#8a6a44', 0, .66, .1, 2.2, .05, .8], [BOX, '#f2eee2', 0, .46, .5, 2.2, .4, .02], ...[...Array(30)].flatMap((_, i) => { const x = -.95 + (i % 10) * .21, z = -.12 + (i / 10 | 0) * .24, c = ['#f2a6c4', '#fbf6ef', '#e77fa8'][i % 3]; return [[SPL, '#cfd8b0', x, .71, z, .085, .02, .085], ...[0, 1, 2].map(k => [CON, c, x + Math.cos(k * 2.1) * .03, .79, z + Math.sin(k * 2.1) * .03, .035, .14, .035])]; }), ...[...Array(8)].map((_, i) => [CYL, '#b5651d', -.9 + i * .26, .56, .46, .045, .05, .045])]),
    halt: mg([[BOX, '#b9b4a6', 0, .08, 0, 4.4, .16, 1.9], ...[-2, 2].map(x => [BOX, '#d9d2c0', x, 1.25, -.75, .16, 2.3, .16]), [BOX, '#e0d8c4', 0, .95, -.82, 4.1, 1.6, .1], ...[-2, 2].map(x => [CYL, '#c9a02a', x, 1.25, .7, .05, 2.3, .05]), [BOX, '#9c5234', 0, 2.5, 0, 4.8, .1, 2.4, .07], [BOX, '#7a5733', 0, .55, -.5, 3.6, .07, .42], [BOX, '#8a8578', -1.5, .34, -.5, .12, .4, .4], [BOX, '#8a8578', 1.5, .34, -.5, .12, .4, .4]]),
    well: mg([[CYL, '#a89c88', 0, .4, 0, .75, .8, .75], [CYL, '#1c2a2c', 0, .81, 0, .6, .02, .6], [CYL, '#8a7f6d', 0, .04, 0, 1.4, .08, 1.4]]),
    bowser: mg([[BOX, '#d8d2c2', 0, .5, 0, .5, 1, .5], [CYL, '#8d9294', 0, 1.02, .2, .03, .16, .03, 1.2]])
  };
  PROP.sign = { thambili: ['තැඹිලි', '#c8611a', .62, 2.0, .8], fruit: ['පලතුරු', '#1f5f3a', .9, 2.02, .98], lottery: ['ලොතරැයි', '#a31b22', .6, 1.96, .55], flowers: ['මල් වට්ටි', '#8a2f66', .9, 1.92, .74], halt: ['බස් නැවතුම', '#14508a', 1.1, 2.28, 1.1] };
}
// where a line is, d metres from its start
function along(c, d) { for (let i = 1; i < c.length; i++) { const l = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); if (d <= l && l > 0) { const t = d / l; return [lerp(c[i - 1][0], c[i][0], t), lerp(c[i - 1][1], c[i][1], t), (c[i][0] - c[i - 1][0]) / l, (c[i][1] - c[i - 1][1]) / l]; } d -= l; } return null; }
const wireM = new T.LineBasicMaterial({ color: '#1b1b1d', transparent: true, opacity: .8 }), flagM = (() => { const m = MT({ side: T.DoubleSide, roughness: .8, map: tex(cvs(96, 64, (g, w, h) => { ['#1f4fae', '#f2c81e', '#c8242b', '#f4f4f0', '#e07f1e'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 16, 0, 16, h); }); ['#1f4fae', '#f2c81e', '#c8242b', '#f4f4f0', '#e07f1e'].forEach((c, i) => { g.fillStyle = c; g.fillRect(80, i * 12.8, 16, 13); }); })) }); return windy(m, .0, .16); })();
const flagG = (() => { const g = new T.PlaneGeometry(.42, .28, 4, 1); g.translate(0, -.15, 0); const n = g.attributes.position; for (let i = 0; i < n.count; i++) n.setZ(i, .02); return g; })();
const holyNear = (x, z, r) => SIGHTS.some(s => Math.hypot(s.x - x, s.z - z) < r);
function streetLife(ch, k0, segs) {
  if (!PROP) propGeo(); const W = [], F = [], put = {}; ch.props = []; const R = seeded(ch.cx * 331 + ch.cz * 7717 + 9), pole = (c, d, k) => { const p = along(c, d); return p && [p[0] - p[3] * (HW[k] + 1), p[1] + p[2] * (HW[k] + 1), p[2], p[3]]; };
  for (const s of segs) {
    const l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), dx = (s.b[0] - s.a[0]) / l, dz = (s.b[1] - s.a[1]) / l; if (l < .1) continue;
    if (s.k < 3) for (let d = (40 - s.o % 40) % 40; d < l; d += 40) {
      const D = s.o + d, p = pole(s.q.c, D, s.k), q = pole(s.q.c, D + 40, s.k); if (!p || !q || key(p[0], p[1], CS) !== k0 || at(p[0], p[1]) & 1 || at(q[0], q[1]) & 1) continue;
      for (const [o, y] of [[-.85, 6.78], [0, 6.78], [.85, 6.78], [0, 6.1]]) { let pv = null; for (let i = 0; i <= 8; i++) { const t = i / 8, sg = -4 * t * (1 - t) * (y < 6.5 ? .9 : .65), v = [lerp(p[0] - p[3] * o, q[0] - q[3] * o, t), y + sg, lerp(p[1] + p[2] * o, q[1] + q[2] * o, t)]; if (pv) W.push(...pv, ...v); pv = v; } }
      if (holyNear(p[0], p[1], 420)) { const a = Math.atan2(-(q[1] - p[1]), q[0] - p[0]); let pv = null; for (let i = 0; i <= 44; i++) { const t = i / 44, v = [lerp(p[0], q[0], t), 5.2 - 4 * t * (1 - t) * .7, lerp(p[1], q[1], t)]; if (pv) W.push(...pv, ...v); pv = v; if (i % 1 === 0 && i < 44) F.push([v[0], v[1], v[2], a]); } }
    }
    // stalls and halts, one try every 45 m of road
    if (s.k < 5) for (let d = (45 - (s.o + 20) % 45) % 45; d < l; d += 45) {
      const r = seeded(Math.round(s.a[0] * 3 + d * 17 + s.a[1] * 5)), v = r(), sd = r() < .5 ? 1 : -1, off = HW[s.k] + 2.7, x = s.a[0] + dx * d - dz * off * sd, z = s.a[1] + dz * d + dx * off * sd; if (key(x, z, CS) !== k0) continue; const holy = holyNear(x, z, 260), busy = [-60, 0, 60].some(i => [-60, 0, 60].some(j => (BH.get(key(x + i, z + j, 40)) || []).length > 3));
      let t = s.k < 2 && v < .09 ? 'halt' : holy ? (v < .34 ? 'flowers' : v < .42 ? 'thambili' : '') : busy ? (v < .2 ? 'fruit' : v < .32 ? 'lottery' : v < .44 ? 'thambili' : v < .5 ? 'tuks' : '') : v < .14 ? 'thambili' : v < .18 ? 'well' : ''; if (!t) continue; const a = Math.atan2(dz * sd, -dx * sd); // faces the road
      if (at(x, z) & 1 || [[0, 0], [2, 0], [-2, 0], [0, 1.4], [0, -1.4]].some(e => inB(x + dx * e[0] - dz * e[1], z + dz * e[0] + dx * e[1])) || nodesNear(x, z, 9).length || ch.col.some(c => Math.hypot(c[0] - x, c[1] - z) < 2.2) || SIGHTS.some(e => Math.hypot(e.x - x, e.z - z) < e.r * 1.9 + 6)) continue;
      if (t === 'tuks') { ch.props.push({ t, x: s.a[0] + dx * d - dz * (HW[s.k] + .6) * sd, z: s.a[1] + dz * d + dx * (HW[s.k] + .6) * sd, a: Math.atan2(dx, dz) }); continue; }
      const face = Math.atan2(dz * sd, -dx * sd), fx = dz * sd, fz = -dx * sd, ry = Math.atan2(fx, fz); (put[t] || (put[t] = [])).push([x, z, ry]); ch.col.push([x, z, t === 'halt' ? 1.5 : 1.15]); if (t !== 'halt' && t !== 'well') ch.props.push({ t, x: x - fx * (t === 'lottery' ? .8 : .95), z: z - fz * (t === 'lottery' ? .8 : .95), a: ry, v: 1 }); else if (t === 'halt') ch.props.push({ t, x: x + fx * .2, z: z + fz * .2, a: ry, v: 1, q: 1 });
    }
  }
  if (W.length) { const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(W, 3)); const m = new T.LineSegments(g, wireM); m.matrixAutoUpdate = false; ch.g.add(m); }
  const inst = (g, m, l, f) => { const q = new T.InstancedMesh(g, m, l.length); l.forEach((p, i) => { f(p, i); _o.updateMatrix(); q.setMatrixAt(i, _o.matrix); }); q.castShadow = q.receiveShadow = true; q.computeBoundingSphere(); ch.g.add(q); };
  if (F.length) inst(flagG, flagM, F, p => { _o.position.set(p[0], p[1], p[2]); _o.rotation.set(0, p[3], 0); _o.scale.setScalar(1); });
  for (const t in put) { inst(PROP[t], VC, put[t], p => { _o.position.set(p[0], 0, p[1]); _o.rotation.set(0, p[2], 0); _o.scale.setScalar(1); }); const s = PROP.sign[t]; if (s) inst(PW[t] || (PW[t] = new T.PlaneGeometry(s[2] * 2, s[2] * .56).translate(0, s[3], s[4])), board(s[0], s[1]), put[t], p => { _o.position.set(p[0], 0, p[1]); _o.rotation.set(0, p[2], 0); _o.scale.setScalar(1); }); }
}

// ---------- animals ----------
const beasts = []; const DOGC = ['#fff', '#fff', '#6a5648', '#d8cfc0', '#3a322e', '#c9a27a'], CATC = ['#fff', '#777777', '#e8e2d8', '#3a3a3c'];
function addBeast(k, x, z, o = {}) { const a = animal(k, o.tint || (k === 'dog' ? one(DOGC) : k === 'cat' ? one(CATC) : k === 'cow' ? one(['#fff', '#8a7466', '#e8e0d4', '#5a4a42']) : '#fff'), (o.scale || 1) * rnd(.9, 1.1)), b = Object.assign({ k, x, z, y: 0, a: rnd(6.3), t: rnd(3), st: 'sit', an: a, run: 0 }, o); beasts.push(b); return b; }
function dropBeast(b) { b.dead = true; dropAnimal(b.an); const i = beasts.indexOf(b); if (i >= 0) beasts.splice(i, 1); }
// A free place on the grass or roadside around a point
function freeSpot(P, r0, r1, ok) { for (let i = 0; i < 14; i++) { const a = rnd(6.3), d = rnd(r0, r1), x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d; if (!(at(x, z) & 1) && !inB(x, z) && (!ok || ok(at(x, z), x, z))) return [x, z]; } return null; }
function beastPop(P, first) {
  const cnt = {}; for (let i = beasts.length; i--;) { const b = beasts[i], d = Math.hypot(b.x - P.x, b.z - P.z); if (d > (b.k === 'cow' ? 190 : 120)) { dropBeast(b); continue; } cnt[b.k] = (cnt[b.k] || 0) + 1; } const r0 = first ? 6 : 34, half = touch ? .55 : 1, want = (k, n) => (cnt[k] || 0) < Math.ceil(n * half);
  if (want('dog', 6)) { const s = freeSpot(P, r0, 90, m => !(m & 6)); if (s) { addBeast('dog', ...s, { st: Math.random() < .4 ? 'sleep' : 'walk' }); } }
  if (want('cat', 2)) { const s = freeSpot(P, first ? 8 : 25, 60, (m, x, z) => !(m & 39)); if (s) addBeast('cat', ...s); }
  if (want('crow', 7)) { const s = freeSpot(P, r0, 60, m => !(m & 2)); if (s) for (let i = 0; i < 3; i++) addBeast('crow', s[0] + rnd(-2, 2), s[1] + rnd(-2, 2), { st: 'graze' }); }
  const holy = holyNear(P.x, P.z, 420) || at(P.x, P.z) & 2; if (want('monkey', holy ? 9 : 3)) { const s = freeSpot(P, r0, 70, m => holy || m & 26 || !m); if (s) { const n = touch ? 2 : 4; for (let i = 0; i < n; i++) addBeast('monkey', s[0] + rnd(-4, 4), s[1] + rnd(-4, 4), { scale: i ? rnd(.75, 1) : 1.15, roof: 0 }); } }
  if (want('cow', 4)) { const s = freeSpot(P, r0, 140, m => !(m & 2)); if (s) addBeast('cow', ...s, { st: 'graze' }); }
  if (want('egret', 4)) { const s = freeSpot(P, r0, 90, (m, x, z) => m & 4 || at(x + 14, z) & 1 || at(x - 14, z) & 1 || at(x, z + 14) & 1); if (s) for (let i = 0; i < 2; i++) addBeast('egret', s[0] + rnd(-5, 5), s[1] + rnd(-5, 5), { st: 'graze', scale: 1.9 }); }
  if (want('peacock', 1) && (at(P.x, P.z) & 18 || holy)) { const s = freeSpot(P, r0, 90, m => m & 18); if (s) addBeast('peacock', ...s, { st: 'graze', scale: 2.6 }); }
}
const noisy = { dog: 1, cat: 1, monkey: 1, crow: 1, cow: 1 };
function updBeasts(dt, P, t, holy) {
  for (const b of beasts.slice()) {
    const A = b.an, dx = P.x - b.x, dz = P.z - b.z, d = Math.hypot(dx, dz); b.t -= dt; let sp = 0, mode = b.st; const bird = A.wing;
    if (bird) {
      if (b.fly) { b.fly -= dt; sp = b.k === 'egret' ? 7 : 9; b.a += b.tn * dt; b.x += Math.sin(b.a) * sp * dt; b.z += Math.cos(b.a) * sp * dt; b.y += (b.fly > 1.6 ? 3.4 : -Math.max(1.5, b.y * 1.1)) * dt; mode = 'fly'; if (b.y <= 0 && b.fly < 1.6) { b.y = 0; if (at(b.x, b.z) & 1 || inB(b.x, b.z)) { b.fly = 3; } else { b.fly = 0; b.st = 'graze'; b.t = rnd(2, 6); } } }
      else if (d < (P.fast ? 9 : 4.5) && P.y < 4) { b.fly = rnd(4, 8); b.tn = rnd(-.5, .5); b.a = Math.atan2(-dx, -dz) + rnd(-.6, .6); if (b.k === 'crow' && Math.random() < .5) SND.at('crow', b, .5, rnd(.9, 1.15)); }
      else if (b.t < 0) { b.t = rnd(1, 5); b.st = Math.random() < .35 ? 'walk' : 'graze'; b.a += rnd(-1.2, 1.2); if (Math.random() < .1 && d < 50) SND.at(b.k === 'crow' ? 'crow' : b.k === 'peacock' ? 'n_peacock' : 0, b, .35, rnd(.9, 1.1)); } else if (b.st === 'walk') { sp = .5; b.x += Math.sin(b.a) * sp * dt; b.z += Math.cos(b.a) * sp * dt; }
    } else {
      const scare = b.k === 'cat' ? 3.2 : b.k === 'monkey' ? 2.6 : 0;
      if (b.run > 0) { b.run -= dt; sp = b.k === 'cow' ? 4.2 : 5.4; b.a = turn(b.a, Math.atan2(-dx, -dz), dt * 5); mode = 'walk'; }
      else if (scare && d < scare && P.y < 2) { b.run = rnd(1.5, 3); if (Math.random() < .6) { SND.at(b.k, b, .5, rnd(.9, 1.2)); A.voice = 1; } }
      else if (b.k === 'dog' && b.st === 'follow') { mode = 'walk'; const w = d > 3.2 ? Math.min(5.6, d * .9) : 0; sp = w; if (w) b.a = turn(b.a, Math.atan2(dx, dz), dt * 5); else mode = 'sit'; if (b.t < 0 || d > 45) { b.st = 'walk'; b.t = rnd(3, 8); } }
      else if (b.st === 'walk') { sp = b.k === 'cow' ? .7 : b.k === 'monkey' ? 1.5 : 1.1; if (b.ta !== undefined) b.a = turn(b.a, b.ta, dt * 1.6); }
      if (b.t < 0 && b.st !== 'follow') { const r = Math.random(); b.t = rnd(3, 11); b.ta = b.a + rnd(-1.6, 1.6); b.st = b.k === 'cow' ? (r < .45 ? 'walk' : 'graze') : b.k === 'dog' ? (r < .5 ? 'walk' : r < .75 ? 'sit' : 'sleep') : r < .45 ? 'walk' : 'sit'; if (b.k === 'dog' && d < 12 && r < .35) { b.st = 'follow'; b.t = rnd(8, 20); } if (noisy[b.k] && d < 32 && Math.random() < (b.k === 'dog' ? .3 : .22)) { SND.at(b.k, b, b.k === 'cow' ? .6 : .45, rnd(.85, 1.2)); A.voice = 1; } }
      if (sp) { const ox = b.x, oz = b.z; b.x += Math.sin(b.a) * sp * dt; b.z += Math.cos(b.a) * sp * dt; if (at(b.x, b.z) & 1) { b.x = ox; b.z = oz; b.ta = b.a + 2; b.a += 2 * dt; } if (push(b, b.k === 'cow' ? .6 : .25)) b.ta = b.a + rnd(.6, 1.6); if (Math.abs(b.x - ox) + Math.abs(b.z - oz) < sp * dt * .2) sp = 0; }
      if (b.up) { b.y += b.up * dt; b.up -= 16 * dt; if (b.y <= 0) { b.y = 0; b.up = 0; SND.play('boing', .3, 1.3); } }
    }
    const s = A.g; s.position.set(b.x, b.y, b.z); s.rotation.set(0, b.a, 0); if (d < 75) stride(A, sp, dt, mode, t + b.a);
  }
}
// kicked by a bottom: they bounce away, nobody is hurt
function bounceBeast(b, a) { if (b.an.wing) return; if (b.loot) FUN?.loot(b); b.up = 5; b.y = .05; b.run = 2.5; b.a = a; SND.at(b.k, b, .7, rnd(1, 1.3)); b.an.voice = 1; }
