// The PS1 look (the default): few-sided models, pixel textures and 15-bit color with an ordered
// dither, as the console made them, but drawn sharp, the way a modern emulator shows a PS1 game:
// edges are clean, nothing wobbles, and every pixel block is a whole number of screen pixels. Materials are flat-shaded Lambert with
// nearest-filtered textures. With ?look=clean the same functions draw the clean look (clean.js).
import * as THREE from "three";
import { floor, fract, luminance, mix, positionWorld, texture, uniform, uv, vec3 } from "three/tsl";
import { CLEAN, polish } from "./clean.js";

/** A flat-shaded Lambert material. */
export function ps1Mat(options = {}) {
  const m = new THREE.MeshLambertNodeMaterial({ flatShading: !CLEAN, ...options });
  m.userData.baseEmissive = m.emissive.clone();
  m.userData.baseIntensity = m.emissiveIntensity;
  return m;
}

/** An unlit material (ghost outlines, glows). */
export function ps1Basic(options = {}) {
  const m = new THREE.MeshBasicNodeMaterial(options);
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
        map.minFilter = THREE.LinearMipmapLinearFilter;
        map.generateMipmaps = true;
        map.anisotropy = 8;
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

/** Cuts a material off outside a circle on the floor (for ground that slides under a machine). */
export const DISC = { center: uniform(new THREE.Vector2()), radius: uniform(3.6) };
const IN_DISC = positionWorld.xz.sub(DISC.center).length().lessThan(DISC.radius);
export function clipToDisc(m) {
  m.maskNode = IN_DISC;
  return m;
}

// 15-bit color with a 4x4 ordered dither, in display (sRGB-like) space, with a touch more color.
const FIT = uniform(new THREE.Vector2(1, 1));
const PIXELS = uniform(new THREE.Vector2(640, 360));
function psxColor(tex) {
  const p = floor(uv().mul(PIXELS)); // dither cells
  const bayer2 = (a) => { const f = floor(a); return fract(f.x.mul(0.5).add(f.y.mul(f.y).mul(0.75))); };
  const dither = bayer2(p.mul(0.5)).mul(0.25).add(bayer2(p));
  const c = tex.rgb.clamp(0, 1);
  const vivid = mix(vec3(luminance(c)), c, 1.14).clamp(0, 1).pow(vec3(1 / 2.2));
  return floor(vivid.mul(31).add(dither)).div(31).pow(vec3(2.2));
}

/**
 * Draws the scene sharp, then cuts its color down. One drawn pixel covers `block` screen pixels,
 * always a whole number so all blocks are the same size: 1 on ordinary screens, 2 or more on very
 * dense ones. A device that can't keep up gets bigger blocks, never a blurry stretch.
 */
export function createPixelPass(renderer) {
  const rt = new THREE.RenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: true, samples: 4 });
  rt.texture.minFilter = CLEAN ? THREE.LinearFilter : THREE.NearestFilter;
  rt.texture.magFilter = CLEAN ? THREE.LinearFilter : THREE.NearestFilter;
  rt.texture.generateMipmaps = false;
  const material = new THREE.MeshBasicNodeMaterial({ colorNode: CLEAN ? texture(rt.texture) : psxColor(texture(rt.texture, uv().mul(FIT))) });
  const quad = new THREE.QuadMesh(material);
  let frame = 0;
  let extra = 0; // bigger blocks for slow devices
  let slow = 0;
  let last = 0;
  return {
    render(scene, camera) {
      // New things join the scene all the time, so look for unpolished ones every tenth frame.
      if (frame++ % 10 === 0) polish(scene);
      const c = renderer.domElement;
      const now = performance.now();
      const ms = now - last;
      last = now;
      if (ms < 400) slow = ms > 34 ? slow + 1 : Math.max(0, slow - 2);
      if (slow > 90 && extra < 2) { extra++; slow = 0; }
      // Never fewer than 360 lines, however slow the device.
      const most = Math.max(1, Math.floor(c.height / 360));
      const block = CLEAN ? 1 : Math.min(most, Math.max(1, Math.floor(c.height / 720)) + extra);
      const h = Math.max(2, Math.ceil(c.height / block));
      const w = Math.max(2, Math.ceil(c.width / block));
      FIT.value.set(c.width / (w * block), c.height / (h * block));
      if (rt.width !== w || rt.height !== h) {
        rt.setSize(w, h);
      }
      // Dither cells stay about 1/540 of the height, so the color grain looks the same everywhere.
      const cell = Math.max(block, block * Math.round(c.height / 540 / block) || block);
      PIXELS.value.set(c.width / cell, c.height / cell);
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
  // Drawn at 32 pixels at least: chunky speckles, a few scuffs, and darker towards the bottom edge,
  // which reads as painted-on shading, the way console textures faked light.
  const S = Math.max(32, size);
  const k = S / size;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  const rgb = new THREE.Color(base).getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace);
  noise *= 0.3 + 0.7 * Math.max(rgb.r, rgb.g, rgb.b); // dark things stay quiet
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const dot = (x, y, w, h, n) => {
    const v = (a) => Math.max(0, Math.min(255, Math.round(a * 255 + n)));
    g.fillStyle = `rgb(${v(rgb.r)},${v(rgb.g)},${v(rgb.b)})`;
    g.fillRect(x, y, w, h);
  };
  for (let y = 0; y < S; y += 2)
    for (let x = 0; x < S; x += 2) dot(x, y, 2, 2, (Math.floor(rnd() * 3) - 1) * noise * 1.5 + (6 - (y / S) * 14) * Math.max(rgb.r, rgb.g, rgb.b));
  for (let i = 0; i < 5; i++) dot(Math.floor(rnd() * S), Math.floor(rnd() * S), 2 + Math.floor(rnd() * 4), 1, -noise * 3);
  if (line) {
    g.fillStyle = line;
    for (let i = 0; i < size; i += every) {
      g.fillRect(i * k, 0, 1, S);
      g.fillRect(0, i * k, S, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter; // hard pixels up close
  tex.minFilter = THREE.LinearMipmapLinearFilter; // no shimmer far away
  tex.anisotropy = 8;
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
