import { makeScene, at, name } from './scene.js';
const $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), span = (p, a, b) => clamp((p - a) / (b - a));
const tap = matchMedia('(pointer:coarse)').matches ? ['Tap', 'tap'] : ['Click', 'click'];
const phone = () => innerWidth <= 760 || innerWidth / innerHeight < 1.25;

/* ---- page parts that need no 3D ---- */
if (tap[0] === 'Tap') $('hint').textContent = `You’re ivory. Tap a piece, then tap where it goes.`;
$('words').innerHTML = $('words').textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
const words = [...$('words').children], shots = [...document.querySelectorAll('.win img')];
const caps = [['My AI tutor for Mac and web', 'I designed it and built it with AI coding tools. It remembers your goals and suggests what to study next.'], ['It draws the lesson', 'Ask about anything. It explains step by step on a whiteboard, with a voice and a quick check at the end.'], ['It points at your screen', 'Select code, a PDF or an error on your Mac. It marks exactly where to look and never clicks for you.']];
$('year').innerHTML = [0, 1, 2, 3].map(() => `<i><span>${[...'0123456789'].map(d => `<b>${d}</b>`).join('')}</span></i>`).join('');
const YEARS = [2021, 2022, 2023, 2024, 2025, 2026, 2029], evs = [...$('evs').children]; let yr = -1;
const setYear = k => { if (k === yr) return; yr = k; [...String(YEARS[k])].forEach((d, i) => $('year').children[i].firstChild.style.transform = `translateY(-${d}em)`); evs.forEach((e, i) => e.classList.toggle('on', i === k)) }; setYear(0);

$('copy').onclick = () => navigator.clipboard.writeText('tohiratabayev7@gmail.com').then(() => $('said').textContent = 'Email copied', () => $('said').textContent = 'Copy didn’t work. Select the address above.');
if (!still) new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.disconnect(); const t0 = performance.now(), f = n => { const q = clamp((n - t0) / 1600); $('count').textContent = Math.round(300 * (1 - (1 - q) ** 4)) + 'K'; if (q < 1) requestAnimationFrame(f) }; requestAnimationFrame(f) }), { threshold: .5 }).observe($('count'));

