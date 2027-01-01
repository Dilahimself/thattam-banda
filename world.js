// Turns the map data into a 3D city: ground, roads, houses, trees, signs, sights, people and vehicles.
const T = THREE, $ = i => document.getElementById(i);
const touch = matchMedia('(pointer:coarse)').matches;
let HQ = !touch, BUTT = 1;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), one = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const turn = (a, b, k) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + clamp(d, -k, k); };

const ren = new T.WebGLRenderer({ canvas: $('c'), antialias: !touch, powerPreference: 'high-performance' });
ren.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.3 : 1.6)); ren.shadowMap.enabled = HQ; ren.shadowMap.type = T.PCFSoftShadowMap; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.12;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .25, 7000);
scene.fog = new T.Fog('#bfe3f5', 260, 1500);
const hemi = new T.HemisphereLight('#dff1ff', '#8a7a55', 1.5), sun = new T.DirectionalLight('#fff0d0', 2.4);
sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 10, far: 400 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
scene.add(hemi, sun, sun.target);
const skyU = { a: { value: new T.Color() }, b: { value: new T.Color() }, s: { value: new T.Vector3(0, 1, 0) }, g: { value: 1 }, n: { value: 0 } };
const sky = new T.Mesh(new T.SphereGeometry(6000, 24, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b,s;uniform float g,n;float h(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec3 d=normalize(p);vec3 c=mix(b,a,pow(max(d.y,0.),.55));float k=max(dot(d,s),0.);c+=g*(vec3(1.,.75,.45)*pow(k,14.)*.35+vec3(1.,.95,.8)*smoothstep(.9992,.9996,k)*3.);vec3 q=floor(d*190.);if(d.y>.03)c+=n*step(.9975,h(q))*vec3(.9);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' }));
sky.renderOrder = -50; scene.add(sky);

const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = HQ ? 8 : 2; return t; };
const VC = new T.MeshLambertMaterial({ vertexColors: true });

// Merge coloured primitives: [geometry, colour, x,y,z, sx,sy,sz, rx,ry,rz]
const _o = new T.Object3D(), _c = new T.Color();
function mg(parts) {
  const P = [], N = [], C = [], I = []; let o = 0;
  for (const [g, col, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0] of parts) {
    _o.position.set(x, y, z); _o.scale.set(sx, sy, sz); _o.rotation.set(rx, ry, rz); _o.updateMatrix();
    const q = g.clone().applyMatrix4(_o.matrix), p = q.attributes.position, n = q.attributes.normal; _c.set(col);
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(_c.r, _c.g, _c.b); }
    if (q.index) for (const i of q.index.array) I.push(i + o); else for (let i = 0; i < p.count; i++) I.push(i + o);
    o += p.count; q.dispose();
  }
  return geo(P, N, C, null, I);
}
function geo(P, N, C, U, I) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); if (C) g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); if (U) g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); if (I) g.setIndex(I); return g; }
const BOX = new T.BoxGeometry(1, 1, 1), SPH = new T.SphereGeometry(1, 12, 9), SPL = new T.SphereGeometry(1, 7, 5), CYL = new T.CylinderGeometry(1, 1, 1, 10), CON = new T.ConeGeometry(1, 1, 8), CAP = new T.CapsuleGeometry(1, 1, 4, 10), ICO = new T.IcosahedronGeometry(1, 0), TOR = new T.TorusGeometry(1, .16, 6, 14);

// ---------- data ----------
let LN = [], AR = [], BL = [], PLACES = [];
const dec = (a, i) => { const o = []; let x = 0, y = 0; for (; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push([x / 10, y / 10]); } return o; };
const MP = 4, MW = Math.ceil((X1 - X0) / MP), MH = Math.ceil((Z1 - Z0) / MP); let mask; // bits: 1 water 2 forest 4 farm 8 home 16 park 32 road
const at = (x, z) => { const i = (x - X0) / MP | 0, j = (z - Z0) / MP | 0; return i < 0 || j < 0 || i >= MW || j >= MH ? 0 : mask[j * MW + i]; };
const isWater = (x, z) => (at(x, z) & 33) === 1;
const HW = [7, 5.5, 4.5, 3.7, 2.8, 2, 1];
const hash = (m, k, v) => { const a = m.get(k); a ? a.push(v) : m.set(k, [v]); };
const key = (x, z, s) => Math.floor(x / s) * 4096 + Math.floor(z / s);
const SEG = new Map, BH = new Map, NH = new Map; // segments 50 m, buildings 40 m, nodes 100 m
const Nn = [], Ge = [], Rn = [], Rg = [];
function graph(lines, N, G) { const id = new Map, get = p => { const k = p[0] + ',' + p[1]; let i = id.get(k); if (i === undefined) { i = N.length; id.set(k, i); N.push(p); G.push([]); } return i; }; for (const q of lines) for (let i = 1; i < q.c.length; i++) { const a = get(q.c[i - 1]), b = get(q.c[i]), d = Math.hypot(q.c[i][0] - q.c[i - 1][0], q.c[i][1] - q.c[i - 1][1]); if (a !== b) { G[a].push([b, d, q.k]); G[b].push([a, d, q.k]); } } }
function biggest(G) { const s = new Uint8Array(G.length); let best = []; for (let i = 0; i < G.length; i++) if (!s[i]) { const c = [i]; s[i] = 1; for (let j = 0; j < c.length; j++) for (const e of G[c[j]]) if (!s[e[0]]) { s[e[0]] = 1; c.push(e[0]); } if (c.length > best.length) best = c; } return best; }
function route(N, G, a, b) { const t = N[b], H = i => Math.hypot(N[i][0] - t[0], N[i][1] - t[1]), d = new Map([[a, 0]]), pr = new Map, h = [[H(a), a]], done = new Set; while (h.length) { const top = h[0], l = h.pop(); if (h.length) { let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[c][0] >= l[0]) break; h[i] = h[c]; i = c; } h[i] = l; } const u = top[1]; if (u === b) break; if (done.has(u)) continue; done.add(u); for (const [v, w] of G[u]) { const n = d.get(u) + w; if (n < (d.has(v) ? d.get(v) : Infinity)) { d.set(v, n); pr.set(v, u); let i = h.length; const it = [n + H(v), v]; h.push(0); while (i) { const p = i - 1 >> 1; if (h[p][0] <= it[0]) break; h[i] = h[p]; i = p; } h[i] = it; } } } const o = [b]; let i = b; while (pr.has(i) && i !== a) o.push(i = pr.get(i)); return o.reverse(); }
function nodesNear(x, z, r) { const o = [], c = Math.ceil(r / 100); for (let i = -c; i <= c; i++) for (let j = -c; j <= c; j++) for (const n of NH.get(key(x + i * 100, z + j * 100, 100)) || []) if (Math.hypot(Nn[n][0] - x, Nn[n][1] - z) < r) o.push(n); return o; }
function nearNode(x, z) { for (const r of [60, 200, 700, 3000]) { let b = -1, d = 1e9; for (const n of nodesNear(x, z, r)) { const e = Math.hypot(Nn[n][0] - x, Nn[n][1] - z); if (e < d) { d = e; b = n; } } if (b >= 0) return b; } return 0; }
function nearRoad(x, z) { let b = null, bd = 1e9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const s of SEG.get(key(x + i * 50, z + j * 50, 50)) || []) { const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], l2 = dx * dx + dz * dz || 1, t = clamp(((x - s.a[0]) * dx + (z - s.a[1]) * dz) / l2, 0, 1), px = s.a[0] + t * dx, pz = s.a[1] + t * dz, d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; b = { x: px, z: pz, d, k: s.k, n: s.n, dx: dx / Math.sqrt(l2), dz: dz / Math.sqrt(l2) }; } } return b; }
// A free spot beside the road nearest to a latitude and longitude
function spot(p, off = 1.5) { const [x, z] = XZ(p[0], p[1]), n = Nn[nearNode(x, z)], r = nearRoad(n[0] + .3, n[1] + .3); for (const s of [1, -1, .6, -.6, 0]) { const o = (HW[r.k] + off) * s, q = [r.x - r.dz * o, r.z + r.dx * o]; if (!inB(q[0], q[1]) && !isWater(...q)) return q; } return [r.x, r.z]; }

