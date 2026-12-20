// Two looks. PS1 (the default, see ps1.js): chunky facets, pixel textures, dithered color. Clean: add
// ?look=clean to the address for full-resolution drawing, round shapes and smooth shading.
// Both have real shadows.
import * as THREE from "three";
export const CLEAN = typeof location < "u" && /[?&]look=clean\b/.test(location.search);
const polished = new WeakSet();
const LOW_SEG = 8;
function lowPolyGeometry(e) {
  const t = e.parameters;
  if (!t) return null;
  const n = (e, t = LOW_SEG) => Math.min(e, t);
  switch (e.type) {
    case "CylinderGeometry":
      return t.radialSegments > LOW_SEG
        ? new THREE.CylinderGeometry(
            t.radiusTop,
            t.radiusBottom,
            t.height,
            LOW_SEG,
            1,
            t.openEnded,
            t.thetaStart,
            t.thetaLength,
          )
        : null;
    case "ConeGeometry":
      return t.radialSegments > LOW_SEG
        ? new THREE.ConeGeometry(t.radius, t.height, LOW_SEG, 1, t.openEnded, t.thetaStart, t.thetaLength)
        : null;
    case "SphereGeometry":
      return t.widthSegments > LOW_SEG || t.heightSegments > 6
        ? new THREE.SphereGeometry(
            t.radius,
            n(t.widthSegments),
            n(t.heightSegments, 6),
            t.phiStart,
            t.phiLength,
            t.thetaStart,
            t.thetaLength,
          )
        : null;
    case "TorusGeometry":
      return t.tubularSegments > 12 || t.radialSegments > 5
        ? new THREE.TorusGeometry(t.radius, t.tube, n(t.radialSegments, 5), n(t.tubularSegments, 12), t.arc)
        : null;
    case "CircleGeometry":
      return t.segments > LOW_SEG
        ? new THREE.CircleGeometry(t.radius, LOW_SEG, t.thetaStart, t.thetaLength)
        : null;
    case "RingGeometry":
      return t.thetaSegments > LOW_SEG
        ? new THREE.RingGeometry(t.innerRadius, t.outerRadius, LOW_SEG, 1, t.thetaStart, t.thetaLength)
        : null;
    case "LatheGeometry":
      return t.segments > 10 ? new THREE.LatheGeometry(t.points, 10, t.phiStart, t.phiLength) : null;
    case "TubeGeometry":
      return t.radialSegments > 5
        ? new THREE.TubeGeometry(t.path, t.tubularSegments, t.radius, 5, t.closed)
        : null;
  }
  return null;
}
const HIGH_SEG = 32;
function roundGeometry(e) {
  const t = e.parameters;
  if (!t) return null;
  switch (e.type) {
    case "CylinderGeometry":
      return t.radialSegments >= 5 && t.radialSegments < HIGH_SEG
        ? new THREE.CylinderGeometry(
            t.radiusTop,
            t.radiusBottom,
            t.height,
            HIGH_SEG,
            t.heightSegments,
            t.openEnded,
            t.thetaStart,
            t.thetaLength,
          )
        : null;
    case "ConeGeometry":
      return t.radialSegments >= 6 && t.radialSegments < HIGH_SEG
        ? new THREE.ConeGeometry(
            t.radius,
            t.height,
            HIGH_SEG,
            t.heightSegments,
            t.openEnded,
            t.thetaStart,
            t.thetaLength,
          )
        : null;
    case "SphereGeometry":
      return t.widthSegments < HIGH_SEG
        ? new THREE.SphereGeometry(
            t.radius,
            HIGH_SEG,
            Math.max(t.heightSegments, 20),
            t.phiStart,
            t.phiLength,
            t.thetaStart,
            t.thetaLength,
          )
        : null;
    case "TorusGeometry":
      return t.tubularSegments >= 5 && (t.tubularSegments < 48 || t.radialSegments < 12)
        ? new THREE.TorusGeometry(
            t.radius,
            t.tube,
            Math.max(t.radialSegments, 12),
            Math.max(t.tubularSegments, 48),
            t.arc,
          )
        : null;
    case "CircleGeometry":
      return t.segments >= 5 && t.segments < HIGH_SEG
        ? new THREE.CircleGeometry(t.radius, HIGH_SEG, t.thetaStart, t.thetaLength)
        : null;
    case "RingGeometry":
      return t.thetaSegments >= 5 && t.thetaSegments < HIGH_SEG
        ? new THREE.RingGeometry(
            t.innerRadius,
            t.outerRadius,
            HIGH_SEG,
            t.phiSegments,
            t.thetaStart,
            t.thetaLength,
          )
        : null;
  }
  return null;
}
const rounded = new WeakMap();
const at = new THREE.Vector3();
const high = (o) => o.getWorldPosition(at).y > 3 && !inStage(o);
const inStage = (o) => { for (; o; o = o.parent) if (o.name === "stage") return true; return false; };
export function polish(e) {
    e.traverse((e) => {
      if (!e.isMesh || polished.has(e) || (polished.add(e), false)) return;
      if (!(
        e.material?.transparent ||
        e.material?.isMeshBasicMaterial ||
        e.material?.isMeshBasicNodeMaterial
      )) {
        // Lamps and beams high up in a room would throw odd shapes onto the circle below.
        e.castShadow = !high(e);
        e.receiveShadow = true;
      }
      if (!CLEAN || e.userData.lowPoly) return;
      const t = e.geometry;
      if (t && !e.isInstancedMesh && !e.isSkinnedMesh && !e.morphTargetInfluences) {
        let n = rounded.get(t);
        if (n === undefined) {
          n = roundGeometry(t);
          rounded.set(t, n);
        }
        if (n) e.geometry = n;
      }
      for (const t of [e.material].flat())
        if (t && !polished.has(t)) {
          polished.add(t);
          if (t.flatShading) {
            t.flatShading = false;
            t.needsUpdate = true;
          }
          for (const e of [t.map, t.emissiveMap]) {
            if (e && e.magFilter === 1003 && !e.isRenderTargetTexture) {
              e.magFilter = THREE.LinearFilter;
              e.minFilter = THREE.LinearMipmapLinearFilter;
              e.generateMipmaps = true;
              e.anisotropy = 8;
              e.needsUpdate = true;
            }
          }
        }
    });
}
export function keepLowPoly(e) {
  const t = new WeakMap();
  e.traverse((e) => {
    if (!e.isMesh) return;
    e.userData.lowPoly = true;
    const n = e.geometry;
    if (n && !e.onBeforeRender?.length) {
      let r = t.get(n);
      if (r === undefined) {
        r = lowPolyGeometry(n);
        t.set(n, r);
      }
      if (r) e.geometry = r;
    }
    for (const t of [e.material].flat()) {
      if (t && !t.isMeshBasicMaterial && !t.flatShading) {
        t.flatShading = true;
        t.needsUpdate = true;
      }
    }
  });
  return e;
}