/* ---- scroll state ---- */
const secs = [...document.querySelectorAll('[data-s]')].map(e => ({ e, k: e.dataset.s, r: {}, in: 0 })), solids = [...document.querySelectorAll('.solid')].map(e => ({ e, r: {} })), P = {}, cards = [...document.querySelectorAll('.card')], nav = document.querySelector('nav');
const lede = $('lede');
let vh = innerHeight;
// Positions are measured once per layout, not on every frame.
const touch = matchMedia('(pointer:coarse)').matches;
const measure = () => { vh = document.querySelector('.say .pin').offsetHeight || innerHeight; for (const s of [...secs, ...solids]) { const r = s.e.getBoundingClientRect(); s.t = r.top + scrollY; s.h = r.height } };
const scrollUI = y => {
  for (const s of secs) { s.r = { top: s.t - y, height: s.h }; P[s.k] = clamp(-s.r.top / Math.max(1, s.h - vh)); s.in = clamp((vh - s.r.top) / vh) }
  for (const s of solids) s.r = { top: s.t - y, bottom: s.t - y + s.h };
  const h = -secs[0].r.top / vh; $('name').style.transform = still ? '' : `translateY(${h * 10}vh)`; $('me').style.transform = `translateX(-49%)` + (still ? '' : ` translateY(${h * 5}vh) scale(${1 + clamp(h, 0, 2) * .07})`); lede.style.opacity = clamp(1 - h * 2.4); secs[0].e.style.setProperty('--h', clamp(1 - h * 1.6));
  words.forEach((w, i) => w.style.setProperty('--o', still ? 1 : .16 + .84 * clamp(P.say * 1.45 * words.length - i)));
  const g = ease(span(P.portal, .06, .42)), v = phone(); const z = mix(v ? .46 : .25, 1, g); $('win').style.transform = `scale(${z})`; $('win').style.borderRadius = `${mix(16, 0, g) / z}px`;
  const sh = v ? 0 : g * 42; $('tl').style.transform = v ? `translateY(${-g * 40}vh)` : `translateX(${-sh}vw)`; $('tr').style.transform = v ? `translateY(${g * 40}vh)` : `translateX(${sh}vw)`;
  const k = P.portal < .6 ? 0 : P.portal < .8 ? 1 : 2; shots.forEach((s, i) => s.style.opacity = i === k ? 1 : 0); if ($('ct').textContent !== caps[k][0]) { $('ct').textContent = caps[k][0]; $('cp').textContent = caps[k][1] }
  const made = solids[0].r, ct = solids[1].r.top;
  if (made.top < vh && made.bottom > 0) cards.forEach((c, i) => { const n = cards[i + 1]; if (!n || still || innerWidth <= 860) { c.style.transform = ''; return } const q = clamp(1 - (n.getBoundingClientRect().top - 90) / (vh * .8)); c.style.transform = `scale(${1 - q * .06})` });
  $('track').style.transform = `translateX(${-ease3(P.jobs) * 200}vw)`; setYear(Math.min(6, Math.floor(P.story * 7.001)));
  const light = made.top < 36 && made.bottom > 36; nav.style.color = light ? 'var(--k)' : '';
  nav.classList.toggle('off', ct > 40 && ct < vh * .95 || ct < -40 || light && (phone() ? made.top < -60 : made.bottom < vh - 10));
};
// Three stops with a pause on each
const ease3 = p => p < .5 ? ease(span(p, .14, .4)) / 2 : .5 + ease(span(p, .6, .86)) / 2;
// Follow the scroll with a little inertia, once per frame. Mouse wheels jump in steps; this glides between them.
let sy = scrollY, shown = -1, clock = 0; measure(); scrollUI(sy);
const relayout = () => { measure(); shown = -1 }; addEventListener('resize', relayout); new ResizeObserver(relayout).observe(document.querySelector('main')); document.fonts.ready.then(relayout);
const glide = now => { requestAnimationFrame(glide); const dt = Math.min(.05, (now - clock) / 1000); clock = now; const d = scrollY - sy; sy = still || touch || Math.abs(d) < .3 || Math.abs(d) > vh * 2 ? scrollY : sy + d * (1 - Math.exp(-dt * 13)); if (Math.abs(sy - shown) > .05) { shown = sy; scrollUI(sy) } };
requestAnimationFrame(glide); shots.forEach(i => i.decode?.().catch(() => {}));