const inP = (c, x, z) => { let r = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) { const a = c[i], b = c[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
function inB(x, z) { for (const b of BH.get(key(x, z, 40)) || []) if (x > b.b[0] && x < b.b[2] && z > b.b[1] && z < b.b[3] && inP(b.c, x, z)) return b; return null; }
// Push a circle out of walls, trees and sights. Returns true if it touched something.
function push(o, r, y = 0) {
  let hit = false;
  for (const b of BH.get(key(o.x, o.z, 40)) || []) {
    if (y > b.h - .5 || o.x < b.b[0] - r || o.x > b.b[2] + r || o.z < b.b[1] - r || o.z > b.b[3] + r) continue;
    let bd = 1e9, bx = 0, bz = 0; for (let i = 0, j = b.c.length - 1; i < b.c.length; j = i++) { const p = b.c[j], q = b.c[i], dx = q[0] - p[0], dz = q[1] - p[1], t = clamp(((o.x - p[0]) * dx + (o.z - p[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), px = p[0] + t * dx, pz = p[1] + t * dz, d = Math.hypot(o.x - px, o.z - pz); if (d < bd) { bd = d; bx = px; bz = pz; } }
    const ins = inP(b.c, o.x, o.z); if (!ins && bd >= r) continue;
    const s = ins ? -1 : 1, d = bd || .01; o.nx = (o.x - bx) / d * s; o.nz = (o.z - bz) / d * s; o.x = bx + o.nx * r; o.z = bz + o.nz * r; hit = true;
  }
  const ch = CH.get(key(o.x, o.z, CS)); if (ch && ch.col && y < 4) for (const t of ch.col) circ(t[0], t[1], t[2]);
  for (const s of SIGHTS) if (s.k !== 'none' && s.k !== 'stones' && (s.k !== 'rock' || y < s.h * .7)) circ(s.x, s.z, s.r);
  function circ(x, z, R) { const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz) || .01; if (d < R + r) { o.nx = dx / d; o.nz = dz / d; o.x = x + o.nx * (R + r); o.z = z + o.nz * (R + r); hit = true; } }
  o.x = clamp(o.x, X0 + 5, X1 - 5); o.z = clamp(o.z, Z0 + 5, Z1 - 5); return hit;
}

// ---------- ground ----------
const GM = []; // ground materials that change with season and rain
const waterMat = new T.MeshPhongMaterial({ color: '#2f93b8', shininess: 140, specular: '#27404a', depthFunc: T.AlwaysDepth });
function ground() {
  const grain = tex(cvs(128, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '60,70,30' : '255,255,220'},${Math.random() * .22})`; g.fillRect(rnd(w), rnd(h), rnd(1, 4), rnd(1, 3)); } }), 1);
  const add = (P, U, mat, ord) => { const N = new Float32Array(P.length); for (let i = 1; i < N.length; i += 3) N[i] = 1; const m = new T.Mesh(geo(P, N, null, U), mat); m.renderOrder = ord; m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; scene.add(m); return m; };
  const flat = (P, U, a, b, c, s) => { if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) [b, c] = [c, b]; for (const p of [a, b, c]) { P.push(p[0], 0, p[1]); U.push(p[0] / s, p[1] / s); } };
  const lam = (color, map, road) => { const m = new T.MeshLambertMaterial({ color, map, depthFunc: T.AlwaysDepth }); GM.push({ m, c: m.color.clone(), road }); return m; };
  waterMat.map = tex(cvs(256, 256, (g, w, h) => { g.fillStyle = '#e6eef0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = rnd(w), y = rnd(h), l = rnd(8, 34); g.strokeStyle = Math.random() < .5 ? 'rgba(255,255,255,.55)' : 'rgba(120,160,175,.4)'; g.lineWidth = rnd(.6, 2.2); for (const o of [0, -w]) { g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(x + o + l / 2, y + rnd(-4, 4), x + o + l, y); g.stroke(); } } }), 1);
  { const P = [], U = [], a = [X0 - 4000, Z0 - 4000], b = [X1 + 4000, Z0 - 4000], c = [X1 + 4000, Z1 + 4000], d = [X0 - 4000, Z1 + 4000]; flat(P, U, a, b, c, 9); flat(P, U, a, c, d, 9); add(P, U, lam('#8fa354', grain), -40); }
  const col = { home: '#a39a5e', work: '#a9a392', park: '#86b457', farm: '#a8c846', forest: '#5f8f42', sacred: '#d9c08a', shop: '#b3a596', wet: '#6fa27a', water: 0 };
  let ord = -39; for (const k in col) { const P = [], U = []; for (const a of AR) if (a.k === k) { const con = a.r[0].map(p => new T.Vector2(...p)), ho = a.r.slice(1).map(h => h.map(p => new T.Vector2(...p))); const all = a.r.flat(); try { for (const t of T.ShapeUtils.triangulateShape(con, ho)) flat(P, U, all[t[0]], all[t[1]], all[t[2]], 9); } catch (e) { } } if (P.length) add(P, U, k === 'water' ? waterMat : lam(col[k], grain), ord); ord++; }
  // roads as ribbons
  const rt = (w, f) => tex(cvs(64, 128, f), 1);
  const asph = (line, edge) => rt(0, (g, w, h) => { g.fillStyle = '#4c4e55'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? 0 : 255},${Math.random() < .5 ? 0 : 255},255,.05)`; g.fillRect(rnd(w), rnd(h), 2, 2); } g.fillStyle = '#f4f1e4'; if (edge) { g.fillRect(3, 0, 2, h); g.fillRect(w - 5, 0, 2, h); } if (line) g.fillRect(w / 2 - 1, 0, 2, h * .5); });
  const mats = [lam('#fff', asph(1, 1), 1), lam('#fff', asph(1, 1), 1), lam('#fff', asph(1, 0), 1), lam('#eee', asph(0, 0), 1), lam('#d8cbb4', asph(0, 0), 1), lam('#cdbd9b', asph(0, 0), 1), lam('#b58f5f', grain), lam('#fff', rt(0, (g, w, h) => { g.fillStyle = '#8d8274'; g.fillRect(0, 0, w, h); g.fillStyle = '#54402f'; for (let i = 0; i < 8; i++)g.fillRect(8, i * 16, w - 16, 7); g.fillStyle = '#c9ced4'; g.fillRect(17, 0, 3, h); g.fillRect(w - 20, 0, 3, h); }))];
  const pave = tex(cvs(128, 128, (g, w, h) => { g.fillStyle = '#cfc8bb'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a79f90'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.strokeRect(0, i * 16, w, 16); g.strokeRect(-8 + (i % 2) * 8, i * 16, 16, 16); } for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(90,70,45,${Math.random() * .16})`; g.fillRect(rnd(w), rnd(h), 3, 3); } }), 1), walk = lam('#b9b2a4', pave), dirt = lam('#a87a4c', grain);
  for (const [k, ex] of [[9, 0], [8, 0], [5, .7], [4, 1], [3, 1.2], [2, 2], [1, 2.2], [0, 2.4], [6, 0], [5, 0], [4, 0], [3, 0], [2, 0], [1, 0], [7, 0], [0, 0]]) {
    const P = [], U = [], w = (k === 7 ? 2 : k === 8 ? 7 : k === 9 ? 2.2 : HW[k]) + ex;
    for (const q of LN) if (q.k === k) {
      const c = q.c, n = c.length; let L = 0, pl, pr, pv; for (let i = 0; i < n; i++) {
        const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d; if (i) L += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
        const e = i === 0 ? -w * .6 : i === n - 1 ? w * .6 : 0, x = c[i][0] + dx * e, z = c[i][1] + dz * e, l = [x + dz * w, z - dx * w], r = [x - dz * w, z + dx * w], v = (L + e) / (k === 7 ? 5 : 9);
        if (i) { const tr = (A, B, C, ua, ub, uc, va, vb, vc) => { if ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) > 0) { [B, C] = [C, B];[ub, uc] = [uc, ub];[vb, vc] = [vc, vb]; } P.push(A[0], 0, A[1], B[0], 0, B[1], C[0], 0, C[1]); U.push(ua, va, ub, vb, uc, vc); }; tr(pl, pr, l, 0, 1, 0, pv, pv, v); tr(pr, r, l, 1, 1, 0, pv, v, v); }
        pl = l; pr = r; pv = v;
      }
    }
    if (P.length) add(P, U, k > 7 ? waterMat : ex ? (k < 3 ? walk : dirt) : mats[k], ord++);
  }
}
function masks() {
  const c = cvs(MW, MH, () => { }), g = c.getContext('2d', { willReadFrequently: true }); mask = new Uint8Array(MW * MH);
  g.setTransform(1 / MP, 0, 0, 1 / MP, -X0 / MP, -Z0 / MP); g.lineCap = g.lineJoin = 'round';
  const bake = (bit, f) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, MW, MH); g.restore(); g.fillStyle = g.strokeStyle = '#000'; f(); const d = g.getImageData(0, 0, MW, MH).data; for (let i = 0; i < mask.length; i++) if (d[i * 4 + 3] > 127) mask[i] |= bit; };
  const fill = ks => { for (const a of AR) if (ks.includes(a.k)) { g.beginPath(); for (const r of a.r) { r.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); } g.fill('evenodd'); } };
  const line = (t, w) => { for (const q of LN) if (t(q.k)) { g.lineWidth = w(q.k); g.beginPath(); q.c.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); } };
  bake(1, () => { fill(['water']); line(k => k === 8, () => 12); }); bake(2, () => fill(['forest'])); bake(4, () => fill(['farm', 'wet'])); bake(8, () => fill(['home'])); bake(16, () => fill(['park', 'sacred'])); bake(32, () => line(k => k < 8, k => k === 7 ? 6 : HW[k] * 2 + 2));
}

