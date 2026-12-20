// The PS1 look: the scene is drawn into a small render target and blown up with hard pixels, and
// every vertex snaps to that coarse pixel grid (the 1998 "wobble"). Materials are flat-shaded
// Lambert with nearest-filtered textures. This is now the optional look (?look=ps1); by default the
// same functions draw the clean look from clean.js.
import * as THREE from "three";
import { cameraProjectionMatrix, floor, modelViewMatrix, positionLocal, texture, uniform, vec4 } from "three/tsl";
import { CLEAN, polish } from "./clean.js";

export const SNAP = uniform(new THREE.Vector2(240, 135));

function wobble() {
  const clip = cameraProjectionMatrix.mul(modelViewMatrix).mul(vec4(positionLocal, 1));
  const ndc = clip.xy.div(clip.w);
  const snapped = floor(ndc.mul(SNAP).add(0.5)).div(SNAP);
  return vec4(snapped.mul(clip.w), clip.z, clip.w);
}
// One wobble for every material. A fresh copy per material made each one a brand-new shader (about
// 2,700 of them), and building those the first time a world came into view froze the screen.
const WOBBLE = wobble();

/** A flat-shaded, wobbling Lambert material. */
export function ps1Mat(options = {}) {
  const m = new THREE.MeshLambertNodeMaterial({ flatShading: !CLEAN, ...options });
  if (!CLEAN) m.vertexNode = WOBBLE;
  m.userData.baseEmissive = m.emissive.clone();
  m.userData.baseIntensity = m.emissiveIntensity;
  return m;
}

/** An unlit wobbling material (ghost outlines, glows). */
export function ps1Basic(options = {}) {
  const m = new THREE.MeshBasicNodeMaterial(options);
  if (!CLEAN) m.vertexNode = WOBBLE;
  return m;
}

/** Swaps a loaded model's materials for PS1 ones, one material per mesh so parts tint alone. */
export function convertModel(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    const s = o.material;
    for (const map of [s.map, s.emissiveMap]) {
      if (map && !CLEAN) {
        map.magFilter = THREE.NearestFilter;
        map.minFilter = THREE.NearestFilter;
        map.generateMipmaps = false;
        map.needsUpdate = true;
      }
    }
    const m = ps1Mat({
      map: s.map,
      color: s.color,
      emissive: s.emissive,
      emissiveMap: s.emissiveMap,
      transparent: s.transparent,
      opacity: s.opacity,
      side: s.transparent ? THREE.DoubleSide : THREE.FrontSide,
      depthWrite: !s.transparent,
    });
    if (s.emissiveMap) {
      m.emissiveIntensity = 1.6;
      m.userData.baseIntensity = 1.6;
    }
    o.material = m;
    o.castShadow = false;
    o.receiveShadow = false;
    s.dispose();
  });
}

/** Tints every mesh under obj with an emissive color (null restores). */
export function tint(obj, color, strength = 0.5) {
  obj.traverse((o) => {
    if (!o.isMesh || !o.material.userData.baseEmissive) return;
    const m = o.material;
    if (color) {
      m.emissive.set(color).multiplyScalar(strength);
      m.emissiveIntensity = 1;
    } else {
      m.emissive.copy(m.userData.baseEmissive);
      m.emissiveIntensity = m.userData.baseIntensity;
    }
  });
}

/** Draws the scene at `rows` pixels high and scales it up with nearest filtering. */
export function createPixelPass(renderer, rows = 240) {
  const rt = new THREE.RenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: true, samples: CLEAN ? 4 : 0 });
  rt.texture.minFilter = CLEAN ? THREE.LinearFilter : THREE.NearestFilter;
  rt.texture.magFilter = CLEAN ? THREE.LinearFilter : THREE.NearestFilter;
  rt.texture.generateMipmaps = false;
  const material = new THREE.MeshBasicNodeMaterial({ colorNode: texture(rt.texture) });
  const quad = new THREE.QuadMesh(material);
  let frame = 0;
  return {
    render(scene, camera) {
      // New things join the scene all the time, so look for unpolished ones every tenth frame.
      if (CLEAN && frame++ % 10 === 0) polish(scene);
      const c = renderer.domElement;
      const h = CLEAN ? Math.max(2, c.height) : rows;
      const w = CLEAN ? Math.max(2, c.width) : Math.max(2, Math.round((rows * c.width) / Math.max(c.height, 1)));
      if (rt.width !== w || rt.height !== h) {
        rt.setSize(w, h);
        SNAP.value.set(w / 2, h / 2);
      }
      renderer.setRenderTarget(rt);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      quad.render(renderer);
    },
    /** Prepares the shaders for everything this camera sees, for this pass's own target, without drawing. */
    async warm(scene, camera) {
      if (!renderer.compileAsync) return;
      const prev = renderer.getRenderTarget();
      renderer.setRenderTarget(rt);
      polish(scene);
      try { await renderer.compileAsync(scene, camera); } finally { renderer.setRenderTarget(prev); }
    },
    dispose() {
      rt.dispose();
      material.dispose();
    },
  };
}

/** A tiny nearest-filtered canvas texture: base color with chunky noise and optional grid lines. */
export function pixelTexture(base, { size = 32, noise = 10, line = null, every = 16, repeat = 1, seed = 1 } = {}) {
  if (CLEAN) return flatTexture(base, { size, line, every, repeat });
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const col = new THREE.Color(base);
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      const n = (Math.floor(rnd() * 3) - 1) * noise;
      const r = Math.max(0, Math.min(255, col.r * 255 + n));
      const gg = Math.max(0, Math.min(255, col.g * 255 + n));
      const b = Math.max(0, Math.min(255, col.b * 255 + n));
      g.fillStyle = `rgb(${r | 0},${gg | 0},${b | 0})`;
      g.fillRect(x, y, 2, 2);
    }
  }
  if (line) {
    g.fillStyle = line;
    for (let i = 0; i < size; i += every) {
      g.fillRect(i, 0, 1, size);
      g.fillRect(0, i, size, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

/** The clean look's texture: one flat color with crisp grid lines, drawn once per color at 256 px. */
const flatCache = new Map();
function flatTexture(e, { size: t, line: n, every: r, repeat: i }) {
  const o = `${e}|${n}|${t}|${r}`;
  let s = flatCache.get(o);
  if (!s) {
    const i = 256 / t;
    const a = document.createElement("canvas");
    a.width = a.height = 256;
    const c = a.getContext("2d");
    c.fillStyle = new THREE.Color(e).getStyle();
    c.fillRect(0, 0, 256, 256);
    if (n) {
      c.fillStyle = n;
      const e = Math.max(2, Math.round(i * 0.6));
      for (let n = 0; n < t; n += r) {
        c.fillRect(n * i, 0, e, 256);
        c.fillRect(0, n * i, 256, e);
      }
    }
    s = a;
    flatCache.set(o, s);
  }
  const c = new THREE.CanvasTexture(s);
  c.colorSpace = THREE.SRGBColorSpace;
  c.magFilter = THREE.LinearFilter;
  c.minFilter = THREE.LinearMipmapLinearFilter;
  c.anisotropy = 8;
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(i, i);
  return c;
}
