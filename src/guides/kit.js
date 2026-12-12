// Building blocks for the Scrap Build Guide's low-poly illustrations. A piece is built at its
// place in the finished build; each mesh keeps its color in userData.color so the guide can paint
// it in full color, grey (built already) or lime (this step's new part).
import * as THREE from "three";

export const C = {
  wood: "#8B7B66",
  steel: "#B3AA9D",
  light: "#C8C0B2",
  dark: "#3A3834",
  char: "#2b2b35",
  white: "#E6E0D2",
  warm: "#7E766C",
  brass: "#9C8F78",
  rubber: "#24242c",
  glass: "#A9B4B0",
};

const UP = new THREE.Vector3(0, 1, 0);

function orient(m, axis) {
  if (axis === "x") m.rotation.z = -Math.PI / 2;
  else if (axis === "-x") m.rotation.z = Math.PI / 2;
  else if (axis === "z") m.rotation.x = Math.PI / 2;
  else if (axis === "-z") m.rotation.x = -Math.PI / 2;
  else if (axis === "-y") m.rotation.x = Math.PI;
}

function kitFor(g) {
  const add = (geo, color, x, y, z) => {
    const m = new THREE.Mesh(geo);
    m.userData.color = color;
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  const k = {
    group: g,
    /** An axis-aligned box; r = [rx, ry, rz] turns it. */
    box(w, h, d, c, x = 0, y = 0, z = 0, r) {
      const m = add(new THREE.BoxGeometry(w, h, d), c, x, y, z);
      if (r) m.rotation.set(r[0] || 0, r[1] || 0, r[2] || 0);
      return m;
    },
    /** A cylinder along an axis ("x", "y", "z", "-y"…); rTop makes a cone or taper. */
    cyl(r, len, c, x = 0, y = 0, z = 0, axis = "y", seg = 8, rTop) {
      const m = add(new THREE.CylinderGeometry(rTop ?? r, r, len, seg), c, x, y, z);
      orient(m, axis);
      return m;
    },
    /** A cone whose tip points along the axis. */
    cone(r, len, c, x = 0, y = 0, z = 0, axis = "y", seg = 8) {
      return k.cyl(r, len, c, x, y, z, axis, seg, 0.002);
    },
    sphere(r, c, x = 0, y = 0, z = 0, seg = 6, half = false) {
      return add(new THREE.SphereGeometry(r, seg, Math.max(2, seg / 2), 0, Math.PI * 2, 0, half ? Math.PI / 2 : Math.PI), c, x, y, z);
    },
    /** A rod from point a to point b. */
    rod(a, b, r, c, seg = 5) {
      const A = new THREE.Vector3(...a);
      const B = new THREE.Vector3(...b);
      const m = add(new THREE.CylinderGeometry(r, r, A.distanceTo(B), seg), c, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
      m.quaternion.setFromUnitVectors(UP, B.clone().sub(A).normalize());
      return m;
    },
    /** A flat strip from point a to point b, w wide and t thick (thickness along the turn's z). */
    bar(a, b, w, t, c) {
      const A = new THREE.Vector3(...a);
      const B = new THREE.Vector3(...b);
      const m = add(new THREE.BoxGeometry(w, A.distanceTo(B), t), c, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
      m.quaternion.setFromUnitVectors(UP, B.clone().sub(A).normalize());
      return m;
    },
    /** Marks a mesh as see-through glass or liquid. */
    glass(m, alpha = 0.3) {
      m.userData.alpha = alpha;
      return m;
    },
    /** Rods joining a list of points, with small joints so bends look solid. */
    path(points, r, c, seg = 5) {
      for (let i = 0; i < points.length - 1; i++) k.rod(points[i], points[i + 1], r, c, seg);
      for (let i = 1; i < points.length - 1; i++) k.sphere(r, c, ...points[i], 4);
    },
    /** A child kit at a position, turned by Euler angles. */
    sub(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
      const s = new THREE.Group();
      s.position.set(x, y, z);
      s.rotation.set(rx, ry, rz);
      g.add(s);
      return kitFor(s);
    },
    /** A child kit whose local x runs along u and local y along v (axis-aligned or not). */
    frame(origin, u, v) {
      const s = new THREE.Group();
      const U = new THREE.Vector3(...u).normalize();
      const V = new THREE.Vector3(...v).normalize();
      const W = new THREE.Vector3().crossVectors(U, V);
      s.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(U, V, W));
      s.position.set(...origin);
      g.add(s);
      return kitFor(s);
    },
  };
  return k;
}

/** Builds a group with a kit: make((k) => k.box(...)). */
export function make(fn) {
  const g = new THREE.Group();
  fn(kitFor(g));
  return g;
}