// ---------- houses, trees, signs by chunk ----------
const CS = 250, CH = new Map;
const stain = (g, w, h, n) => { for (let i = 0; i < n; i++) { const x = rnd(w), l = rnd(8, 60); const q = g.createLinearGradient(0, 0, 0, l); q.addColorStop(0, 'rgba(70,60,40,.16)'); q.addColorStop(1, 'rgba(70,60,40,0)'); g.fillStyle = q; g.fillRect(x, 0, rnd(2, 9), l); } for (let i = 0; i < n * 14; i++) { g.fillStyle = `rgba(60,50,30,${Math.random() * .05})`; g.fillRect(rnd(w), rnd(h), rnd(2, 7), rnd(1, 5)); } };
const winC = lit => cvs(256, 256, (g, w, h) => { g.fillStyle = lit ? '#000' : '#fff'; g.fillRect(0, 0, w, h); if (!lit) { stain(g, w, h, 26); g.fillStyle = 'rgba(95,60,35,.28)'; g.fillRect(0, 226, w, 30); g.fillStyle = '#efe9dc'; g.fillRect(56, 50, 144, 122); g.fillStyle = '#5d3d26'; g.fillRect(64, 58, 128, 106); } for (const x of [71, 131]) { const q = g.createLinearGradient(0, 62, 0, 160); q.addColorStop(0, lit ? '#ffdc8a' : '#9ccbdc'); q.addColorStop(1, lit ? '#ffb347' : '#3c6070'); g.fillStyle = q; g.fillRect(x, 65, 54, 92); if (!lit) { g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(x + 4, 68); g.lineTo(x + 24, 68); g.lineTo(x + 4, 120); g.fill(); } g.strokeStyle = lit ? '#402000' : 'rgba(30,25,20,.75)'; g.lineWidth = 2; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x + i * 11, 65); g.lineTo(x + i * 11, 157); g.stroke(); } } if (!lit) { g.fillStyle = '#d5cdbd'; g.fillRect(48, 170, 160, 9); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(48, 179, 160, 5); g.fillStyle = '#d9d2c2'; g.fillRect(46, 40, 164, 9); } });
const wallMat = new T.MeshLambertMaterial({ vertexColors: true, map: tex(winC(0), 1), emissive: '#fff', emissiveMap: tex(winC(1), 1), emissiveIntensity: 0 });
// Ground-floor shop fronts: open stall, roller shutter, glass front, tea kade with hanging bananas
const shopC = lit => cvs(1024, 256, (g, W, h) => { g.fillStyle = lit ? '#000' : '#cfc6b6'; g.fillRect(0, 0, W, h); for (let d = 0; d < 4; d++) { const x = d * 256; g.save(); g.beginPath(); g.rect(x, 0, 256, h); g.clip();
  if (d === 1) { g.fillStyle = lit ? '#000' : '#8fa3ad'; g.fillRect(x + 12, 24, 232, 216); if (!lit) for (let y = 24; y < 240; y += 9) { g.fillStyle = y % 2 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.18)'; g.fillRect(x + 12, y, 232, 4); } }
  else if (d === 2) { const q = g.createLinearGradient(0, 20, 0, 235); q.addColorStop(0, lit ? '#fff0c4' : '#b7dbe6'); q.addColorStop(1, lit ? '#ffcf80' : '#416473'); g.fillStyle = q; g.fillRect(x + 8, 20, 240, 218); g.fillStyle = lit ? '#604010' : '#e8e8e8'; for (const u of [8, 86, 166, 244]) g.fillRect(x + u, 20, 5, 218); if (!lit) { for (let i = 0; i < 9; i++) { g.fillStyle = ['#d3202b', '#ffc400', '#1a7fc4', '#fff', '#0f8f6b'][i % 5]; g.fillRect(x + 20 + i * 25, 170 - i % 3 * 14, 17, 62 + i % 3 * 14); } g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(x + 20, 24); g.lineTo(x + 70, 24); g.lineTo(x + 20, 150); g.fill(); } }
  else { g.fillStyle = lit ? '#ffb64a' : '#3a2c22'; g.fillRect(x + 10, 20, 236, 220); for (let y = 0; y < 3; y++) { if (!lit) { g.fillStyle = '#7d5a39'; g.fillRect(x + 14, 88 + y * 42, 228, 6); } for (let i = 0; i < 13; i++) { g.fillStyle = lit ? `rgba(90,40,10,${.3 + i % 3 * .2})` : ['#e6492d', '#ffd24a', '#6fb04a', '#f2efe2', '#3f86c4', '#e88a2e'][(i * 7 + y * 3 + d) % 6]; g.fillRect(x + 18 + i * 17, 60 + y * 42 + i % 3 * 4, 13, 28 - i % 3 * 4); } } if (d === 3 && !lit) { g.fillStyle = '#e9c62c'; for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + 30 + i * 48 + k * 4, 36 + k * 8, 5, 11, .5, 0, 7); g.fill(); } } if (!lit) { g.fillStyle = '#8a5a34'; g.fillRect(x + 14, 196, 228, 44); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(x + 14, 196, 228, 6); } } g.restore(); } });