/* ---- the chess set ---- */
const small = Math.min(innerWidth, innerHeight) < 700; let S; try { S = makeScene($('c'), small) } catch (e) { console.log('3D is not available', e) }
if (S) {
  const { T, gl, scene, cam, key, rim, hand, pieces, trail, dots } = S, all = Object.values(pieces), F = 'abcdefgh';
  const start = {}; for (const g of all) { const d = g.userData, f = d.id.slice(-1), pw = d.kind === 'P'; start[d.id] = f + (d.col === 'w' ? (pw ? 2 : 1) : (pw ? 7 : 8)) }
  const puzzle = () => ({ we: 'g1', wa: 'e1', wpf: 'f2', wpg: 'g2', wph: 'h2', re: 'g8', rpf: 'f7', rpg: 'g7', rph: 'h7', ra: 'b2', rpb: 'b6', wpa: 'a2' });
  let pz = puzzle(), solved = 0, pick = null, legal = [], fall = 0;
  const RANK = 4, pose = {
    hero: p => phone() ? [[0, 1.5, 13.5 - p * 2], [0, mix(3.5, 3, p), 3.5], 27] : [[mix(0, .9, p), mix(1.5, 1.4, p), mix(11.5, 10, p)], [0, mix(2.72, 2.35, p), 3.5], 27],
    say: p => [[mix(-7.6, -6.4, p), mix(2.6, 1.5, p), mix(3.4, .4, p)], [mix(.2, 0, p), .5, mix(1.2, .5, p)], phone() ? 46 : 32],
    portal: p => [[mix(-2.6, -1.9, p), 1.55, mix(7.2, 6.4, p)], [-.45, 1.05, 3.5], phone() ? 40 : 30],
    jobs: p => [[0, 1.5, 7.4], [0, phone() ? 2.15 : 1.62, 0], phone() ? 40 : 30],
    story: p => phone() ? [[-3.6, 9.5, 12.5], [.3, -.35, -.4], 41] : [[mix(-7.2, -6, p), mix(4.6, 5.2, p), mix(8.2, 6.8, p)], [-1.75, .7, -.4], 38],
    play: p => phone() ? [[0, 19, 13], [0, 0, .9], Math.atan(Math.max(.235 / cam.aspect, .32)) * 360 / Math.PI] : [[-1.6, 11.2, 9.2], [-1.6, 0, -.05], 35],
  };
  const setups = { hero: 'full', say: 'full', portal: 'full', jobs: 'rook', story: 'pawn', play: 'puzzle' };
  const differs = (a, b) => a.length !== b.length || a.some((v, i) => Math.abs(v - b[i]) > 1e-4);
  const eye = new T.Vector3(...pose.hero(0)[0]), look = new T.Vector3(...pose.hero(0)[1]); let fov = 27, mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1 }, { passive: true });
  const target = (g, mode) => { // where a piece belongs right now: [x, y, z] or null when it is off the board
    const id = g.userData.id;
    if (mode === 'full') { const [x, z] = at(start[id]); return [x, 0, z] }
    if (mode === 'rook') return id === 'wh' ? [mix(-3.5, 3.5, ease3(P.jobs)) * (phone() ? Math.min(.24, .42 * innerWidth / innerHeight) : .57), 0, 1.2] : null;
    if (mode === 'pawn') { const q = P.story * 7, n = Math.min(6, Math.floor(q)), f = n < 6 ? ease(span(q - n, .72, 1)) : 0, r = Math.min(6, n + f), queen = P.story > .9; if (id === (queen ? 'wd' : 'wpe')) return [.5, Math.sin(f * Math.PI) * .22, 2.5 - r]; return null }
    const s = pz[id]; if (!s) return null; const [x, z] = at(s); return [x, 0, z];
  };
  let mode = 'full', t0 = 0; all.forEach((g, i) => { const [x, y, z] = target(g, 'full'); g.position.set(x, still ? 0 : 5 + i * .16, z); g.userData.v = 0 });
  const place = (dt, now) => { for (const g of all) { const p = target(g, mode), d = g.userData; if (!p) { if (g.position.y < 9) { g.position.y += dt * (6 + g.position.y * 5); d.off = 1 } g.visible = g.position.y < 8.5; continue }
    g.visible = true; if (d.off) { g.position.set(p[0], 7 + Math.abs(p[0]) * .4, p[2]); d.off = 0; d.v = 0 }
    if (mode === 'rook' || mode === 'pawn') { g.position.x = p[0]; g.position.z = p[2] } else { const a = 1 - Math.exp(-dt * 9), dx = p[0] - g.position.x, dz = p[2] - g.position.z; g.position.x += dx * a; g.position.z += dz * a }
    if (mode === 'pawn' && g.position.y < .4) { g.position.y = p[1]; d.v = 0 } else if (g.position.y > p[1] || d.v > 0) { d.v -= dt * 22; g.position.y += d.v * dt; if (g.position.y <= p[1]) { g.position.y = p[1]; d.v = d.v < -3 ? -d.v * .16 : 0 } }
    const lift = pick === d.id && mode === 'puzzle' ? .16 : 0; if (lift || d.lift) { d.lift = mix(d.lift || 0, lift, .2); g.position.y = d.lift < .004 ? 0 : d.lift; if (d.lift < .004) d.lift = 0 }
    const k = d.id === 're' && solved ? 1 : 0; if (d.id === 're') { fall = still ? k : mix(fall, k, 1 - Math.exp(-dt * 4)); g.rotation.z = -fall * 1.5; if (fall > .01) g.position.y = Math.sin(fall * 1.5) * .36 } } };

  // Mate in one: rook, king and pawn moves are enough here.
  const occ = () => Object.fromEntries(Object.entries(pz).map(([i, s]) => [s, i])), sq = (f, r) => f >= 0 && f < 8 && r > 0 && r < 9 ? F[f] + r : null;
  const moves = id => { const s = pz[id], f = F.indexOf(s[0]), r = +s[1], o = occ(), out = [], ok = t => t && (!o[t] || o[t][0] === 'r'), k = pieces[id].userData.kind;
    if (k === 'R') for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let n = 1; n < 8; n++) { const t = sq(f + a * n, r + b * n); if (!ok(t)) break; out.push(t); if (o[t]) break }
    if (k === 'K') for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const t = sq(f + a, r + b); if ((a || b) && ok(t) && t[1] !== '2') out.push(t) }
    if (k === 'P') { const t = sq(f, r + 1); if (!o[t]) { out.push(t); const u = sq(f, r + 2); if (r === 2 && !o[u]) out.push(u) } } return out };
  const go = (id, to) => { const from = pz[id]; pz[id] = to; pick = null; legal = []; if (id === 'wa' && to === 'e8') { solved = 1; $('hint').textContent = 'Checkmate. The red king can’t escape, because his own pawns block him.'; $('solve').textContent = 'Play again' } else { $('hint').textContent = 'Not mate. The red king is still safe. Try again.'; setTimeout(() => { if (!solved) pz = puzzle() }, 900) } };
  $('solve').onclick = e => { e.stopPropagation(); if (solved) { solved = 0; pz = puzzle(); $('hint').textContent = `You’re ivory. ${tap[0]} a piece, then ${tap[1]} where it goes.`; $('solve').textContent = 'Show me' } else { pz = puzzle(); go('wa', 'e8') } };
  const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();
  const aim = e => { ray.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / $('c').clientHeight * 2), cam); const m = ray.intersectObjects(all.filter(g => g.visible), true)[0]; if (m) { let g = m.object; while (!g.userData.id) g = g.parent; if (pz[g.userData.id]) return pz[g.userData.id] } if (!ray.ray.intersectPlane(plane, hit) || Math.abs(hit.x) > 4 || Math.abs(hit.z) > 4) return null; return name(clamp(Math.floor(hit.x) + .5, -3.5, 3.5), clamp(Math.floor(hit.z) + .5, -3.5, 3.5)) };
  $('board').addEventListener('click', e => { if (solved || e.target.closest('a,button')) return; const s = aim(e), id = s && occ()[s]; if (pick && legal.includes(s)) return go(pick, s); if (id && id[0] === 'w') { pick = id; legal = moves(id); $('hint').textContent = `Now ${tap[1]} one of the lit squares.` } else { pick = null; legal = []; $('hint').textContent = `You’re ivory. ${tap[0]} a piece, then ${tap[1]} where it goes.` } });

  let W = 0, Hh = 0, ratio = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.6), slow = 0, count = 0, seen = [], cast = []; const size = () => { const c = $('c'); W = c.clientWidth; Hh = c.clientHeight; gl.setPixelRatio(ratio); gl.setSize(W, Hh, false); cam.aspect = W / Hh; seen = [] }; new ResizeObserver(size).observe($('c')); size();
  const A = new T.Vector3(), B = new T.Vector3(); let last = 0;
  const frame = now => {
    requestAnimationFrame(frame); if (!t0) { t0 = now; last = now } const raw = Math.min(.1, (now - last) / 1000), dt = Math.min(.05, raw); last = now;
    // Skip drawing while an opaque section fills the screen
    if (solids.some(s => s.r.top <= 0 && s.r.bottom >= vh) || P.portal > .45 && P.portal < 1) return;
    let i = 0; secs.forEach((s, j) => { if (s.in > 0) i = j }); const c = secs[i], prev = secs[Math.max(0, i - 1)], b = c.k === 'jobs' ? 1 : ease(c.in), a = pose[prev.k](P[prev.k]), z = pose[c.k](P[c.k]);
    const m = setups[c.in > .35 || !i ? c.k : prev.k]; if (m !== mode) { mode = m; pick = null; legal = [] }
    A.set(...a[0]).lerp(B.set(...z[0]), b); const q = still ? 1 : 1 - Math.exp(-dt * 7), jump = A.distanceTo(eye) > 9 ? 1 : q; eye.lerp(A, jump); A.set(...a[1]).lerp(B.set(...z[1]), b); look.lerp(A, jump); fov = mix(fov, mix(a[2], z[2], b), jump);
    mx += (tx - mx) * q * .5; my += (ty - my) * q * .5; const w = still ? 0 : mode === 'puzzle' ? .1 : .32; cam.position.set(eye.x + mx * w, Math.max(.35, eye.y - my * w * .5), eye.z); cam.fov = phone() ? fov : Math.atan(Math.tan(fov * Math.PI / 360) * Math.max(1, 1.62 / cam.aspect)) * 360 / Math.PI; cam.lookAt(look); cam.updateProjectionMatrix();
    const dim = c.k === 'portal' ? mix(1, .34, c.in) : prev.k === 'portal' && c.in < .3 ? .34 : 1, on = dim * (still ? 1 : ease(clamp((now - t0 - 250) / 1500))); scene.environmentIntensity = .75 * on; key.intensity = 235 * on; rim.intensity = 45 * on;
    const lx = mode === 'rook' ? 1 : 0; key.target.position.set(lx, 0, mode === 'full' ? 1.6 : 0); hand.position.set(mx * 4 + look.x, 1.7 - my, look.z + 2.2); hand.intensity = still ? 0 : 5 * on;
    place(dt, now);
    trail.forEach((t, n) => { const o = mode === 'pawn' && n <= P.story * 7 - .3 ? .62 : 0; t.position.x = .5; t.position.z = 2.5 - n; t.material.opacity = mix(t.material.opacity, o, .12) });
    dots.forEach((t, n) => { const s = mode === 'puzzle' && legal[n]; if (s) { const [x, y] = at(s); t.position.x = x; t.position.z = y } t.material.opacity = s ? .42 : 0 });
    // Draw only when something moved, and redo shadows only when a piece did.
    const ps = [mode === 'full' ? 1 : lx]; for (const g of all) if (g.visible) ps.push(g.position.x, g.position.y, g.position.z, g.rotation.z);
    const moved = differs(ps, cast); if (moved) { cast = ps; gl.shadowMap.needsUpdate = true }
    const st = [...cam.position.toArray(), look.x, look.y, look.z, cam.fov, mx, my, on]; for (const t of trail) st.push(t.material.opacity); for (const t of dots) st.push(t.material.opacity, t.position.x, t.position.z);
    if (moved || differs(st, seen)) { seen = st; gl.render(scene, cam) }
    // If this device can't keep up, lower the resolution a step.
    slow = mix(slow, raw, .04); if (++count > 90 && slow > .021 && ratio > 1) { ratio = Math.max(1, ratio * .85); count = 0; slow = 0; size() }
  };
  // Prepare every shader, texture and shape before the lights come up, so nothing stalls mid-scroll.
  gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true; $('c').style.opacity = 0;
  const meshes = []; scene.traverse(o => { if (o.isMesh) { meshes.push(o); o.frustumCulled = false } }); cam.position.copy(eye); cam.lookAt(look); cam.updateProjectionMatrix();
  const begin = () => { gl.shadowMap.needsUpdate = true; gl.render(scene, cam); for (const m of meshes) m.frustumCulled = true; $('c').style.opacity = 1; requestAnimationFrame(frame) };
  (gl.compileAsync ? gl.compileAsync(scene, cam) : Promise.resolve()).then(begin, begin);
}
