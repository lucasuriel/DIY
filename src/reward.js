// Full-screen unlock moments: a badge or a piece of gear spins in, lands on Ziji, a chunky "NICE!"
// banner drops with a fanfare. Also draws Ziji alone for the wardrobe on the My Builds screen.
import * as THREE from "three";
import { t } from "../core/text.js";
import { GEAR } from "./daily.js";
import { iconCanvas } from "./pixelart.js";
import { createPixelPass, pixelTexture, ps1Basic, ps1Mat } from "./ps1.js";
import { createZiji } from "./ziji.js";

const CSS = `
#diy.ropen > :not(#reward):not(style){visibility:hidden!important}
#reward{position:absolute;inset:0;z-index:20;pointer-events:auto;cursor:pointer;text-align:center}
#reward[hidden]{display:none}
#reward .rk{position:absolute;top:max(7vh,30px);left:0;right:0;font-family:'Press Start 2P',monospace;font-size:clamp(11px,1.4vw,17px);color:#E6E0D2;text-shadow:3px 3px 0 #000;letter-spacing:2px}
#reward .rn{position:absolute;bottom:max(15vh,96px);left:0;right:0;font-family:'Press Start 2P',monospace;font-size:clamp(14px,2.2vw,28px);color:#39FF14;text-shadow:4px 4px 0 #000;padding:0 16px;line-height:1.4}
#reward .rh{position:absolute;bottom:max(10vh,62px);left:0;right:0;font-size:clamp(22px,2vw,28px);color:#B3AA9D;text-shadow:2px 2px 0 #000;padding:0 16px}
#reward .nice{position:absolute;top:22%;left:50%;font-family:'Press Start 2P',monospace;font-size:clamp(44px,9vw,120px);color:#39FF14;text-shadow:6px 6px 0 #0b4a02,12px 12px 0 #000;transform:translate(-50%,-50%) scale(0);transition:transform .28s cubic-bezier(.3,1.8,.5,1);letter-spacing:6px}
#reward .nice.on{transform:translate(-50%,-50%) scale(1) rotate(-4deg)}
#reward .rtap{position:absolute;bottom:max(4vh,22px);left:0;right:0;font-family:'Press Start 2P',monospace;font-size:10px;color:#7E766C;opacity:0;transition:opacity .3s}
#reward .rtap.on{opacity:1}
`;

const T_SPIN = 1.1;
const T_LAND = 1.8;
const T_NICE = 1.9;
const T_TAP = 2.6;
const T_AUTO = 5.2;
const easeOut = (x) => 1 - Math.pow(1 - x, 3);