const shopMat = new T.MeshLambertMaterial({ vertexColors: true, map: tex(shopC(0), 1), emissive: '#fff', emissiveMap: tex(shopC(1), 1), emissiveIntensity: 0 });
const roofMat = new T.MeshLambertMaterial({ vertexColors: true, map: tex(cvs(128, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { const c = 200 + Math.random() * 55 | 0; g.fillStyle = `rgb(${c},${c - 8},${c - 14})`; g.beginPath(); g.roundRect(x * 16 - (y % 2) * 8, y * 16, 15, 17, [0, 0, 7, 7]); g.fill(); g.fillStyle = 'rgba(40,15,5,.3)'; g.fillRect(x * 16 - (y % 2) * 8, y * 16, 16, 3); } }), 1) });
const WALL = { 0: ['#f7e7c6', '#f5cfa0', '#cfe6d8', '#f3c1b0', '#fff6e0', '#bfd8ec', '#f7dd7e'], 1: ['#f4efe6', '#f2b66d', '#8fc9dd', '#f0a59c', '#ffe08a', '#d7c6ea'], 2: ['#fffaf0', '#fdf1d3'], 3: ['#f3dfb5', '#e7c9a0', '#d9e4ea'], 4: ['#f1e2c6', '#e8c9a4', '#d8e3cf', '#f5d9c4', '#dbe5ee'] };
const ROOF = ['#b4532f', '#a5452a', '#c36a3d', '#8d4a33', '#9c6b52'], AWN = ['#d3202b', '#1a7fc4', '#ffc400', '#0f8f6b', '#ff5f9e', '#6a2c91'];
const LEAF = (() => { const g = new T.IcosahedronGeometry(1, touch ? 0 : 1), p = g.attributes.position, m = new Map; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(); if (!m.has(k)) m.set(k, .82 + Math.random() * .36); const q = m.get(k); p.setXYZ(i, p.getX(i) * q, p.getY(i) * q, p.getZ(i) * q); } g.computeVertexNormals(); return g; })();
const shade = g => { const c = g.attributes.color, n = g.attributes.normal; for (let i = 0; i < c.count; i++) { const q = .68 + .34 * Math.max(-.5, n.getY(i)) + Math.random() * .1; c.setXYZ(i, c.getX(i) * q, c.getY(i) * q, c.getZ(i) * q); } return g; };
const treeG = {
  mara: shade(mg([[CYL, '#6a5240', 0, 1.7, 0, .34, 3.4, .34], [CYL, '#6a5240', .9, 4, 0, .16, 2.8, .16, 0, 0, -.8], [CYL, '#6a5240', -.9, 4, .2, .16, 2.8, .16, .1, 0, .8], [LEAF, '#4b8a35', 0, 5.9, 0, 3, 1.1, 3], [LEAF, '#5a9c40', 2.3, 5.2, .8, 2.1, .9, 2], [LEAF, '#427c2f', -2.3, 5.2, -.6, 2.2, .9, 2.1], [LEAF, '#66a848', .3, 5.3, -2.2, 1.9, .8, 1.7]])),
  tree: shade(mg([[CYL, '#6b4a2e', 0, 1.6, 0, .2, 3.2, .2], [LEAF, '#3f7d32', 0, 4.3, 0, 2, 1.9, 2], [LEAF, '#4f9440', 1.1, 3.6, .6, 1.4, 1.2, 1.4], [LEAF, '#35702c', -1, 3.7, -.7, 1.5, 1.3, 1.5], [LEAF, '#5aa348', .1, 5.6, .1, 1.2, 1.1, 1.2]])),
  palm: shade(mg([[CYL, '#8d7555', .15, 2, 0, .17, 4, .17, 0, 0, -.07], [CYL, '#8d7555', .5, 5.6, 0, .14, 3.6, .14, 0, 0, -.12], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const a = i * .698; return [CON, i % 2 ? '#4f9a3b' : '#3b8433', .72 + Math.cos(a) * 1.35, 7.1, Math.sin(a) * 1.35, .4, 3, .09, 0, -a, -1.95]; }), [SPL, '#c98a2c', .9, 7, .2, .2], [SPL, '#c98a2c', .5, 7, -.2, .2]])),
  tal: shade(mg([[CYL, '#4a423b', 0, 4.2, 0, .24, 8.4, .24], ...[0, 1, 2, 3, 4, 5, 6].map(i => { const a = i * .9; return [CON, i % 2 ? '#5d8a4a' : '#4a773c', Math.cos(a) * .95, 8.7 + i % 2 * .5, Math.sin(a) * .95, .75, 1.7, .12, 0, -a, 1.25]; })])),
  banana: shade(mg([[CYL, '#9aa657', 0, .9, 0, .13, 1.8, .13], ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.05; return [CON, i % 2 ? '#7cc04a' : '#62ab3c', Math.cos(a) * .7, 2.1, Math.sin(a) * .7, .36, 1.9, .05, 0, -a, -1.1]; })])),
  bush: shade(mg([[LEAF, '#5b9a3d', 0, .5, 0, .9, .7, .9], [LEAF, '#79b04c', .6, .4, .3, .6, .5, .6], [SPL, '#ff6fa5', .2, 1, .4, .09], [SPL, '#ff6fa5', -.4, .9, .3, .09]])),
  tank: mg([[CYL, '#1d1f22', 0, .75, 0, .62, 1.3, .62], [CYL, '#2a2d31', 0, 1.45, 0, .35, .15, .35], [BOX, '#8d8a82', 0, .06, 0, 1.5, .12, 1.5]]),
  pole: mg([[CYL, '#9a9a94', 0, 3.6, 0, .11, 7.2, .11], [BOX, '#8b6b4a', 0, 6.7, 0, .1, .12, 2], [BOX, '#e9e6d2', 0, 6.2, 1.2, .2, .1, .7]])
};
const signMat = new T.MeshLambertMaterial({ color: '#555' });
function building(b, R) {
  const A = b.c, n = A.length; let area = 0; for (let i = 0, j = n - 1; i < n; j = i++)area += A[j][0] * A[i][1] - A[i][0] * A[j][1];
  if (area < 0) A.reverse(); area = Math.abs(area / 2); const k = b.k, r = R();
  b.h = area < 16 ? 2.5 : k === 0 || k === 4 ? (area > 170 && r < .4 ? 6.4 : 3.2) : k === 1 ? (area > 250 ? (r < .4 ? 9.6 : 6.4) : r < .45 ? 6.4 : 3.6) : k === 2 ? 3.6 : area > 400 ? 9.6 : 6.4;
  b.area = area; b.hip = n === 4 && area < 420 && !(k === 1 && r > .3); b.w = WALL[k][R() * WALL[k].length | 0]; b.rf = ROOF[R() * ROOF.length | 0]; b.aw = k === 1 ? AWN[R() * AWN.length | 0] : null;
}
function makeChunk(cx, cz) {
  const k0 = key(cx * CS + 1, cz * CS + 1, CS), ch = { g: new T.Group, col: [], cx, cz, signs: [] }, R = seeded(cx * 7919 + cz * 104729), W = [[], [], [], []], F = [[], [], [], []], D = [[], [], []], Q = [[], [], [], []]; CH.set(k0, ch);
  const c3 = new T.Color, tri = (o, a, b, c, col, uv) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; for (const p of [a, b, c]) { o[0].push(...p); o[1].push(x / l, y / l, z / l); o[2].push(col.r, col.g, col.b); } if (uv) o[3].push(...uv); };
  const up = (a, b, c, col, o = F) => { const y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); if (y <= 0) [b, c] = [c, b]; const V = Math.hypot(a[0] - b[0], a[2] - b[2]) > .01 ? 1.9 : 1.9; tri(o, a, b, c, col, o === F ? [a, b, c].flatMap(p => [p[0] / V, p[2] / V]) : null); };
  const tanks = [];
  for (const b of ch.list = CB.get(k0) || []) {
    const A = b.c, n = A.length, h = b.h; c3.set(b.w); const wc = c3.clone(), rc = c3.set(b.rf).clone();
    for (let i = 0; i < n; i++) { const p = A[i], q = A[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < .1) continue; const m = l < 2.2 ? 0 : Math.max(1, Math.round(l / 3.2)), shop = b.front || b.k === 1, y0 = shop && m ? 3 : 0, v0 = y0 / 3.2, v = h / 3.2, a = [p[0], y0, p[1]], B = [q[0], y0, q[1]], C = [q[0], h, q[1]], G = [p[0], h, p[1]]; tri(W, a, C, B, wc, [0, v0, m, v, m, v0]); tri(W, a, G, C, wc, [0, v0, 0, v, m, v]); if (y0) for (let e = 0; e < m; e++) { const d = (R() * 4 | 0) / 4, P0 = [lerp(p[0], q[0], e / m), 0, lerp(p[1], q[1], e / m)], P1 = [lerp(p[0], q[0], (e + 1) / m), 0, lerp(p[1], q[1], (e + 1) / m)], P2 = [P1[0], 3, P1[2]], P3 = [P0[0], 3, P0[2]], wh = c3.set('#fff').clone(); tri(Q, P0, P2, P1, wh, [d, 0, d + .25, 1, d + .25, 0]); tri(Q, P0, P3, P2, wh, [d, 0, d, 1, d + .25, 1]); }
      if (b.aw && l > 2.5) { const nx = (q[1] - p[1]) / l, nz = -(q[0] - p[0]) / l, e = 1.1, ac = c3.set(b.aw).clone(), s = [p[0], 3.1, p[1]], t = [q[0], 3.1, q[1]], u = [q[0] + nx * e, 2.6, q[1] + nz * e], w = [p[0] + nx * e, 2.6, p[1] + nz * e]; up(s, t, u, ac, D); up(s, u, w, ac, D); } }
    if (b.hip) {
      let mx = 0, mz = 0; for (const p of A) { mx += p[0] / 4; mz += p[1] / 4; } const E = A.map(p => { const d = Math.hypot(p[0] - mx, p[1] - mz) || 1; return [p[0] + (p[0] - mx) / d * .7, h - .15, p[1] + (p[1] - mz) / d * .7]; }), L = (i, j) => Math.hypot(E[i][0] - E[j][0], E[i][2] - E[j][2]), s = L(0, 1) >= L(1, 2) ? 0 : 1, q = [0, 1, 2, 3].map(i => E[(i + s) % 4]), sh = Math.min(L(0, 1), L(1, 2)), lg = Math.max(L(0, 1), L(1, 2)), rise = Math.min(3, sh * .36), t = clamp(sh * .42 / lg, .1, .5);
      const M = (a, b) => [(a[0] + b[0]) / 2, h + rise, (a[2] + b[2]) / 2], e1 = M(q[3], q[0]), e2 = M(q[1], q[2]), r1 = e1.map((v, i) => lerp(v, e2[i], t)), r2 = e2.map((v, i) => lerp(v, e1[i], t)), dk = rc.clone().multiplyScalar(.82); up(q[0], q[1], r2, rc); up(q[0], r2, r1, rc); up(q[2], q[3], r1, rc); up(q[2], r1, r2, rc); up(q[1], q[2], r2, dk); up(q[3], q[0], r1, dk); b.top = h + rise * .5;
    } else { const col = c3.set(b.k === 1 || b.k === 3 ? '#8f8a80' : b.rf).clone(); for (const t of T.ShapeUtils.triangulateShape(A.map(p => new T.Vector2(...p)), [])) { const [x, y, z] = t.map(i => [A[i][0], h, A[i][1]]); up(x, y, z, col, D); } b.top = h; if (b.area > 55 && R() < .5) { const p = A[0], q = A[n >> 1], x = lerp(p[0], q[0], .3), z = lerp(p[1], q[1], .3); if (inP(A, x, z)) tanks.push([x, h, z, 1, 0]); } }
  }
  const mesh = (o, mat, uv) => { if (!o[0].length) return; const m = new T.Mesh(geo(o[0], o[1], o[2], uv ? o[3] : null), mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; ch.g.add(m); };
  mesh(W, wallMat, 1); mesh(F, roofMat, 1); mesh(D, VC); mesh(Q, shopMat, 1);
  // trees
  const put = { mara: [], tree: [], palm: [], tal: [], banana: [], bush: [], pole: [], tank: tanks }, n = HQ ? 200 : 110;
  for (let i = 0; i < n; i++) { const x = (cx + R()) * CS, z = (cz + R()) * CS, m = at(x, z), q = R(), s = .7 + R() * .7; if (x < X0 || x > X1 || z < Z0 || z > Z1 || m & 33) continue; const pr = m & 2 ? .95 : m & 4 ? .05 : m & 8 ? .4 : m & 16 ? .42 : .46; if (R() > pr || inB(x, z) || SIGHTS.some(e => Math.hypot(e.x - x, e.z - z) < e.r + 14)) continue; const t = q < .16 ? 'bush' : m & 8 ? (q < .46 ? 'palm' : q < .64 ? 'banana' : q < .72 ? 'mara' : 'tree') : m & 4 ? (q < .55 ? 'tal' : 'palm') : q < .24 ? 'palm' : q < .32 ? 'tal' : q < .5 ? 'mara' : 'tree'; put[t].push([x, 0, z, s, R() * 6.3]); if (t !== 'bush' && t !== 'banana') ch.col.push([x, z, .3 * s]); }
  const seen = new Set; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) for (const s of SEG.get(key(cx * CS + i * 50 + 1, cz * CS + j * 50 + 1, 50)) || []) if (s.k < 3 && !seen.has(s)) { seen.add(s); const l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), dx = (s.b[0] - s.a[0]) / l, dz = (s.b[1] - s.a[1]) / l; for (let d = (40 - s.o % 40) % 40; d < l; d += 40) { const x = s.a[0] + dx * d - dz * (HW[s.k] + 1), z = s.a[1] + dz * d + dx * (HW[s.k] + 1); if (key(x, z, CS) === k0 && !inB(x, z) && !(at(x, z) & 1)) { put.pole.push([x, 0, z, 1, Math.atan2(dz, -dx)]); ch.col.push([x, z, .15]); } } }
  for (const t in put) if (put[t].length) { const m = new T.InstancedMesh(treeG[t], VC, put[t].length); put[t].forEach((p, i) => { _o.position.set(p[0], p[1], p[2]); _o.rotation.set(0, p[4], 0); _o.scale.setScalar(p[3]); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); }); m.castShadow = HQ; m.computeBoundingSphere(); ch.g.add(m); }
  // signs
  for (const p of PB.get(k0) || []) {
    if (!p.sx) continue; const col = { shop: '#d3202b', food: '#e0592a', stay: '#6a2c91', health: '#0f8f6b', service: '#1f4f9c', learn: '#7a5b00', worship: '#b07a00', see: '#7a4a1c', park: '#2f7d32', move: '#1f5fc4' }[p.k];
const gen = /^(shop|hardware shop|fast food|restaurant|small shop|electronics shop|pharmacy|doctors|dentist|hospital|hotel|guest house|toilets|cinema|post office|parking|school|building)$/i.test(p.n), A1 = gen ? p.si : p.n, A2 = gen ? 'අනුරාධපුරය' : p.si, w1 = p.f ? p.f.w : 4.2;
    const t = tex(cvs(512, 136, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#ffffff30'); q.addColorStop(1, '#00000038'); g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; const fit = (s, y, z, f) => { do g.font = `${f} ${z}px "Gemunu Libre","Noto Sans Sinhala",sans-serif`; while (g.measureText(s).width > w - 44 && (z -= 3) > 14); g.fillText(s, w / 2, y); }; fit(A1, 54, 60, 800); g.fillStyle = '#ffe9a8'; fit(A2, 105, 32, 500); }));
    const m = new T.Mesh(new T.PlaneGeometry(w1, w1 * .266), new T.MeshLambertMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .22 })); ch.g.add(m); ch.signs.push(m);
    if (p.f) { m.position.set(p.f.x, p.f.y, p.f.z); m.rotation.y = p.f.a; continue; }
    m.position.set(p.sx, 3.5, p.sz); m.rotation.y = p.sa; const back = new T.Mesh(m.geometry, m.material); back.position.copy(m.position); back.rotation.y = p.sa + Math.PI; ch.g.add(back);
    const q = new T.Mesh(CYL, signMat); q.scale.set(.07, 3.5, .07); q.position.set(p.sx, 1.75, p.sz); ch.g.add(q); ch.col.push([p.sx, p.sz, .12]);
  }
  const fr = FAR.get(k0); if (fr) fr.m.visible = false; scene.add(ch.g); return ch;
}
function dropChunk(k, ch) { scene.remove(ch.g); ch.g.traverse(m => { if (m.isInstancedMesh) m.dispose(); else if (m.isMesh && m.geometry !== CYL) m.geometry.dispose(); }); for (const s of ch.signs) { s.material.map.dispose(); s.material.dispose(); } CH.delete(k); }
const CB = new Map, PB = new Map, FAR = new Map; let farT = 0;
// Every building in the city as a simple shape, so the whole town is visible from the sky
function farCity() {
  const g = mg([[BOX, '#fff', 0, .5, 0, 1, 1, 1], [new T.ConeGeometry(.75, 1, 4, 1, true), '#b0532f', 0, 1.14, 0, 1, .3, 1, 0, Math.PI / 4]]), c = new T.Color;
  for (const [k, l] of CB) { const m = new T.InstancedMesh(g, VC, l.length); let sx = 0, sz = 0; l.forEach((b, i) => { let L = 0, a = 0, x = 0, z = 0; const n = b.c.length; for (let j = 0; j < n; j++) { const p = b.c[j], q = b.c[(j + 1) % n], d = Math.hypot(q[0] - p[0], q[1] - p[1]); x += p[0] / n; z += p[1] / n; if (d > L) { L = d; a = Math.atan2(q[1] - p[1], q[0] - p[0]); } } _o.position.set(x, 0, z); _o.rotation.set(0, -a, 0); _o.scale.set(Math.min(L, 60), b.h, clamp(b.area / L, 2, 60)); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); m.setColorAt(i, c.set(b.w)); sx += x; sz += z; }); m.computeBoundingSphere(); m.visible = false; scene.add(m); FAR.set(k, { m, x: sx / l.length, z: sz / l.length }); }
}
function stream(x, z, all) {
  if (--farT < 0) { farT = 12; for (const [k, f] of FAR) f.m.visible = !CH.has(k) && Math.hypot(f.x - x, f.z - z) < (HQ ? 2300 : 1300); }
  const R = HQ ? 620 : 400, c = Math.ceil(R / CS), cx = Math.floor(x / CS), cz = Math.floor(z / CS); let best = null, bd = 1e9;
  for (let i = -c; i <= c; i++) for (let j = -c; j <= c; j++) { const d = Math.hypot((cx + i + .5) * CS - x, (cz + j + .5) * CS - z); if (d < R && !CH.has(key((cx + i) * CS + 1, (cz + j) * CS + 1, CS))) { if (all && d < all) makeChunk(cx + i, cz + j); else if (d < bd) { bd = d; best = [cx + i, cz + j]; } } }
  if (best && !all) makeChunk(...best);
  for (const [k, ch] of CH) if (Math.hypot((ch.cx + .5) * CS - x, (ch.cz + .5) * CS - z) > R + 260) dropChunk(k, ch);
}

