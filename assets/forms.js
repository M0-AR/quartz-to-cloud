// The six 3D forms of the journey, shared by the showcase hero and the game:
// quartz → silicon ingot → wafer → GPU package → server → data center. Built from simple shapes in code.
import * as THREE from '../vendor/three/three.module.js';

const C = { blue: 0x2558e6, blue2: 0x7fa6ff, ink: 0x1f2a44, green: 0x1f7a4d, gold: 0xc9a227, grey: 0x9aa6b8, silver: 0xc7ced9, violet: 0x7c4dd6 };
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .45, metalness: .1, ...o });

// a wafer face drawn on a canvas: dies in a grid, a few marked as failed
function waferTexture(fail = []) {
  const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n;
  const g = cv.getContext('2d');
  const grad = g.createRadialGradient(n * .4, n * .35, 20, n / 2, n / 2, n / 2);
  grad.addColorStop(0, '#cfd8ff'); grad.addColorStop(.5, '#8fa3e8'); grad.addColorStop(1, '#5a6fc4');
  g.fillStyle = grad; g.beginPath(); g.arc(n / 2, n / 2, n / 2 - 2, 0, 7); g.fill();
  const s = 40, k0 = Math.ceil(n / s); let i = 0;
  for (let y = 0; y < k0; y++) for (let x = 0; x < k0; x++) {
    const cx = x * s + s / 2 - (k0 * s - n) / 2, cy = y * s + s / 2 - (k0 * s - n) / 2;
    if (Math.hypot(cx - n / 2, cy - n / 2) > n / 2 - s * .75) continue;
    g.fillStyle = fail.includes(i) ? 'rgba(210,60,60,.85)' : 'rgba(255,255,255,.22)';
    g.fillRect(cx - s / 2 + 2, cy - s / 2 + 2, s - 4, s - 4); i++;
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function quartz() {
  const g = new THREE.Group(), m = mat(0xe9eefc, { transparent: true, opacity: .82, roughness: .08, metalness: 0, emissive: 0x1a2a66, emissiveIntensity: .08 });
  const crystal = (h, r) => {
    const c = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 6), m); c.add(body);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(r, r * 1.6, 6), m); tip.position.y = h / 2 + r * .8; c.add(tip);
    return c;
  };
  [[0, 0, 0, 1.5, .34, 0, 0], [.42, -.2, .15, 1.0, .25, -.45, .2], [-.38, -.25, -.1, 1.1, .26, .5, -.15], [.1, -.35, -.42, .8, .2, .25, .6], [-.1, -.4, .45, .7, .18, -.3, -.5]]
    .forEach(([x, y, z, h, r, rz, rx]) => { const c = crystal(h, r); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); g.add(c); });
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(.62, 0), mat(0x8c8f99, { roughness: .9 })); rock.scale.set(1.3, .45, 1.1); rock.position.y = -.82; g.add(rock);
  return g;
}

function ingot() {
  const g = new THREE.Group(), m = mat(0x8f98a8, { metalness: .75, roughness: .28 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 2.0, 48), m); body.rotation.z = Math.PI / 2; g.add(body);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.55, .5, 48), m); cone.rotation.z = Math.PI / 2; cone.position.x = -1.25; g.add(cone);
  const seed = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .5, 12), m); seed.rotation.z = Math.PI / 2; seed.position.x = -1.7; g.add(seed);
  // three thin wafers sliced off the end
  for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .025, 48), mat(0xb8c3e6, { metalness: .6, roughness: .2 })); w.rotation.z = Math.PI / 2; w.position.x = 1.15 + i * .14; g.add(w); }
  g.rotation.y = -.5;
  return g;
}

function wafer(fail) {
  const g = new THREE.Group();
  const side = mat(0xaab4cc, { metalness: .7, roughness: .25 });
  const top = new THREE.MeshStandardMaterial({ map: waferTexture(fail), metalness: .55, roughness: .22 });
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, .05, 96), [side, top, side]); g.add(disk);
  g.rotation.x = .55;
  return g;
}

// GPU package: board → substrate → interposer → compute die + HBM stacks (the order of the real part, bottom up)
function pkg() {
  const g = new THREE.Group();
  const layer = (w, h, d, c, y, o) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, o)); b.position.y = y; g.add(b); return b; };
  const parts = {};
  parts.board = layer(2.6, .08, 2.0, C.green, 0, { roughness: .7 });
  parts.substrate = layer(1.9, .1, 1.5, 0x2e5a3a, .09, { roughness: .6 });
  parts.interposer = layer(1.5, .06, 1.1, 0x8a93a6, .17, { metalness: .6, roughness: .3 });
  parts.compute = layer(.72, .08, .78, 0x1c2233, .24, { metalness: .5, roughness: .25 });
  parts.hbm = new THREE.Group(); g.add(parts.hbm);
  [[-.55, -.27], [-.55, .27], [.55, -.27], [.55, .27]].forEach(([x, z]) => {
    for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.26, .04, .4), mat(k % 2 ? 0x3b3f52 : 0x50566e, { metalness: .4 })); s.position.set(x, .22 + k * .045, z); parts.hbm.add(s); }
  });
  g.userData.parts = parts;
  g.rotation.set(.45, -.6, 0);
  return g;
}

function server() {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(2.4, .5, 1.6), mat(0x2a3246, { metalness: .5, roughness: .4 })); g.add(box);
  for (let i = 0; i < 8; i++) { const gpu = new THREE.Mesh(new THREE.BoxGeometry(.22, .06, .9), mat(C.blue, { emissive: C.blue, emissiveIntensity: .25 })); gpu.position.set(-.95 + i * .27, .28, -.1); g.add(gpu); }
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .04, 20), mat(0x111827)); f.rotation.x = Math.PI / 2; f.position.set(-.9 + i * .36, 0, .81); g.add(f); }
  g.rotation.set(.5, -.5, 0);
  return g;
}

function datacenter() {
  const g = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.4, .05, 2.4), mat(0xdfe5f0)); floor.position.y = -.62; g.add(floor);
  const rackM = mat(0x232b3d, { metalness: .4, roughness: .45 }), led = mat(C.blue2, { emissive: C.blue2, emissiveIntensity: .9 });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(.38, 1.2, .5), rackM); rack.position.set(-1.25 + i * .5, 0, -.8 + r * .8); g.add(rack);
    for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.3, .02, .01), led); l.position.set(rack.position.x, -.35 + k * .22, rack.position.z + .26); g.add(l); }
  }
  g.rotation.set(.5, -.6, 0);
  return g;
}

export const FORMS = [
  { id: 'quartz', make: quartz }, { id: 'ingot', make: ingot }, { id: 'wafer', make: wafer },
  { id: 'package', make: pkg }, { id: 'server', make: server }, { id: 'datacenter', make: datacenter }
];

// A small stage: renderer, camera, lights. Caps the pixel ratio (phones) and stops drawing when told.
export function stage(canvas, { alpha = true } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'low-power' }); }
  catch (e) { return null; }
  if (!renderer.getContext()) return null;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, matchMedia('(max-width: 700px)').matches ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100); camera.position.set(0, .6, 7);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8c4dc, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9db4ff, 1.2); rim.position.set(-4, 2, -3); scene.add(rim);
  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  resize(); new ResizeObserver(resize).observe(canvas);
  return { THREE, renderer, scene, camera, render: () => renderer.render(scene, camera) };
}
export { THREE, C, mat };
