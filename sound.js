// Real recorded sounds, engines that follow the speed, and the dubbed voices
const SND = (() => {
  let ac = null, out = null, vo = null, ana = null; const buf = {}, wait = {}, loops = {}; let on = true, ear = { x: 0, z: 0, yaw: 0 };
  // audio/<pack>.mp3 holds many short mp3 clips one after the other; audio/index.json says where each one starts
  const packs = {}; let idx = null; const pack = k => packs[k] || (packs[k] = fetch('audio/' + k + '.mp3').then(r => { if (!r.ok) throw Error(k); return r.arrayBuffer(); }).catch(e => { delete packs[k]; throw e; }));
  const load = n => buf[n] ? Promise.resolve(buf[n]) : wait[n] || (wait[n] = (idx || (idx = fetch('audio/index.json').then(r => r.json()))).then(x => { const q = x[n]; if (!q) throw Error(n); return pack(q[0]).then(b => b.slice(q[1], q[1] + q[2])); }).then(b => ac.decodeAudioData(b)).then(b => { buf[n] = b; delete wait[n]; return b; }).catch(e => { delete wait[n]; return null; }));
  const src = (b, v, rate, dest, loop) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = !!loop; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(dest); s.start(); return { s, g }; };
  const pan = (o, v) => { const dx = o.x - ear.x, dz = o.z - ear.z, d = Math.hypot(dx, dz), p = ac.createStereoPanner ? ac.createStereoPanner() : null; if (p) { p.pan.value = clamp(-(dx * Math.cos(ear.yaw) - dz * Math.sin(ear.yaw)) / (d + 3), -.85, .85); p.connect(out); } return [v / (1 + d * d / 90), p || out]; };
  let cur = null, lv = new Uint8Array(256), tk = 0;
  return {
    init(a, o) { ac = a; out = o; vo = a.createGain(); vo.gain.value = 2; ana = a.createAnalyser(); ana.fftSize = 512; vo.connect(ana); ana.connect(a.destination); for (const n of ['tuk', 'car', 'boing', 'tukhorn', 'bushorn', 'town', 'n_day', 'n_bike', 'n_diesel', 'dog', 'crow']) load(n); },
    set on(v) { on = v; if (!v) this.hush(); }, get on() { return on; }, ear(x, z, y) { ear.x = x; ear.z = z; ear.yaw = y; },
    play(n, v = .5, rate = 1) { if (!ac || !on) return; load(n).then(b => b && on && src(b, v, rate, out)); },
    at(n, o, v = .5, rate = 1) { if (!ac || !on || !n) return; const d = Math.hypot(o.x - ear.x, o.z - ear.z); if (d > 70) return; load(n).then(b => { if (!b || !on) return; const [g, t] = pan(o, v); src(b, g, rate, t); }); },
    // a sound that keeps going: give its volume and speed every frame
    loop(id, n, v, rate = 1) { if (!ac) return; let l = loops[id]; if (l && l.n !== n) { l.s.stop(); l.g.disconnect(); delete loops[id]; l = null; } if (!on) v = 0; if (!l) { if (v < .004 || !n) return; const b = buf[n]; if (!b) { load(n); return; } l = loops[id] = src(b, 0, rate, out, 1); l.n = n; } l.g.gain.setTargetAtTime(v, ac.currentTime, .08); l.s.playbackRate.setTargetAtTime(rate, ac.currentTime, .09); if (v < .002 && l.g.gain.value < .003) { l.s.stop(); delete loops[id]; } },
    // dubbed line; who speaks moves the mouth with level()
    say(id, { rate = 1, phone = 0, v = 1, end } = {}) { this.hush(); if (!ac || !on) return false; const k = ++tk; load(id).then(b => { if (!b || k !== tk || !on) return; let d = vo; if (phone) { const h = ac.createBiquadFilter(), l = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 480; l.type = 'lowpass'; l.frequency.value = 2900; h.connect(l).connect(vo); d = h; } cur = src(b, v, rate, d); cur.s.onended = () => { if (k === tk) { cur = null; end && end(); } }; }); return true; },
    ready(id) { if (ac) load(id); }, hush() { tk++; if (cur) { try { cur.s.stop(); } catch (e) { } cur = null; } }, get talking() { return !!cur; },
    level() { if (!cur || !ana) return 0; ana.getByteTimeDomainData(lv); let m = 0; for (let i = 0; i < 256; i += 2) m = Math.max(m, Math.abs(lv[i] - 128)); return clamp((m - 4) / 110, 0, 1); }
  };
})();