// Grass around the player and clouds overhead
const grassG = mg([[CON, '#7fae45', 0, .2, 0, .05, .42, .05, .2], [CON, '#97c255', .1, .16, .05, .05, .34, .05, 0, 0, -.35], [CON, '#6c9c3b', -.09, .17, -.04, .05, .36, .05, -.2, 0, .3]]), grass = new T.InstancedMesh(grassG, VC, 900); grass.frustumCulled = false; grass.count = 0; scene.add(grass); let gx = 1e9, gz = 1e9;
function lawn(x, z) { if (Math.hypot(x - gx, z - gz) < 7) return; gx = x; gz = z; let n = 0; const S = 2.2, R = HQ ? 20 : 12, cx = Math.round(x / S), cz = Math.round(z / S); for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const r = seeded((cx + i) * 7349 + (cz + j) * 9151); if (r() < .4 || n >= 900) continue; const px = (cx + i + r()) * S, pz = (cz + j + r()) * S; if (at(px, pz) & 33 || inB(px, pz)) continue; _o.position.set(px, 0, pz); _o.rotation.set(0, r() * 6, 0); _o.scale.setScalar(.7 + r() * 1.1); _o.updateMatrix(); grass.setMatrixAt(n++, _o.matrix); } grass.count = n; grass.instanceMatrix.needsUpdate = true; }
const clouds = new T.InstancedMesh(mg([[ICO, '#fff', 0, 0, 0, 90, 22, 50], [ICO, '#fff', 70, 8, 12, 70, 26, 45], [ICO, '#fff', -75, -3, -8, 65, 18, 40]]), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .8, fog: false, depthWrite: false }), 16); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 900 + i % 5 * 420; _o.position.set(Math.cos(a) * r, 330 + i % 4 * 90, Math.sin(a) * r); _o.rotation.set(0, i, 0); _o.scale.setScalar(.8 + i % 3 * .45); _o.updateMatrix(); clouds.setMatrixAt(i, _o.matrix); } clouds.frustumCulled = false; clouds.renderOrder = -45; scene.add(clouds);

// ---------- ancient sights ----------
function sights() {
  const lathe = (r, h, k) => { const p = [[1.18, 0], [1.18, .03], [1.1, .035], [1.1, .07], [1.02, .075], [1, .1]], dome = k === 'mound' ? .9 : .42; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; p.push([Math.cos(a) * (1 - .1 * Math.sin(a * 2)) + .0001, .1 + Math.sin(a) * dome]); } return new T.LatheGeometry(p.map(q => new T.Vector2(q[0] * r, q[1] * h)), 40); };
  for (const s of SIGHTS) {
    const P = [], w = '#fffdf6', br = '#b06a42'; const spire = (r, h, c, y = .5) => { P.push([BOX, c, 0, h * (y + .05), 0, r * .46, h * .11, r * .46], [CON, c, 0, h * (y + .27), 0, r * .2, h * .36, r * .2], [CON, '#e8b71c', 0, h * (y + .46), 0, r * .05, h * .1, r * .05]); };
    if (s.k === 'white') { P.push([BOX, '#efe6cf', 0, .6, 0, s.r * 2.5, 1.2, s.r * 2.5], [lathe(s.r, s.h), w]); spire(s.r, s.h, w); }
    if (s.k === 'brick') { P.push([BOX, '#c9a27c', 0, .5, 0, s.r * 2.5, 1, s.r * 2.5], [lathe(s.r, s.h * 1.25), br], [BOX, br, 0, s.h * .7, 0, s.r * .4, s.h * .13, s.r * .4], [CYL, '#a25f3b', 0, s.h * .87, 0, s.r * .13, s.h * .24, s.r * .13]); }
    if (s.k === 'mound') P.push([lathe(s.r, s.h, 'mound'), br]);
    if (s.k === 'pillars') { P.push([CYL, '#e6dcc4', 0, .6, 0, s.r * 1.7, 1.2, s.r * 1.7], [lathe(s.r * .85, s.h), w]); spire(s.r * .85, s.h, w); for (const [q, n] of [[1.15, 20], [1.45, 28]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283; P.push([CYL, '#b5aa97', Math.cos(a) * s.r * q, 3, Math.sin(a) * s.r * q, .2, 6, .2]); } }
    if (s.k === 'bodhi') { P.push([BOX, '#e6d6b0', 0, 1, 0, s.r * 1.8, 2, s.r * 1.8], [BOX, '#f2e6c8', 0, 2.8, 0, s.r * 1.1, 1.8, s.r * 1.1], [CYL, '#7a6048', 0, 7, 0, .8, 8, .8, 0, 0, .12]); for (let i = 0; i < 16; i++)P.push([ICO, i % 2 ? '#5c9a3e' : '#4a8634', Math.cos(i * 2.4) * (2 + i * .38), 10.5 + i % 4, Math.sin(i * 2.4) * (2 + i * .38), 3, 2.1, 3]); for (let i = 0; i < 32; i++) { const a = i >> 3, t = (i % 8) / 7 * 2 - 1, q = s.r * .9; P.push([CYL, '#e8b71c', a < 2 ? t * q : (a < 3 ? q : -q), 2.9, a < 2 ? (a ? q : -q) : t * q, .08, 1.8, .08]); } }
    if (s.k === 'rock') { for (let i = 0; i < 9; i++)P.push([ICO, i % 2 ? '#8f8578' : '#7c7368', Math.cos(i * 2.2) * s.r * .55, s.h * .22, Math.sin(i * 2.2) * s.r * .55, s.r * .5, s.h * (.4 + i % 3 * .2), s.r * .45, i, i, 0]); if (s.h > 10) { P.push([SPH, w, 2, s.h * .95, 2, 2.6], [CON, w, 2, s.h * .95 + 3.6, 2, .6, 2.6, .6]); } }
    if (s.k === 'shelter') { for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P.push([CYL, '#d8cdb8', x * 4.5, 2, z * 4.5, .22, 4, .22]); P.push([BOX, '#a5452a', 0, 4.2, 0, 11, .4, 11], [BOX, '#8a8378', 0, .5, 0, 4, 1, 3]); }
    if (P.length) { const m = new T.Mesh(mg(P), VC); m.position.set(s.x, 0, s.z); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); }
    if (s.k === 'stones') { const m = new T.InstancedMesh(mg([[BOX, '#9c9382', 0, 1.9, 0, .45, 3.8, .5]]), VC, 1600); for (let i = 0; i < 1600; i++) { _o.position.set(s.x + (i % 40 - 19.5) * 1.7, 0, s.z + ((i / 40 | 0) - 19.5) * 1.7); _o.rotation.set(Math.sin(i) * .03, 0, Math.cos(i * 3) * .03); _o.scale.set(1, .8 + (i * 7 % 10) / 30, 1); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); } m.castShadow = HQ; m.computeBoundingSphere(); scene.add(m); }
  }
}

