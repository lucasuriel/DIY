// Daily Build Progress: which real-world guide steps the learner has done (and on which day), the
// streak with its one free rest day a week, badges and Ziji's gear. Kept in a small save slot;
// photos live in photos.js. Every number shown comes from what is stored here.
import { GUIDES } from "./guides/index.js";

export const MACHINE_IDS = ["car", "arm", "printer", "prosthetic", "bioreactor"];
// The Civil Yard's structures follow the same daily progress (the gear rules count machines only).
export const STRUCTURE_IDS = ["house", "shop", "factory", "road", "bridge", "tower", "metro"];
// The Space Port's projects too.
export const SPACE_IDS = ["rocket", "satellite", "rover", "dish", "station"];
// And the Power Yard's machines.
export const POWER_IDS = ["generator", "wind", "solar", "transformer", "pylon", "gridbattery", "motor"];
// And the Med Lab's projects.
export const MED_IDS = ["ecg", "ventilator", "dialysis", "infusion", "ultrasound"];
export const CHEM_IDS = ["fridge", "pyrolysis", "maglevheart", "distillation", "electrolyzer"];
// And the newer vehicles (Workshop) and robots (Bot Forge).
export const VEHICLE_IDS = ["motorcycle", "airplane", "tractor", "submarine"];
export const ROBOT_IDS = ["humanoid", "quadruped", "drone", "delta"];
export const BUILD_IDS = [...MACHINE_IDS, ...STRUCTURE_IDS, ...SPACE_IDS, ...POWER_IDS, ...MED_IDS, ...CHEM_IDS, ...VEHICLE_IDS, ...ROBOT_IDS];
export const BADGES = ["first_step", "first_photo", "streak3", "streak7", "halfway", "diary", ...BUILD_IDS.map((id) => `complete_${id}`)];
export const GEAR = ["goggles", "hardhat", "belt", "wrench"];
const DIARY_STEPS = 5;

const pad = (n) => String(n).padStart(2, "0");
/** A local calendar day as YYYY-MM-DD. */
export const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return dayKey(d); };
/** The Monday that starts the day's week. */
const weekKey = (k) => { const d = parse(k); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d); };
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);

const EMPTY = () => ({ machines: {}, badges: {}, gear: {}, wear: {}, recent: null, seen: null });

/**
 * The streak ending today (or yesterday, while today's task is still to do). A missed day is
 * covered by the week's one rest day when the day before it was a build day.
 */
export function streakOf(dates, today) {
  let d = dates.has(today) ? today : addDays(today, -1);
  let count = 0;
  let rest = null;
  const weeks = new Set();
  for (;;) {
    if (dates.has(d)) {
      count++;
      d = addDays(d, -1);
      continue;
    }
    const w = weekKey(d);
    if (!weeks.has(w) && dates.has(addDays(d, -1))) {
      weeks.add(w);
      rest ??= d;
      d = addDays(d, -1);
      continue;
    }
    break;
  }
  return { count, rest: count ? rest : null };
}

