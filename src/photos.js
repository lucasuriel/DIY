// The learner's build photos. They stay in this browser's own storage (IndexedDB) on this device
// and are never uploaded. Each photo is shrunk to at most 1280 px on its long side before saving.
import { storageKey } from "../core/paths.js";

export const MAX_PER_STEP = 5;
const LONG_SIDE = 1280;
const QUALITY = 0.8;
let dbPromise = null;

function open() {
  dbPromise ??= new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(storageKey("photos"), 1);
      req.onupgradeneeded = () => {
        const store = req.result.createObjectStore("photos", { keyPath: "id", autoIncrement: true });
        store.createIndex("machine", "machine");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error("photo storage blocked"));
    } catch (e) {
      reject(e);
    }
  });
  return dbPromise;
}
async function run(mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("photos", mode);
    let out;
    const r = fn(tx.objectStore("photos"));
    if (r) r.onsuccess = () => { out = r.result; };
    tx.oncomplete = () => resolve(out);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

/** Whether photos can be kept in this browser at all. */
export async function available() {
  try {
    await open();
    return true;
  } catch {
    return false;
  }
}

/** All of a machine's photos, in step order, oldest first within a step. */
export async function list(machine) {
  const all = (await run("readonly", (s) => s.index("machine").getAll(machine))) ?? [];
  return all.sort((a, b) => a.step - b.step || a.created - b.created);
}

/** Shrinks an image file to a JPEG blob no longer than LONG_SIDE on its long side. */
export async function shrink(file) {
  let src;
  try {
    src = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    src = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("not an image"));
      img.src = URL.createObjectURL(file);
    });
  }
  const w = src.width;
  const h = src.height;
  const k = Math.min(1, LONG_SIDE / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
  src.close?.();
  return new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("could not save"))), "image/jpeg", QUALITY));
}

export async function add(machine, step, file) {
  const blob = await shrink(file);
  const rec = { machine, step, created: Date.now(), caption: "", blob };
  rec.id = await run("readwrite", (s) => s.add(rec));
  return rec;
}

export async function replace(rec, file) {
  const blob = await shrink(file);
  const next = { ...rec, blob, created: rec.created };
  delete next.url;
  await run("readwrite", (s) => s.put(next));
  revoke(rec);
  return next;
}

export async function setCaption(rec, caption) {
  const next = { ...rec, caption: String(caption).slice(0, 80) };
  delete next.url;
  await run("readwrite", (s) => s.put(next));
  rec.caption = next.caption;
  return rec;
}

export async function remove(rec) {
  await run("readwrite", (s) => s.delete(rec.id));
  revoke(rec);
}

const urls = new Map();
/** An object URL for a photo, made once and kept until the photo is replaced or deleted. */
export function urlOf(rec) {
  if (!urls.has(rec.id) || urls.get(rec.id).blob !== rec.blob) {
    if (urls.has(rec.id)) URL.revokeObjectURL(urls.get(rec.id).url);
    urls.set(rec.id, { blob: rec.blob, url: URL.createObjectURL(rec.blob) });
  }
  return urls.get(rec.id).url;
}
function revoke(rec) {
  const u = urls.get(rec.id);
  if (u) URL.revokeObjectURL(u.url);
  urls.delete(rec.id);
}