// ---------- people ----------
function person(o, scale = 1) {
  const g = new T.Group, body = new T.Group; g.add(body); const S = o.skin, mk = (p, par = body) => { const m = new T.Mesh(mg(p), VC); m.castShadow = true; par.add(m); return m; };
  const fat = o.belly ? 1.5 : o.buff ? 1.2 : 1, H = 1.72;
  const torso = [[CAP, o.top, 0, 1.24, 0, .2 * fat, .2, .15 * (o.belly ? 1.7 : 1)], [SPH, o.low, 0, .93, -.02, .24, .17, .2], [CYL, S, 0, 1.5, 0, .07, .14, .07], [SPH, S, 0, H, 0, .2, .23, .2], [SPH, '#fff', -.08, H + .04, .17, .05, .06, .04], [SPH, '#fff', .08, H + .04, .17, .05, .06, .04], [SPL, '#111', -.075, H + .04, .205, .024], [SPL, '#111', .085, H + .04, .205, .024], [SPH, S, 0, H - .03, .21, .035, .045, .05], [SPH, S, -.2, H, 0, .035, .06, .04], [SPH, S, .2, H, 0, .035, .06, .04], [BOX, '#7c2430', 0, H - .12, .175, .1, .022, .03]];
  if (o.belly) torso.push([SPH, o.top, 0, 1.12, .14, .32, .28, .28]);
  if (o.buff) torso.push([SPH, o.top, -.16, 1.42, .05, .15, .12, .12], [SPH, o.top, .16, 1.42, .05, .15, .12, .12]);
  if (o.cap) torso.push([CYL, o.cap, 0, H + .17, 0, .215, .12, .215], [BOX, o.cap, 0, H + .12, .2, .26, .03, .2]); else if (o.hair) torso.push([SPH, o.hair, 0, H + .07, -.04, .215, .2, .205]);
  if (o.bun) torso.push([SPH, o.hair, 0, H + .1, -.24, .11]); if (o.fem) torso.push([SPH, o.hair, 0, H - .1, -.13, .18, .2, .1]);
  if (o.mous) torso.push([SPH, o.hair || '#111', -.055, H - .075, .2, .07, .024, .03, 0, 0, .3], [SPH, o.hair || '#111', .055, H - .075, .2, .07, .024, .03, 0, 0, -.3]);
  if (o.glass) torso.push([TOR, '#222', -.08, H + .04, .21, .06], [TOR, '#222', .08, H + .04, .21, .06]); if (o.gold) torso.push([TOR, '#f0b400', 0, 1.44, .06, .15, .12, .15, 1.2]);
  mk(torso);
  const butt = mk([[SPH, o.low, -.16, 0, -.14, .25, .25, .27], [SPH, o.low, .16, 0, -.14, .25, .25, .27]]); butt.position.set(0, .93, -.03);
  const limb = (x, y, p) => { const q = new T.Group; q.position.set(x, y, 0); body.add(q); mk(p, q); return q; };
  const leg = s => limb(.11 * s, .88, o.fem ? [[CAP, o.low, 0, -.25, 0, .115, .17, .115], [CAP, S, 0, -.6, 0, .06, .14, .06], [BOX, '#3a2418', 0, -.85, .05, .11, .06, .25]] : [[CAP, o.low, 0, -.28, 0, .105, .2, .105], [CAP, o.sh ? S : o.low, 0, -.6, 0, .075, .15, .075], [BOX, '#3a2418', 0, -.84, .05, .12, .08, .27]]);
  const arm = s => limb((.25 + (fat - 1) * .2) * s, 1.44, [[CAP, o.top, 0, -.1, 0, .07, .07, .07], [CAP, S, 0, -.33, 0, .05, .14, .05], [SPH, S, 0, -.53, 0, .065]]);
  const q = { g, body, butt, ll: leg(-1), lr: leg(1), al: arm(-1), ar: arm(1), ph: rnd(6), bv: 0, by: 0, py: 0, scale, o }; g.scale.setScalar(scale); scene.add(g); return q;
}
// mode: walk, swim, sit, dance, air, slam, lie, bump
function pose(p, sp, dt, mode, t) {
  p.ph += dt * (mode === 'swim' ? 5 : 2.2 + sp * 1.5); const s = Math.sin(p.ph), c = Math.cos(p.ph), b = p.body, A = Math.min(1, sp / 4); let L = [0, 0, 0, 0], R = [0, 0], y = 0, rx = 0, rz = 0, ry = 0, up = .12;
  if (mode === 'walk') { L = [s * .75 * A, -s * .75 * A, -s * .7 * A, s * .7 * A]; y = Math.abs(c) * .05 * A; rx = A * .1 * (sp > 5 ? 1.8 : 1); rz = s * .07 * A; if (sp < .2) { y = Math.sin(t * 2 + p.ph) * .008; L[2] = L[3] = Math.sin(t * 2) * .05; } }
  else if (mode === 'swim') { rx = 1.35; y = .55; L = [s * .5, -s * .5, -2.7 + s * 1.3, -2.7 - s * 1.3]; }
  else if (mode === 'sit') { L = [-1.45, -1.45, -.5, -.5]; y = -.62; }
  else if (mode === 'dance') { const q = t * 7; L = [Math.sin(q) * .3, -Math.sin(q) * .3, -2.4 + Math.sin(q) * .5, -2.4 - Math.sin(q) * .5]; y = Math.abs(Math.sin(q)) * .1; rz = Math.sin(q) * .22; ry = Math.sin(q / 4) * 3; up = .5; p.bv += Math.sin(q * 2) * 5 * dt; }
  else if (mode === 'air') { L = [-.7, .4, -2.2, -2.2]; up = .9; }
  else if (mode === 'glide') { L = [.25 + s * .1, .25 - s * .1, -.3, -.3]; rx = .95; up = 1.5; y = .15; }
  else if (mode === 'charge') { L = [-.9, -.9, .7, .7]; y = -.3; rx = .35; up = .4; }
  else if (mode === 'slam') { L = [-1.7, -1.7, -2.8, -2.8]; rx = -.35; up = .6; }
  else if (mode === 'lie') { rx = -1.5; y = .22; L = [.3, -.2, -2.6, -2.4]; }
  else if (mode === 'bump') { ry = Math.PI; L = [-.4, -.4, -1, -1]; rx = .75; }
  else if (mode === 'ride') { L = [-1.25, -1.25, -1.25, -1.25]; y = -.62; rx = .12; }
  const k = Math.min(1, dt * 16); p.ll.rotation.x += (L[0] - p.ll.rotation.x) * k; p.lr.rotation.x += (L[1] - p.lr.rotation.x) * k; p.al.rotation.x += (L[2] - p.al.rotation.x) * k; p.ar.rotation.x += (L[3] - p.ar.rotation.x) * k; p.al.rotation.z = -up; p.ar.rotation.z = up;
  b.position.y += (y - b.position.y) * k; b.rotation.x += (rx - b.rotation.x) * k; b.rotation.z += (rz - b.rotation.z) * k; b.rotation.y = mode === 'dance' ? ry : b.rotation.y + (ry - b.rotation.y) * k;
  // jelly spring
  const gy = p.g.position.y + b.position.y, a = clamp((gy - p.py) / Math.max(dt, .004), -14, 14); p.py = gy; p.bv += ((-p.by) * 210 - p.bv * 7 - a * 2.2) * dt + Math.abs(s) * A * sp * dt * 1.2 * (s > 0 ? 1 : -1); p.by = clamp(p.by + p.bv * dt, -.3, .3);
  const z = (.68 + BUTT * .62) * (mode === 'glide' ? 1.35 : 1) * (p.o.belly ? 1.3 : 1); p.butt.scale.set(z * (1 - p.by * .7), z * (1 + p.by), z * (1 - p.by * .5)); p.butt.position.y = .93 + p.by * .16; p.butt.position.z = -.03 - (z - 1) * .05; p.butt.rotation.z = Math.sin(p.ph) * .16 * A;
}
const SK = ['#8a5431', '#9c6239', '#74431f', '#b37a4c', '#6f4023'], TP = ['#e8f0f2', '#f05a4f', '#3aa7e0', '#ffc94a', '#67b36b', '#c77ddb', '#f5f0dc', '#ff9a3d', '#2a9d8f'], LW = ['#24406f', '#4a3423', '#7c2b52', '#2f5d3a', '#8f6b2e', '#57457d', '#dfe3e6'];
const randLook = () => { const fem = Math.random() < .5; return { skin: one(SK), top: one(TP), low: one(LW), hair: one(['#17100c', '#2b1a10', '#a9a5a0', '#120c08']), fem, bun: fem && Math.random() < .6, mous: !fem && Math.random() < .5, belly: !fem && Math.random() < .25, glass: Math.random() < .15, cap: !fem && Math.random() < .2 ? one(['#d3202b', '#1a7fc4', '#fff']) : 0 }; };
const cowG = mg([[SPH, '#d9c3a0', 0, 1.05, 0, .42, .42, .85], [SPH, '#c9ae86', -.2, 1.08, -.72, .36, .38, .36], [SPH, '#c9ae86', .2, 1.08, -.72, .36, .38, .36], [SPH, '#d9c3a0', 0, 1.35, .98, .2, .22, .33], [SPH, '#8d7456', 0, 1.28, 1.25, .13, .12, .12], [CON, '#eee', -.15, 1.62, .9, .04, .3, .04, 0, 0, .4], [CON, '#eee', .15, 1.62, .9, .04, .3, .04, 0, 0, -.4], ...[[-.2, .5], [.2, .5], [-.2, -.6], [.2, -.6]].map(p => [CYL, '#c9ae86', p[0], .4, p[1], .08, .8, .08])]);