export function createDaily({ saves, now = () => new Date() } = {}) {
  let slot = null;
  try {
    slot = saves?.slot?.("daily", { version: 1, initial: EMPTY() }) ?? null;
  } catch {
    slot = null;
  }
  let mem = { ...EMPTY(), ...(structuredClone(slot?.value ?? {}) || {}) };
  const listeners = new Set();
  const today = () => dayKey(now());
  function write() {
    try { slot?.set(structuredClone(mem)); } catch { /* the game keeps playing without saves */ }
    for (const fn of listeners) fn();
  }
  const mach = (id) => (mem.machines[id] ??= { done: {}, photos: {} });
  const total = (id) => GUIDES[id]?.steps.length ?? 0;
  const doneCount = (id) => Object.keys(mem.machines[id]?.done ?? {}).length;
  const isDone = (id, n) => !!mem.machines[id]?.done?.[n];
  function nextStep(id) {
    for (let n = 1; n <= total(id); n++) if (!isDone(id, n)) return n;
    return null;
  }
  function dates(id) {
    const s = new Set();
    for (const [mid, m] of Object.entries(mem.machines)) if (!id || mid === id) for (const d of Object.values(m.done ?? {})) s.add(d);
    return s;
  }
  const streak = (id) => streakOf(dates(id), today());
  function lastDone(id) {
    let best = null;
    for (const [mid, m] of Object.entries(mem.machines)) {
      if (id && mid !== id) continue;
      for (const [n, d] of Object.entries(m.done ?? {})) {
        if (!best || d > best.date || (d === best.date && (mid === best.id ? Number(n) > best.step : false))) best = { id: mid, step: Number(n), date: d };
      }
    }
    return best;
  }
  const photoSteps = (id) => Object.keys(mem.machines[id]?.photos ?? {}).length;
  const photoCount = (id) => Object.values(mem.machines[id]?.photos ?? {}).reduce((a, b) => a + b, 0);

  /** Grants whatever has just been earned; returns the new unlocks in the order they show. */
  function evaluate() {
    const out = [];
    const give = (kind, id) => {
      const store = kind === "badge" ? mem.badges : mem.gear;
      if (store[id]) return;
      store[id] = today();
      if (kind === "gear") mem.wear[id] = true;
      out.push({ kind, id });
    };
    const ids = BUILD_IDS.filter((id) => GUIDES[id]);
    const s = streak().count;
    if (ids.some((id) => doneCount(id) > 0)) give("badge", "first_step");
    if (ids.some((id) => photoSteps(id) > 0)) give("badge", "first_photo");
    if (s >= 3) { give("badge", "streak3"); give("gear", "goggles"); }
    if (s >= 7) { give("badge", "streak7"); give("gear", "hardhat"); }
    if (ids.some((id) => total(id) && doneCount(id) >= Math.ceil(total(id) / 2))) give("badge", "halfway");
    if (ids.reduce((a, id) => a + photoSteps(id), 0) >= DIARY_STEPS) give("badge", "diary");
    const complete = ids.filter((id) => total(id) && doneCount(id) >= total(id));
    for (const id of complete) give("badge", `complete_${id}`);
    const machinesDone = complete.filter((id) => MACHINE_IDS.includes(id));
    if (machinesDone.length) give("gear", "belt");
    if (machinesDone.length === MACHINE_IDS.length) give("gear", "wrench");
    return out;
  }

  return {
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    today,
    total,
    doneCount,
    isDone,
    nextStep,
    doneDate: (id, n) => mem.machines[id]?.done?.[n] ?? null,
    canMark: (id, n) => nextStep(id) === n,
    streak,
    lastDone,
    photoSteps,
    photoCount,
    stepPhotos: (id, n) => mem.machines[id]?.photos?.[n] ?? 0,
    hasBadge: (id) => !!mem.badges[id],
    badgeDate: (id) => mem.badges[id] ?? null,
    hasGear: (id) => !!mem.gear[id],
    wearing: (id) => !!mem.gear[id] && !!mem.wear[id],
    started: (id) => doneCount(id) > 0 || photoSteps(id) > 0,
    /** The machine the learner worked on last. */
    recent() {
      if (mem.recent && GUIDES[mem.recent]) return mem.recent;
      return lastDone()?.id ?? null;
    },
    /** Marks a step done today. Steps go in order, so none is ever skipped. */
    mark(id, n) {
      if (nextStep(id) !== n) return null;
      const before = dates().has(today());
      const m = mach(id);
      m.done[n] = today();
      mem.recent = id;
      const unlocks = evaluate();
      write();
      return { unlocks, firstToday: !before, streak: streak().count, complete: doneCount(id) >= total(id) };
    },
    /** Undoes the latest done step only (a tap by mistake); badges once earned stay. */
    unmark(id, n) {
      if (!isDone(id, n) || (n < total(id) && isDone(id, n + 1))) return false;
      delete mach(id).done[n];
      write();
      return true;
    },
    /** Records how many photos a step has, after photos.js saved or deleted one. */
    setPhotos(id, n, count) {
      const m = mach(id);
      if (count > 0) m.photos[n] = count;
      else delete m.photos[n];
      if (count > 0) mem.recent = id;
      const unlocks = evaluate();
      write();
      return unlocks;
    },
    setWear(id, on) {
      if (!mem.gear[id]) return;
      mem.wear[id] = !!on;
      write();
    },
    /**
     * Once a day, after a gap: whether the rest day kept the streak or the learner is coming back.
     * Never shames; returns null when there is nothing to say.
     */
    welcome() {
      const t = today();
      if (mem.seen === t) return null;
      mem.seen = t;
      write();
      const last = lastDone();
      if (!last || daysBetween(last.date, t) < 2) return null;
      const s = streak();
      return { kind: s.count ? "rest" : "back", machine: last.id, streak: s.count };
    },
  };
}
