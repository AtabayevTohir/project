// The 3D chess set. Everything is modelled in code: no downloaded assets.
import * as T from './three.js';

const FILES = 'abcdefgh';
export const at = s => [FILES.indexOf(s[0]) - 3.5, 3.5 - (+s[1] - 1)]; // "e4" -> x, z
export const name = (x, z) => FILES[Math.round(x + 3.5)] + (Math.round(3.5 - z) + 1);

export function makeScene(canvas, small) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60);

  // Soft studio reflections: a dark room with three light panels.
  const room = new T.Scene(), panel = (c, i, w, h, p) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); room.add(m) };
  room.background = new T.Color('#070605'); panel('#fff1dc', 9, 5, 2.2, [4, 7, 3]); panel('#ffeedd', 3, 1.2, 7, [-8, 3, -4]); panel('#ffd9b0', 2.4, 2, 5, [8, 2, 5]);
  const pm = new T.PMREMGenerator(gl); scene.environment = pm.fromScene(room, .03).texture; scene.environmentIntensity = .8;

  const key = new T.SpotLight('#ffe9cc', 0, 34, .5, .75, 1.4); key.position.set(4.5, 11, 5.5); key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .03; key.shadow.radius = 8; scene.add(key, key.target);
  const rim = new T.SpotLight('#ffdcb8', 0, 30, .7, 1, 1.4); rim.position.set(-7, 7, -9); scene.add(rim, rim.target);
  const hand = new T.PointLight('#ffb27a', 0, 7, 1.6); scene.add(hand);

  // Wood, drawn once: long soft grain lines on each square.
  const wood = (size, paint) => { const c = document.createElement('canvas'); c.width = c.height = size; paint(c.getContext('2d'), size); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t };
  const grain = (x, X, Y, w, h, base, dark, light) => { x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.fillStyle = base; x.fillRect(X, Y, w, h); let s = X * 7 + Y * 13 + 1; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const u = X + r() * w, b = (r() - .5) * w * .22; x.strokeStyle = r() < .6 ? dark : light; x.globalAlpha = .05 + r() * .16; x.lineWidth = .6 + r() * 2.6; x.beginPath(); x.moveTo(u, Y); x.bezierCurveTo(u + b, Y + h * .3, u - b, Y + h * .7, u + b * .4, Y + h); x.stroke() } x.restore() };
  const S = small ? 1024 : 2048, q = S / 8;
  const top = wood(S, x => { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) (i + j) % 2 ? grain(x, i * q, j * q, q, q, '#2a1812', '#0d0605', '#54301f') : grain(x, i * q, j * q, q, q, '#c9a676', '#8a6236', '#ecd3a6'); x.strokeStyle = '#120a07'; x.globalAlpha = .8; x.lineWidth = S / 700; for (let i = 0; i <= 8; i++) { x.strokeRect(i * q, 0, 0, S); x.strokeRect(0, i * q, S, 0) } });
  const edge = wood(512, x => grain(x, 0, 0, 512, 512, '#24130d', '#080303', '#4a2a1b'));
  const board = new T.Mesh(new T.PlaneGeometry(8, 8), new T.MeshPhysicalMaterial({ map: top, roughness: .62, clearcoat: .22, clearcoatRoughness: .45 }));
  board.rotation.x = -Math.PI / 2; board.receiveShadow = true; scene.add(board);
  const fr = new T.Shape(); fr.moveTo(-4.7, -4.7); fr.lineTo(4.7, -4.7); fr.lineTo(4.7, 4.7); fr.lineTo(-4.7, 4.7); const ho = new T.Path(); ho.moveTo(-4, -4); ho.lineTo(-4, 4); ho.lineTo(4, 4); ho.lineTo(4, -4); fr.holes.push(ho);
  const fg = new T.ExtrudeGeometry(fr, { depth: .34, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 4 }); edge.wrapS = edge.wrapT = T.RepeatWrapping; edge.repeat.set(.3, .3);
  const frame = new T.Mesh(fg, new T.MeshPhysicalMaterial({ map: edge, roughness: .6, clearcoat: .2, clearcoatRoughness: .45 })); frame.rotation.x = -Math.PI / 2; frame.position.y = -.38; frame.receiveShadow = true; scene.add(frame);

  // Turned pieces: a profile drawn as a path, spun on a lathe.
  const seg = small ? 40 : 72, lathe = f => { const p = new T.Path(); p.moveTo(.0001, 0); f(p); const g = new T.LatheGeometry(p.getPoints(14), seg); return g };
  const foot = (p, b, waist, y) => { p.lineTo(b, 0); p.quadraticCurveTo(b + .035, .05, b, .11); p.lineTo(b * .92, .125); p.quadraticCurveTo(b * .98, .2, b * .8, .245); p.lineTo(b * .7, .262); p.quadraticCurveTo(waist * 1.12, .36, waist, y) };
  const ring = (p, r, y, h, next) => { p.lineTo(r * .86, y); p.quadraticCurveTo(r * 1.1, y + h / 2, r * .86, y + h); p.lineTo(next, y + h + .012) };
  const G = {
    P: [lathe(p => { foot(p, .33, .135, .5); p.lineTo(.12, .62); ring(p, .23, .63, .06, .1); p.absarc(0, .84, .175, -.95, Math.PI / 2, false) })],
    R: [lathe(p => { foot(p, .38, .215, .6); p.lineTo(.205, .82); ring(p, .29, .83, .06, .24); p.lineTo(.3, .95); p.lineTo(.305, 1.06); p.lineTo(.2, 1.062); p.lineTo(.2, 1.0); p.lineTo(.0001, 1.0) })],
    B: [lathe(p => { foot(p, .36, .135, .72); p.lineTo(.115, .9); ring(p, .245, .91, .06, .13); p.lineTo(.12, 1.0); p.bezierCurveTo(.27, 1.1, .2, 1.32, .05, 1.43); p.lineTo(.045, 1.44); p.absarc(0, 1.49, .062, -.75, Math.PI / 2, false) })],
    Q: [lathe(p => { foot(p, .41, .15, .85); p.lineTo(.125, 1.12); ring(p, .28, 1.13, .06, .15); ring(p, .2, 1.215, .04, .13); p.quadraticCurveTo(.15, 1.4, .265, 1.6); p.lineTo(.235, 1.615); p.quadraticCurveTo(.15, 1.61, .1, 1.66); p.lineTo(.05, 1.685); p.absarc(0, 1.73, .062, -.8, Math.PI / 2, false) })],
    K: [lathe(p => { foot(p, .42, .16, .9); p.lineTo(.135, 1.2); ring(p, .3, 1.21, .065, .16); ring(p, .21, 1.3, .04, .14); p.quadraticCurveTo(.16, 1.5, .245, 1.7); p.lineTo(.22, 1.725); p.quadraticCurveTo(.12, 1.76, .07, 1.8); p.lineTo(.0001, 1.8) })],
    N: [lathe(p => { foot(p, .37, .27, .34); p.lineTo(.27, .37); p.lineTo(.0001, .37) })],
  };
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, w = .34, m = new T.Shape(); m.absarc(0, 0, .292, a - w, a + w, false); m.absarc(0, 0, .2, a + w, a - w, true); const g = new T.ExtrudeGeometry(m, { depth: .12, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 3, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, 1.05, 0); G.R.push(g) }
  for (let i = 0; i < 9; i++) { const g = new T.SphereGeometry(.036, 14, 10), a = i / 9 * Math.PI * 2; g.translate(Math.cos(a) * .247, 1.625, Math.sin(a) * .247); G.Q.push(g) }
  const cr = new T.Shape(); for (const [i, [x, y]] of [[-.03, 0], [-.045, .1], [-.115, .085], [-.115, .175], [-.045, .16], [-.05, .27], [.05, .27], [.045, .16], [.115, .175], [.115, .085], [.045, .1], [.03, 0]].entries()) i ? cr.lineTo(x, y) : cr.moveTo(x, y);
  const cg = new T.ExtrudeGeometry(cr, { depth: .035, bevelEnabled: true, bevelSize: .014, bevelThickness: .016, bevelSegments: 4 }); cg.translate(0, 1.79, -.018); G.K.push(cg);
  // Knight: oval slices stacked along a curved neck and muzzle.
  { const sl = [[0, .33, .27, .25], [-.03, .45, .255, .22], [-.075, .6, .235, .185], [-.095, .75, .22, .16], [-.085, .9, .21, .148], [-.03, 1.02, .2, .145], [.06, 1.045, .175, .14], [.15, .99, .145, .125], [.23, .91, .115, .1], [.3, .835, .098, .086], [.355, .775, .09, .08], [.385, .742, .055, .05]].map(a => new T.Vector4(...a));
    const M = 64, R = 40, pos = [], idx = [], c = new T.CatmullRomCurve3(sl.map(v => new T.Vector3(v.x, v.y, 0))), rad = new T.CatmullRomCurve3(sl.map(v => new T.Vector3(v.z, v.w, 0)));
    for (let i = 0; i <= M; i++) { const t = i / M, o = c.getPoint(t), d = c.getTangent(t), r = rad.getPoint(t); for (let j = 0; j <= R; j++) { const a = j / R * Math.PI * 2, u = Math.cos(a) * r.x, w = Math.sin(a) * r.y; pos.push(o.x + -d.y * u, o.y + d.x * u, w) } }
    for (let i = 0; i < M; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = a + R + 1; idx.push(a, a + 1, b, b, a + 1, b + 1) }
    const n = pos.length / 3, e = c.getPoint(1); pos.push(e.x + .02, e.y - .02, 0); for (let j = 0; j < R; j++) idx.push(M * (R + 1) + j, M * (R + 1) + j + 1, n);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); G.N.push(g);
    const m = new T.Shape(); m.moveTo(-.2, .4); m.bezierCurveTo(-.37, .6, -.4, .95, -.2, 1.16); m.quadraticCurveTo(-.08, 1.27, .06, 1.24); m.quadraticCurveTo(-.05, 1.12, -.1, 1); m.lineTo(-.1, .5); const mg = new T.ExtrudeGeometry(m, { depth: .03, bevelEnabled: true, bevelSize: .022, bevelThickness: .022, bevelSegments: 5, curveSegments: 24 }); mg.translate(0, 0, -.015); G.N.push(mg);
    for (const s of [-1, 1]) { const ear = new T.ConeGeometry(.058, .13, 18); ear.scale(1, 1, .7); ear.rotateZ(-.15); ear.rotateX(s * .22); ear.translate(.035, 1.25, s * .075); const eye = new T.SphereGeometry(.024, 14, 12); eye.translate(.135, 1.045, s * .125); const nos = new T.SphereGeometry(.015, 10, 8); nos.translate(.365, .8, s * .066); G.N.push(ear, eye, nos) } }

  const skin = { w: new T.MeshPhysicalMaterial({ side: T.DoubleSide, color: '#e9d5b3', roughness: .34, clearcoat: .55, clearcoatRoughness: .22 }), r: new T.MeshPhysicalMaterial({ side: T.DoubleSide, color: '#6d060d', roughness: .28, clearcoat: .8, clearcoatRoughness: .16 }) };
  // One mesh per piece keeps the frame rate up.
  const merge = list => { const parts = list.map(g => g.index ? g.toNonIndexed() : g), n = parts.reduce((t, g) => t + g.attributes.position.count, 0), out = new T.BufferGeometry(); for (const k of ['position', 'normal']) { const a = new Float32Array(n * 3); let o = 0; for (const g of parts) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length } out.setAttribute(k, new T.BufferAttribute(a, 3)) } return out };
  for (const k in G) G[k] = [merge(G[k])];
  const pieces = {}; const add = (id, kind, col) => { const g = new T.Group(); for (const x of G[kind]) { const m = new T.Mesh(x, skin[col]); m.castShadow = m.receiveShadow = true; g.add(m) } if (kind === 'N') g.rotation.y = col === 'w' ? Math.PI * .62 : -Math.PI * .38; g.userData = { id, kind, col, fall: 0 }; scene.add(g); pieces[id] = g };
  [...'RNBQKBNR'].forEach((k, i) => { add('w' + FILES[i], k, 'w'); add('r' + FILES[i], k, 'r'); add('wp' + FILES[i], 'P', 'w'); add('rp' + FILES[i], 'P', 'r') });

  // Glowing squares
  const mark = c => { const m = new T.Mesh(new T.PlaneGeometry(.94, .94), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .006; scene.add(m); return m };
  const trail = Array.from({ length: 7 }, () => mark('#8e0c15')), dots = Array.from({ length: 16 }, () => mark('#f3d9a4'));

  return { T, gl, scene, cam, key, rim, hand, pieces, trail, dots, board };
}