// ---------- vehicles (front is +z) ----------
const GL = '#2b4352', TY = '#1b1b1d', wheel = (x, z, r, w = .2) => [CYL, TY, x, r, z, r, w, r, 0, 0, Math.PI / 2], W4 = (x, z, r, w) => [wheel(-x, z, r, w), wheel(x, z, r, w), wheel(-x, -z, r, w), wheel(x, -z, r, w)], LAMP = (x, y, z) => [[BOX, '#fff8d0', -x, y, z, .24, .16, .06], [BOX, '#fff8d0', x, y, z, .24, .16, .06]];
const carBody = (c, L, h, top) => [[BOX, c, 0, .62, 0, 1.7, .55, L], [BOX, GL, 0, 1.1, -.15, 1.5, .5, L * top], [BOX, c, 0, 1.38, -.15, 1.44, .1, L * top - .15], ...W4(.76, L * .31, .33), ...LAMP(.58, .7, L / 2), [BOX, '#c11', -.6, .72, -L / 2, .26, .14, .05], [BOX, '#c11', .6, .72, -L / 2, .26, .14, .05], [BOX, '#ddd', 0, .42, L / 2 + .03, 1.5, .14, .08]];
const VT = {
  tuk: { n: 'ත්‍රීවිල්', l: 2.7, w: 1.3, max: 17, acc: 7, turn: 2.6, seat: [0, .62, .25], show: 1, cols: ['#d3202b', '#1a7fc4', '#0f8f6b', '#ffc400'], m: c => [[BOX, c, 0, .6, -.35, 1.3, .5, 1.7], [BOX, c, 0, .62, .75, .8, .55, .55], [BOX, c, 0, .32, .1, 1.2, .12, 2.5], [BOX, '#222', 0, .9, -.75, 1.15, .5, .14], [BOX, '#1c1c1c', 0, 1.82, -.2, 1.32, .12, 2], [BOX, c, 0, 1.15, -1.2, 1.25, .5, .06], [BOX, GL, 0, 1.6, -1.2, 1.1, .36, .05], [BOX, '#ffdd33', 0, .62, -1.22, .5, .16, .04], [BOX, '#f22', -.5, .7, -1.22, .16, .12, .05], [BOX, '#f22', .5, .7, -1.22, .16, .12, .05], [BOX, GL, 0, 1.25, .95, .85, .7, .05, -.25], ...[[-.6, -1.15], [.6, -1.15], [-.5, .75], [.5, .75]].map(p => [BOX, '#1c1c1c', p[0], 1.35, p[1], .06, .95, .06]), wheel(0, 1.02, .25, .16), wheel(-.58, -.75, .27, .16), wheel(.58, -.75, .27, .16), ...LAMP(.26, .72, 1.05)] },
  car: { n: 'කාර්', l: 4, w: 1.75, max: 32, acc: 11, turn: 2, seat: [-.35, .25, .1], cols: ['#e8e8ea', '#b21f2d', '#22577a', '#333', '#c9b458', '#7fb069'], m: c => carBody(c, 4, 1, .55) },
  van: { n: 'වෑන්', l: 4.7, w: 1.9, max: 27, acc: 8, turn: 1.8, seat: [-.4, .55, 1.3], cols: ['#f1efe8', '#9fb8c8', '#d8c08a'], m: c => [[BOX, c, 0, 1.1, 0, 1.85, 1.4, 4.6], [BOX, GL, 0, 1.45, -.1, 1.88, .5, 3.9], [BOX, GL, 0, 1.45, 2.3, 1.6, .55, .06], [BOX, c, 0, 1.9, -.1, 1.75, .12, 4.3], ...W4(.82, 1.45, .36), ...LAMP(.65, .8, 2.32)] },
  bus: { n: 'බස්', l: 9.5, w: 2.5, max: 22, acc: 5, turn: 1.25, seat: [-.7, .9, 3.9], cols: ['#c8202a'], m: c => [[BOX, c, 0, 1.25, 0, 2.5, 1.5, 9.5], [BOX, '#fff3d0', 0, 2.5, 0, 2.5, 1.15, 9.5], [BOX, GL, 0, 2.45, -.1, 2.54, .75, 8.7], [BOX, GL, 0, 2.3, 4.76, 2.2, 1.1, .05], [BOX, '#ffc400', 0, 3.2, 4.72, 1.6, .3, .12], [BOX, c, 0, 3.12, 0, 2.4, .16, 9.3], ...W4(1.1, 2.9, .5, .3), ...LAMP(.95, .95, 4.78)] },
  lorry: { n: 'ලොරි', l: 6.6, w: 2.2, max: 22, acc: 5.5, turn: 1.4, seat: [-.5, .9, 2.3], cols: ['#1f5fa8', '#d98b1f', '#4c8a3d'], m: c => [[BOX, c, 0, 1.4, 2.35, 2.1, 1.7, 1.7], [BOX, GL, 0, 1.75, 3.2, 1.8, .65, .06], [BOX, '#8b6a45', 0, 1.3, -.9, 2.2, .2, 4.6], [BOX, '#a5804f', -1.05, 1.8, -.9, .1, .9, 4.6], [BOX, '#a5804f', 1.05, 1.8, -.9, .1, .9, 4.6], [BOX, '#a5804f', 0, 1.8, -3.2, 2.2, .9, .1], [SPH, '#e0c070', 0, 1.8, -.9, .9, .9, 2], [BOX, '#333', 0, .8, 0, 1, .3, 6], ...W4(.95, 2.2, .45, .28), ...LAMP(.8, .9, 3.22)] },
  bike: { n: 'බයික්', l: 2, w: .8, max: 34, acc: 13, turn: 2.7, seat: [0, .72, -.2], show: 1, cols: ['#d3202b', '#111', '#1a7fc4'], m: c => [wheel(0, .68, .31, .11), wheel(0, -.68, .31, .13), [BOX, c, 0, .72, .22, .28, .26, .6], [BOX, '#222', 0, .76, -.35, .26, .1, .7], [BOX, '#888', 0, .42, 0, .24, .3, .5], [BOX, '#444', 0, .98, .55, .68, .05, .05], [BOX, '#555', 0, .7, .62, .08, .6, .08, -.3], [BOX, '#fff8d0', 0, .86, .7, .16, .16, .08]] },
  cyc: { n: 'බයිසිකල්', l: 1.8, w: .6, max: 10, acc: 4, turn: 3, seat: [0, .78, -.25], show: 1, cols: ['#0f8f6b', '#222'], m: c => [[TOR, TY, 0, .34, .55, .32, .32, .2, 0, Math.PI / 2], [TOR, TY, 0, .34, -.55, .32, .32, .2, 0, Math.PI / 2], [BOX, c, 0, .68, 0, .05, .05, .9], [BOX, c, 0, .5, .1, .05, .05, .9, .5], [BOX, '#222', 0, .86, -.3, .17, .06, .28], [BOX, '#888', 0, .98, .48, .55, .04, .04]] },
  jeep: { n: 'පොලිස් ජීප්', l: 4.2, w: 1.85, max: 31, acc: 12, turn: 2.1, seat: [-.4, .45, .3], cols: ['#243a66'], m: c => [...carBody(c, 4.2, 1, .6), [BOX, '#fff', 0, .66, 0, 1.73, .2, 3], [BOX, '#f33', -.35, 1.52, 0, .4, .16, .24], [BOX, '#39f', .35, 1.52, 0, .4, .16, .24]] }
};
const vgc = {};
function vmesh(t, c) { const k = t + c, g = vgc[k] || (vgc[k] = mg(VT[t].m(c))), m = new T.Mesh(g, VC); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; }
const FL = (c, d) => [[CAP, c, 0, 1.24, 0, .2, .2, .15], [SPH, '#8a5431', 0, 1.72, 0, .2, .23, .2], [SPH, '#17100c', 0, 1.8, -.04, .21, .19, .2], [SPH, d, -.22, .9, -.18, .36, .36, .38], [SPH, d, .22, .9, -.18, .36, .36, .38], [CAP, c, -.42, 1.6, 0, .07, .24, .07, 0, 0, .9], [CAP, c, .42, 1.6, 0, .07, .24, .07, 0, 0, -.9], [CAP, d, -.14, .4, .1, .1, .3, .1, .4], [CAP, d, .14, .4, -.1, .1, .3, .1, -.3]];
const ITEM = { kevum: mg([[CYL, '#8a4b1c', 0, .3, 0, .5, .2, .5], [SPH, '#a86024', 0, .42, 0, .36, .22, .36], [SPH, '#c77b32', 0, .62, 0, .13, .18, .13], [CYL, '#e7c35a', 0, .15, 0, .62, .06, .62]]), ring: mg([[new T.TorusGeometry(2.6, .22, 8, 30), '#ffc41f'], [new T.TorusGeometry(2.25, .07, 6, 30), '#fff3b0']]), bag: mg([[SPH, '#9a6b35', 0, .42, 0, .45, .42, .4], [CON, '#9a6b35', 0, .95, 0, .24, .4, .24], [TOR, '#ffd24a', 0, .8, 0, .2, .2, .3, 1.57], [BOX, '#ffd24a', 0, .45, .39, .22, .26, .04]]), photo: mg([[BOX, '#fff6dd', 0, .6, 0, .8, .95, .04, 0, 0, .15], [BOX, '#9b7a4d', 0, .68, .03, .62, .6, .02, 0, 0, .15], [SPH, '#e0b98a', 0, .72, .05, .13, .17, .02]]), file: mg([[BOX, '#f4e3a1', 0, .5, 0, .8, 1, .12, -.25], [BOX, '#d3202b', 0, .58, .08, .5, .12, .03, -.25], [BOX, '#fff', .04, .55, -.05, .74, .95, .05, -.25]]), valve: mg([[CYL, '#6f7b82', 0, 1, 0, .8, 2, .8], [CYL, '#d0a018', 0, 1.5, 0, .83, .2, .83], [new T.TorusGeometry(.5, .09, 6, 16), '#e0262f', 0, 1.2, .95], [BOX, '#e0262f', 0, 1.2, .95, .95, .09, .09], [BOX, '#e0262f', 0, 1.2, .95, .09, .95, .09]]), float: mg(FL('#ff9a3d', '#3a4f9a')), lotus: mg([...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [SPH, i % 2 ? '#ff7fb5' : '#ffb3d3', Math.cos(i * .785) * .3, .2, Math.sin(i * .785) * .3, .14, .3, .2, 0, -i * .785, -.5]), [SPH, '#ffc400', 0, .2, 0, .15], [CYL, '#3c8f3a', 0, .02, 0, .8, .03, .8]]), oil: mg([[CYL, '#d08a12', 0, .55, 0, .42, 1.1, .42], [CYL, '#7c4a00', 0, .85, 0, .44, .07, .44], [CYL, '#7c4a00', 0, .3, 0, .44, .07, .44]]), fish: mg([[SPH, '#8fd0ff', 0, .35, 0, .18, .25, .6], [CON, '#4c9bd6', 0, .35, -.7, .28, .4, .08, 1.57], [SPL, '#111', .14, .42, .4, .05], [SPL, '#111', -.14, .42, .4, .05]]), paddy: mg([...[0, 1, 2, 3, 4, 5].map(i => [CON, i % 2 ? '#e8c23c' : '#d1a727', Math.cos(i) * .15, .5, Math.sin(i) * .15, .16, 1.1, .16, .2 * Math.cos(i), 0, .2 * Math.sin(i)]), [TOR, '#8b5a22', 0, .45, 0, .27, .27, .27, 1.57]]), box: mg([[BOX, '#b98746', 0, .4, 0, .8, .8, .8], [BOX, '#fff', 0, .4, 0, .82, .82, .2], [BOX, '#d3202b', 0, .82, 0, .35, .04, .1], [BOX, '#d3202b', 0, .82, 0, .1, .04, .35]]) };