export function createRewards({ renderer, hud, sfx, fanfare, daily }) {
  const style = document.createElement("style");
  style.textContent = CSS;
  hud.append(style);
  const el = (tag, attrs, parent) => {
    const e = document.createElement(tag);
    Object.assign(e, attrs);
    parent?.append(e);
    return e;
  };
  const root = el("div", { id: "reward", hidden: true }, hud);
  const kind = el("div", { className: "rk" }, root);
  const nice = el("div", { className: "nice", textContent: "NICE!" }, root);
  const name = el("div", { className: "rn" }, root);
  const how = el("div", { className: "rh" }, root);
  const tap = el("div", { className: "rtap" }, root);

  // ---------------------------------------------------------------- scene
  const scene = new THREE.Scene();
  const BG = new THREE.Color("#0c0c11");
  const PANEL = new THREE.Color("#1A1A22");
  scene.background = BG;
  scene.add(new THREE.AmbientLight("#ffffff", 1.5));
  const sun = new THREE.DirectionalLight("#fff4e0", 2.4);
  sun.position.set(2, 5, 4);
  scene.add(sun);
  const glow = new THREE.PointLight("#39FF14", 6, 6);
  glow.position.set(0, 0.4, 1);
  scene.add(glow);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    ps1Mat({ map: pixelTexture("#1A1A22", { size: 32, noise: 4, line: "#2c2c38", every: 16, repeat: 15, seed: 31 }) }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.16, 8), ps1Mat({ color: "#2b2b35" }));
  pad.position.y = 0.08;
  scene.add(pad);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 3, 16), ps1Basic({ color: "#39FF14" }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.17;
  scene.add(ring);
  const ziji = createZiji();
  ziji.root.position.set(0, 1.0, 0);
  ziji.root.scale.setScalar(1.15);
  scene.add(ziji.root);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  const pixel = createPixelPass(renderer, 240);

  const coinGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.1, 8);
  coinGeo.rotateX(Math.PI / 2);
  const rimMat = ps1Mat({ color: "#ffd34d", emissive: "#5a4200" });
  const sparks = [];
  const sparkMats = [ps1Basic({ color: "#39FF14" }), ps1Basic({ color: "#fff1a6" }), ps1Basic({ color: "#E6E0D2" })];

  const queue = [];
  let active = null; // { kind, id, t, item, rest }
  const worn = () => Object.fromEntries(GEAR.map((g) => [g, !!daily.wearing(g)]));

  function start(u) {
    active = { ...u, t: 0, niced: false };
    const w = worn();
    if (u.kind === "gear") {
      w[u.id] = false;
      ziji.setGear(w);
      const g = ziji.gearPiece(u.id);
      g.visible = true;
      active.item = g;
      active.rest = { p: g.position.clone(), r: g.rotation.clone() };
    } else {
      ziji.setGear(w);
      const tex = new THREE.CanvasTexture(iconCanvas(u.id));
      tex.magFilter = tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      tex.colorSpace = THREE.SRGBColorSpace;
      const face = ps1Basic({ map: tex });
      const coin = new THREE.Mesh(coinGeo, [rimMat, face, face]);
      coin.userData.tex = tex;
      scene.add(coin);
      active.item = coin;
    }
    const title = u.kind === "gear" ? `game.gear.${u.id}` : `game.badge.${u.id.startsWith("complete_") ? "complete" : u.id}`;
    kind.textContent = t(u.kind === "gear" ? "game.reward.gear" : "game.reward.badge");
    const machine = u.id.startsWith("complete_") ? t(`game.${u.id.slice(9)}.name`) : "";
    name.textContent = t(`${title}.name`, { machine });
    how.textContent = t(`${title}.got`, { machine });
    tap.textContent = t("game.reward.tap");
    nice.classList.remove("on");
    tap.classList.remove("on");
    root.hidden = false;
    hud.classList.add("ropen");
    sfx("tab");
  }
  function finish() {
    if (!active) return;
    if (active.kind === "gear") {
      active.item.position.copy(active.rest.p);
      active.item.rotation.copy(active.rest.r);
      active.item.scale.setScalar(1);
    } else {
      active.item.removeFromParent();
      active.item.userData.tex.dispose();
    }
    for (const s of sparks) s.mesh.removeFromParent();
    sparks.length = 0;
    active = null;
    ziji.setGear(worn());
    if (queue.length) start(queue.shift());
    else { root.hidden = true; hud.classList.remove("ropen"); }
  }
  root.addEventListener("pointerup", () => {
    if (active && active.t >= T_TAP) { sfx("click"); finish(); }
  });

  function burst() {
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), sparkMats[i % 3]);
      m.position.set(0, 2.2, 0);
      scene.add(m);
      const a = (i / 28) * Math.PI * 2;
      sparks.push({ mesh: m, v: new THREE.Vector3(Math.cos(a) * 3.2, 2 + Math.random() * 3, Math.sin(a) * 1.5 + 1) });
    }
  }

  function frame(rect) {
    const cr = renderer.domElement.getBoundingClientRect();
    const W = cr.width;
    const H = cr.height;
    camera.aspect = W / H;
    if (rect) {
      const r = rect.getBoundingClientRect();
      camera.setViewOffset(W, H, W / 2 - (r.left - cr.left + r.width / 2), H / 2 - (r.top - cr.top + r.height / 2), W, H);
      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const fit = (half * Math.min(r.width, r.height)) / H;
      const d = 1.15 / fit;
      camera.position.set(0, 1.3 + d * 0.12, d);
      camera.lookAt(0, 1.05, 0);
    } else {
      camera.clearViewOffset();
      const d = camera.aspect < 1 ? 5.6 / camera.aspect : 5.2;
      camera.position.set(0, 2.0, d);
      camera.lookAt(0, 1.55, 0);
    }
    camera.updateProjectionMatrix();
  }

  return {
    /** Queues unlock moments, shown one after another. */
    push(list) {
      if (!list?.length) return;
      queue.push(...list);
      if (!active) start(queue.shift());
    },
    isActive: () => !!active,
    update(dt) {
      ziji.update(dt);
      if (!active) return;
      const a = active;
      a.t += dt;
      const item = a.item;
      if (a.kind === "gear") {
        const k = Math.min(1, a.t / T_LAND);
        const spin = a.t < T_LAND ? (1 - easeOut(k)) * 14 : 0;
        item.position.copy(a.rest.p).add(new THREE.Vector3(0, (1 - easeOut(k)) * 2.2, (1 - easeOut(k)) * 0.6));
        item.rotation.set(a.rest.r.x, a.rest.r.y + spin, a.rest.r.z);
        item.scale.setScalar(0.3 + 0.7 * easeOut(Math.min(1, a.t / T_SPIN)) + (a.t < T_LAND ? (1 - k) * 0.6 : 0));
      } else {
        const k1 = Math.min(1, a.t / T_SPIN);
        const k2 = THREE.MathUtils.clamp((a.t - T_SPIN) / (T_LAND - T_SPIN), 0, 1);
        const y = THREE.MathUtils.lerp(4.6, 2.35, easeOut(k1)) + (k2 > 0 ? THREE.MathUtils.lerp(0, 0.2, easeOut(k2)) : 0);
        item.position.set(0, y, 0.7);
        item.rotation.set(0, a.t < T_LAND ? (1 - easeOut(Math.min(1, a.t / T_LAND))) * 18 : Math.sin(a.t * 2) * 0.35, 0);
        item.scale.setScalar(0.35 + 0.55 * easeOut(k1));
      }
      if (!a.niced && a.t >= T_NICE) {
        a.niced = true;
        nice.classList.add("on");
        ziji.cheer();
        ziji.celebrate();
        burst();
        fanfare();
      }
      if (a.t >= T_TAP) tap.classList.add("on");
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.v.y -= 9 * dt;
        s.mesh.position.addScaledVector(s.v, dt);
        s.mesh.rotation.x += dt * 9;
        if (s.mesh.position.y < 0.05) { s.mesh.removeFromParent(); s.mesh.geometry.dispose(); sparks.splice(i, 1); }
      }
      ring.scale.setScalar(1 + Math.sin(a.t * 6) * 0.05);
      if (a.t >= T_AUTO) finish();
    },
    render() {
      scene.background = BG;
      floor.visible = true;
      ziji.root.visible = pad.visible = ring.visible = true;
      frame(null);
      pixel.render(scene, camera);
    },
    /** Ziji wearing the current gear, framed in an element (the wardrobe). */
    renderPreview(rectEl) {
      if (active) return;
      ziji.setGear(worn());
      scene.background = PANEL;
      floor.visible = false;
      ziji.root.visible = pad.visible = ring.visible = !!rectEl;
      frame(rectEl);
      pixel.render(scene, camera);
    },
    dispose() {
      pixel.dispose();
      style.remove();
      root.remove();
    },
  };
}