// Put the real place's name board on the real building, on the wall that faces the street
function facade(q, r) {
  if (!'shop food stay service health'.includes(q.k) || q.t === 'atm') return; let b = inB(q.x, q.z), bd = 13;
  if (!b) for (const c of new Set([-20, 0, 20].flatMap(i => [-20, 0, 20].flatMap(j => BH.get(key(q.x + i, q.z + j, 40)) || [])))) { const d = Math.hypot(clamp(q.x, c.b[0], c.b[2]) - q.x, clamp(q.z, c.b[1], c.b[3]) - q.z); if (d < bd && c.area > 14) { bd = d; b = c; } } if (!b) return;
  if (q.k === 'shop' || q.k === 'food') { b.front = 1; b.h = Math.max(b.h, 3.9); } b.h = Math.max(b.h, 3.9); let e = -1, best = 1e9; const A = b.c, n = A.length;
  for (let i = 0; i < n; i++) { const p = A[i], s = A[(i + 1) % n], l = Math.hypot(s[0] - p[0], s[1] - p[1]); if (l < 2.6) continue; const nx = (s[1] - p[1]) / l, nz = -(s[0] - p[0]) / l, x = (p[0] + s[0]) / 2, z = (p[1] + s[1]) / 2; if (inB(x + nx * 1.2, z + nz * 1.2)) continue; const d = Math.hypot(x - r.x, z - r.z) - Math.min(l, 12) * .4; if (d < best) { best = d; e = i; } } if (e < 0) return;
  const p = A[e], s = A[(e + 1) % n], l = Math.hypot(s[0] - p[0], s[1] - p[1]), nx = (s[1] - p[1]) / l, nz = -(s[0] - p[0]) / l, cap = Math.max(1, Math.floor(l / 5.4)), u = b.sg || (b.sg = {}), k = u[e] = (u[e] || 0) + 1, t = ((k - 1) % cap + .5) / cap, w = Math.min(5.2, l / cap * .94), y = 3.75 + Math.floor((k - 1) / cap) * 1.5; b.h = Math.max(b.h, y + .8);
  const x = lerp(p[0], s[0], t), z = lerp(p[1], s[1], t); q.f = { x: x + nx * .2, y, z: z + nz * .2, a: Math.atan2(nx, nz), w }; q.sx = x + nx * 1.5; q.sz = z + nz * 1.5;
}

async function loadWorld(prog) {
  let dn = 0; const get = async f => { const r = await fetch(f); if (!r.ok) throw Error(f); const rd = r.body.getReader(), ch = []; for (; ;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); dn += value.length; prog(Math.min(80, dn / 1270000 * 80)); } return JSON.parse(await new Blob(ch).text()); }, tick = p => { prog(p); return new Promise(r => setTimeout(r, 15)); };
  const [a, l, p, b] = await Promise.all(['areas.json', 'lines.json', 'places.json', 'buildings.json'].map(get));
  AR = a.map(([k, , ...r]) => ({ k, r: r.map(q => dec(q, 0)) })); LN = l.map(q => ({ k: q[0], n: q[1], c: dec(q, 2) })); await tick(83);
  for (const q of LN) if (q.k < 7) { let o = 0; for (let i = 1; i < q.c.length; i++) { const s = { a: q.c[i - 1], b: q.c[i], k: q.k, n: q.n, o }, d = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); if (d < .05) continue; o += d; const ks = new Set; for (let t = 0; t <= d; t += 20) ks.add(key(lerp(s.a[0], s.b[0], t / d), lerp(s.a[1], s.b[1], t / d), 50)); ks.add(key(...s.b, 50)); for (const k of ks) hash(SEG, k, s); } }
  graph(LN.filter(q => q.k < 6), Nn, Ge); for (const i of biggest(Ge)) hash(NH, key(...Nn[i], 100), i); graph(LN.filter(q => q.k === 7), Rn, Rg); masks(); await tick(88);
  const R = seeded(7); for (const q of b) { const c = dec(q, 1); let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const v of c) { x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); z0 = Math.min(z0, v[1]); z1 = Math.max(z1, v[1]); } const B = { k: q[0], c, b: [x0, z0, x1, z1] }, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; building(B, R); if (B.area > 9000 || SIGHTS.some(s => Math.hypot(s.x - mx, s.z - mz) < s.r * 1.5)) continue; BL.push(B); hash(CB, key(mx, mz, CS), B); for (let i = Math.floor((x0 - 3) / 40); i <= Math.floor((x1 + 3) / 40); i++) for (let j = Math.floor((z0 - 3) / 40); j <= Math.floor((z1 + 3) / 40); j++) hash(BH, i * 4096 + j, B); }
  await tick(92);
  PLACES = p.map(([n, k, t, x, y, s]) => ({ n, k, t, x: x / 10, z: y / 10, si: s || TYPE[t] || KIND[k] })); for (const q of PLACES) { const r = nearRoad(q.x, q.z); if (!r || r.d > 55 || q.t === 'car park' || q.t === 'toilets') continue; const s = (q.x - r.x) * -r.dz + (q.z - r.z) * r.dx > 0 ? 1 : -1; let o = HW[r.k] + 1.3; q.sx = r.x - r.dz * o * s; q.sz = r.z + r.dx * o * s; if (inB(q.sx, q.sz) || isWater(q.sx, q.sz)) { q.sx = r.x + r.dz * o * s; q.sz = r.z - r.dx * o * s; } q.sa = Math.atan2(r.dx, r.dz); facade(q, r); hash(PB, key(q.sx, q.sz, CS), q); }
  farCity();
  ground(); await tick(96); sights(); try { await Promise.race([document.fonts.load('800 60px "Gemunu Libre"', 'අනු'), new Promise(r => setTimeout(r, 2500))]); } catch (e) { } await tick(99);
}

// ---------- weather: rain, birds ----------
const RN = touch ? 420 : 900, rainP = new Float32Array(RN * 6), rainO = Array.from({ length: RN }, () => [rnd(-22, 22), rnd(26), rnd(-22, 22)]), rainG = new T.BufferGeometry; rainG.setAttribute('position', new T.BufferAttribute(rainP, 3));
const rain = new T.LineSegments(rainG, new T.LineBasicMaterial({ color: '#cfe4f2', transparent: true, opacity: .42, fog: false })); rain.frustumCulled = false; rain.visible = false; scene.add(rain);
function rainFall(dt, k, wind) { rain.visible = k > .03; if (!rain.visible) return; rain.geometry.setDrawRange(0, Math.floor(RN * k) * 2); const c = cam.position; for (let i = 0; i < RN * k; i++) { const o = rainO[i]; o[1] -= dt * 27; if (o[1] < -4) { o[1] = 22; o[0] = rnd(-22, 22); o[2] = rnd(-22, 22); } const x = c.x + o[0] + o[1] * wind * .3, y = c.y + o[1] - 9, z = c.z + o[2]; rainP.set([x, y, z, x + wind * .16, y + .55, z], i * 6); } rainG.attributes.position.needsUpdate = true; }
const birds = new T.InstancedMesh(mg([[SPH, '#fff', 0, 0, 0, .12, .1, .4], [CON, '#f0a020', 0, 0, .5, .05, .25, .05, 1.57], [BOX, '#fff', -.45, .1, 0, .9, .03, .3, 0, 0, -.25], [BOX, '#fff', .45, .1, 0, .9, .03, .3, 0, 0, .25]]), VC, 16); birds.frustumCulled = false; scene.add(birds);
function fly(t, x, z) { for (let i = 0; i < 16; i++) { const a = t * .16 + i * .13 + (i > 8 ? 2.6 : 0), r = 55 + i % 4 * 5 + (i > 8 ? 40 : 0); _o.position.set(x + Math.cos(a) * r, 24 + i % 3 * 2 + (i > 8 ? 12 : 0) + Math.sin(t + i) * .6, z + Math.sin(a) * r); _o.rotation.set(0, -a, Math.sin(t * .7 + i) * .2); _o.scale.set(1, .6 + Math.sin(t * 9 + i * 2) * 1.9, 1); _o.updateMatrix(); birds.setMatrixAt(i, _o.matrix); } birds.instanceMatrix.needsUpdate = true; }
// wet 0..1, mood: 1 green season, 2 golden oil
const _t = new T.Color; function tintGround(wet, green, gold) { for (const q of GM) { _t.copy(q.c); if (q.road) _t.multiplyScalar(1 - wet * .42); else { _t.r *= 1 - green * .3 - wet * .16 + gold * .12; _t.g *= 1 + green * .04 - wet * .08; _t.b *= 1 - green * .22 - wet * .05 - gold * .35; } q.m.color.copy(_t); } }
