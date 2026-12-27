// Chunky pixel icons for Daily Build Progress: badges, Ziji's gear and the streak bolt.
// Each symbol is 12 x 12: "x" main color, "o" accent, "w" light, "." empty.

const S = {
  motorcycle: [
    "............", "........xx..", "..xxxx..xo..", "..xxxxxxx...", "....xxoxx...", "..o.xoox.o..",
    ".oooxxxxooo.", "oowoo..oowoo", "owwwo..owwwo", "oowoo..oowoo", ".ooo....ooo.", "............",
  ],
  airplane: [
    "............", ".....xx.....", ".....xx.....", ".....xx.....", "oxxxxxxxxxxo", "xxxxxxxxxxxx",
    ".....xx.....", ".....xx.....", ".....xx.....", "...xxxxxx...", "...o.xx.o...", "............",
  ],
  tractor: [
    "............", "..xxxxx.....", "..xwwwx..o..", "..xwwwx..o..", "..xwwxxxxxx.", ".ooooxxxxxx.",
    "ooooooxxxxx.", "oowwoox.ooo.", "oowwooxoowoo", "oooooo.oowoo", ".oooo...ooo.", "............",
  ],
  submarine: [
    "......xx....", "......x.....", "....xxxx....", "....xxxx....", "o.xxxxxxxxx.", "oxxxxxxxxxxx",
    "oxwwxwwxwwxx", "oxxxxxxxxxxx", "o.xxxxxxxxx.", "............", "............", "............",
  ],
  humanoid: [
    "....xxxx....", "...xoooox...", "...xwoowx...", "....xxxx....", "..xxxxxxxx..", ".xxxooooxxx.",
    ".x.xooooxxx.", ".x.xxxxxx.x.", ".o..xxxx..o.", "...xx..xx...", "...xx..xx...", "..ooo..ooo..",
  ],
  quadruped: [
    "............", ".........xx.", "........xxwx", ".xxxxxxxxxx.", "xxxxooxxxxx.", ".xxxxxxxxx..",
    ".xx.....xx..", "xx.....xx...", ".x......x...", ".xx.....xx..", "..o......o..", "............",
  ],
  drone: [
    "oooo....oooo", ".xx......xx.", ".xx......xx.", "..xx.xx.xx..", "...xxxxxx...", "...xwwwwx...",
    "...xxxxxx...", "..x......x..", ".....ww.....", "....oooo....", "....oooo....", "............",
  ],
  delta: [
    "xxxxxxxxxxxx", "..xx.xx.xx..", ".xx..xx..xx.", ".x...xx...x.", ".o...oo...o.", "..o..oo..o..",
    "...o.oo.o...", "....oooo....", ".....xx.....", ".....xx.....", "....wwww....", "xxxxxxxxxxxx",
  ],
  bolt: [
    "......xxxx..", ".....xxxx...", "....xxxx....", "...xxxx.....", "..xxxxxxxx..", ".....xxxx...",
    "....xxxx....", "...xxx......", "..xxx.......", "..xx........", "..x.........", "............",
  ],
  step: [
    "............", ".........xxx", ".........xox", "......xxxxox", "......xoooox", "...xxxxoooox",
    "...xoooooox", "xxxxoooooox", "xoooooooooox", "xxxxxxxxxxxx", "............", "............",
  ].map((r) => r.padEnd(12, ".")),
  camera: [
    "............", "...xxx......", ".xxxxxxxxxx.", ".xwwxxxxxxx.", ".xxxwwwwxxx.", ".xxwwoowwxx.",
    ".xxwoooowxx.", ".xxwoooowxx.", ".xxwwoowwxx.", ".xxxwwwwxxx.", ".xxxxxxxxxx.", "............",
  ],
  half: [
    "....xxxx....", "..xxooxxxx..", ".xooooxxxxx.", ".xooooxxxxx.", "xoooooxxxxxx", "xoooooxxxxxx",
    "xoooooxxxxxx", "xoooooxxxxxx", ".xooooxxxxx.", ".xooooxxxxx.", "..xxooxxxx..", "....xxxx....",
  ],
  book: [
    "............", ".xxxxxwxxxx.", ".xwwwxwxwwx.", ".xxxxxwxxxx.", ".xwwwxwxwwx.", ".xxxxxwxxxx.",
    ".xwwwxwxwwx.", ".xxxxxwxxxx.", ".xwwwxwxwwx.", ".xxxxxwxxxx.", ".oooooooooo.", "............",
  ],
  car: [
    "............", "............", "......x.....", ".....xxx....", "..xxxxxxxx..", ".xxxxxxxxxx.",
    ".xoox..xoox.", ".owwo..owwo.", ".owwo..owwo.", "..oo....oo..", "............", "............",
  ],
  arm: [
    "............", ".......xxxx.", "......x...x.", ".....x....o.", "....x.....oo", "...x........",
    "..ox........", "..oo........", "..xx........", ".xxxx.......", "oooooo......", "............",
  ],
  printer: [
    "xxxxxxxxxxxx", "x..........x", "x...oooo...x", "x....oo....x", "x.....o....x", "x..........x",
    "x...wwww...x", "x..xxxxxx..x", "x..........x", "xxxxxxxxxxxx", "x..........x", "xxxxxxxxxxxx",
  ],
  prosthetic: [
    "....x.x.....", "..x.x.x.x...", "..x.x.x.x...", "..x.x.x.x...", "..xxxxxxx.x.", "..xxxxxxxxx.",
    "..xxxxxxxx..", "..xxxxxxx...", "...xxxxx....", "...ooooo....", "...ooooo....", "...ooooo....",
  ],
  bioreactor: [
    "...oooooo...", "...oooooo...", "..xxxxxxxx..", "..x......x..", "..x.w..w.x..", "..xwwwwwwx..",
    "..xwww.wwx..", "..xwwwwwwx..", "..xww.wwwx..", "..xwwwwwwx..", "..xxxxxxxx..", "............",
  ],
  house: [
    ".....xx.....", "....xxxx....", "...xxxxxx...", "..xxxxxxxx..", ".xxxxxxxxxx.", "xxxxxxxxxxxx",
    ".xwwxxxxoox.", ".xwwxxxxoox.", ".xxxxxxxoox.", ".xxxxxxxoox.", ".xxxxxxxoox.", "............",
  ],
  shop: [
    "............", "xxxxxxxxxxxx", "owowowowowow", "owowowowowow", ".x........x.", ".xwwww.wwwx.",
    ".xwwww.wwwx.", ".xwwww.oowx.", ".xwwww.oowx.", ".xxxxx.oo.x.", "xxxxxxxxxxxx", "............",
  ],
  factory: [
    "............", "..........x.", "..........x.", ".x..x..x..x.", "xx.xx.xx.xxx", "xxxxxxxxxxxx",
    "xwwxwwxwwxxx", "xxxxxxxxxxxx", "xxxxxxxxxxxx", "xxxxx..xxxxx", "xxxxx..xxxxx", "............",
  ],
  road: [
    "............", "............", "............", "............", "oxxxxxxxxxxo", "xxxxxxxxxxxx",
    "xwwx.xwwx.wx", "xxxxxxxxxxxx", "oxxxxxxxxxxo", "ooooooooooo.", "............", "............",
  ],
  bridge: [
    "............", "............", "............", "............", "xxxxxxxxxxxx", "oooooooooooo",
    "x..x....x..x", "x..x....x..x", "x..x....x..x", "x..x....x..x", "wwwwwwwwwwww", "............",
  ],
  tower: [
    "...xxxxxx...", "..xxxxxxxx..", "..xwwxxxxx..", "..xxxxxxxx..", "...xxxxxx...", "...o.oo.o...",
    "...oo..oo...", "...o.oo.o...", "...oo..oo...", "...o.oo.o...", "...o....o...", "..oo....oo..",
  ],
  metro: [
    "....xxxx....", "..xxxxxxxx..", ".xx......xx.", "xx.wwwwww.xx", "x..wowwow..x", "x..wwwwww..x",
    "x..wwwwww..x", "x...o..o...x", "x.oooooooo.x", "xxxxxxxxxxxx", "............", "............",
  ],
  rocket: [
    ".....xx.....", "....xxxx....", "....xwwx....", "....xwwx....", "....xxxx....", "....xxxx....",
    "...xxxxxx...", "..xxxxxxxx..", "..x.xxxx.x..", ".....oo.....", "....o..o....", ".....oo.....",
  ],
  satellite: [
    "............", "...........x", "..........x.", "xxx..xx..xxx", "xwx.xxxx.xwx", "xxxoxxxxoxxx",
    "xwx.xxxx.xwx", "xxx..xx..xxx", "............", "............", "............", "............",
  ],
  rover: [
    "........w...", "........x...", "........x...", "..xxxxxxxx..", "..xxxxxxxx..", ".o...oo...o.",
    "..o.o..o.o..", "...o....o...", "xx..xx..xx..", "xx..xx..xx..", "............", "............",
  ],
  dish: [
    "x..........x", "x..........x", ".x........x.", ".x...w....x.", "..xx.o..xx..", "....xxxx....",
    ".....oo.....", ".....oo.....", ".....oo.....", "....oooo....", "...oooooo...", "............",
  ],
  station: [
    "............", "xxx......xxx", "xwx......xwx", "xxxoooooooxx", "xwx..o.o.xwx", "xxx.xxxxxxxx",
    "....xwwwwx..", "....xxxxxx..", "............", "............", "............", "............",
  ],
  generator: [
    "............", "...xxxxxx...", "..xwwwwwwx..", ".xw.oooo.wx.", ".xw.o..o.wx.", ".xw.o..o.wx.",
    ".xw.oooo.wx.", "..xwwwwwwx..", "...xxxxxx...", "....x..x....", "..xxxxxxxx..", "............",
  ],
  wind: [
    ".....x......", ".....x......", ".....x......", "......x.....", ".....oxxx...", "....xo...xx.",
    "...x.o......", "..x..o......", ".....o......", ".....o......", "....ooo.....", "...ooooo....",
  ],
  solar: [
    "..........o.", ".........ooo", "..........o.", "............", "xxxxxxxx....", "xwxwxwxwx...",
    ".xxxxxxxxx..", ".xwxwxwxwx..", "..xxxxxxxxx.", ".....oo.....", ".....oo.....", "...oooooo...",
  ],
  transformer: [
    "..w..w..w...", "..o..o..o...", "..o..o..o...", ".xxxxxxxxxx.", ".xwxxxxxxwx.", ".xwxxxxxxwx.",
    ".xwxxxxxxwx.", ".xwxxxxxxwx.", ".xxxxxxxxxx.", "..o......o..", ".oooooooooo.", "............",
  ],
  pylon: [
    ".....x......", "..xxxxxxx...", "..o..x..o...", "....xxx.....", ".xxxxxxxxx..", ".o..x.x..o..",
    "...x...x....", "...xx.xx....", "..x.x.x.x...", "..x..x..x...", ".x.x...x.x..", ".x.......x..",
  ],
  gridbattery: [
    "............", ".xxxxxxxxxx.", ".xwwxwwxwwx.", ".xooxooxoox.", ".xooxooxoox.", ".xooxooxoox.",
    ".xooxooxoox.", ".xxxxxxxxxx.", ".x........x.", ".xxxxxxxxxx.", "............", "............",
  ],
  motor: [
    "............", "...xxxxxx...", "..xooooooxx.", ".xxooooooxxw", ".xxooooooxxw", ".xxooooooxxw",
    "..xooooooxx.", "...xxxxxx...", "..o......o..", ".oooooooooo.", "............", "............",
  ],
  dcmotor: [
    "............", "............", "..xxxxxx..o.", ".xxwwwwxx.o.", "oxwwwwwwxxxx", "oxwwwwwwxxxx",
    ".xxwwwwxx.o.", "..xxxxxx..o.", "...o..o.....", "..oooooo....", "............", "............",
  ],
  ecg: [
    "............", "............", "............", "......x.....", "......x.....", ".....x.x....",
    "xxxx.x.x.ooo", "....xx..x...", "....x...x...", "........x...", "............", "............",
  ],
  ventilator: [
    "....oooo....", "....o..o....", ".....oo.....", "..xx.oo.xx..", ".xwwx..xwwx.", ".xwwx..xwwx.",
    ".xwwx..xwwx.", ".xwwxxxxwwx.", "..xxx..xxx..", "............", "oooooooooooo", "............",
  ],
  dialysis: [
    "..xxxxxxxx..", "..x......x..", "..xxxxxxxx..", "...xwxwxw...", "...xwxwxw...", "...xwxwxw...",
    "...xwxwxw...", "..xxxxxxxx..", "..x......x..", "..xxxxxxxx..", "ooo......www", "............",
  ],
  infusion: [
    "....xxxx....", "....xwwx....", "....xwwx....", "....xwwx....", ".....xx.....", ".....o......",
    ".....o......", "......oo....", "........oo..", "..........ox", "...........x", "............",
  ],
  ultrasound: [
    "............", "....xxxx....", "....xxxx....", ".....xx.....", "....o..o....", "...o.ww.o...",
    "..o.w..w.o..", ".o.w....w.o.", "o..w....w..o", "...w.xx.w...", "....w..w....", "............",
  ],
  fridge: [
    "...xxxxxx...", "...xowwwx...", "...xowwwx...", "...xxxxxx...", "...xowwwx...", "...xowwwx...",
    "...xowwwx...", "...xowwwx...", "...xowwwx...", "...xxxxxx...", "...x....x...", "............",
  ],
  pyrolysis: [
    "......xx....", "......xx....", ".....o..o...", "..xxxxxxxx..", ".xwwwwwwwwx.", ".xwoowwoowx.",
    ".xwwwwwwwwx.", "..xxxxxxxx..", "...o.o.o.o..", "..o.o.o.o...", "............", "............",
  ],
  maglevheart: [
    "...xx..xx...", "...xx..xx...", "..xxxxxxxx..", ".xxwwwwwwxx.", ".xwwoxxowwx.", ".xwwxooxwwx.",
    ".xwwoxxowwx.", ".xxwwwwwwxx.", "..xxxxxxxx..", "....xxxx....", "............", "............",
  ],
  distillation: [
    ".....xxxx...", "....xwwwwx..", "....xoooox..", "....xwwwwx..", "....xoooox..", "....xwwwwx..",
    "..x.xoooox..", "..xxxwwwwx..", "....xoooox..", "....xwwwwx..", "...xxxxxxxx.", "............",
  ],
  electrolyzer: [
    "............", "..xx....xx..", ".xwwx..xoox.", ".xwwx..xoox.", ".xwwx..xoox.", ".x.wx..x.ox.",
    ".x..x..x..x.", ".x.wx..x..x.", ".xxxx..xxxx.", "...x....x...", "...xxxxxx...", "............",
  ],
  goggles: [
    "............", "............", "............", "x..........x", "xooooxxoooox", "xowwoxxowwox",
    "xowooxxowoox", "xooooxxoooox", "x..........x", "............", "............", "............",
  ],
  hardhat: [
    "............", "............", ".....xx.....", "...xxxxxx...", "..xxwxxwxx..", "..xxwxxwxx..",
    ".xxxxxxxxxx.", "xxxxxxxxxxxx", "oooooooooooo", "............", "............", "............",
  ],
  belt: [
    "............", "............", "............", "xxxxxxxxxxxx", "xxxxowwoxxxx", "oooowxxwoooo",
    "xxxxowwoxxxx", "xxxxxxxxxxxx", ".oo......oo.", ".oo......oo.", ".oo......oo.", "............",
  ],
  wrench: [
    ".........xx.", "........x..x", ".........x.x", "........xxx.", ".......xxx..", "......xxx...",
    ".....xxx....", "....xxx.....", ".xxxxx......", "x..xx.......", "x.x.........", ".x..........",
  ],
};

const DIGITS = { 3: ["xxx", "..x", "xxx", "..x", "xxx"], 7: ["xxx", "..x", ".x.", ".x.", ".x."] };

const LIME = "#39FF14";
const GOLD = "#ffd34d";
const AMBER = "#ffb34a";
const STYLE = {
  first_step: { sym: "step", ring: LIME, x: LIME, o: "#1d8a0a" },
  first_photo: { sym: "camera", ring: LIME, x: "#B3AA9D", o: "#24242c", w: "#7fd8ff" },
  streak3: { sym: "bolt", ring: AMBER, x: "#ffe066", digit: 3 },
  streak7: { sym: "bolt", ring: AMBER, x: "#ffe066", digit: 7 },
  halfway: { sym: "half", ring: LIME, x: LIME, o: "#24242c" },
  diary: { sym: "book", ring: LIME, x: "#c8693a", o: "#7a4a24", w: "#E6E0D2" },
  goggles: { sym: "goggles", ring: LIME, x: "#24242c", o: "#7fd8ff", w: "#E6E0D2", square: true },
  hardhat: { sym: "hardhat", ring: LIME, x: "#ffcc22", o: "#a88200", w: "#fff1a6", square: true },
  belt: { sym: "belt", ring: LIME, x: "#7a4a24", o: "#b07a3e", w: "#B3AA9D", square: true },
  wrench: { sym: "wrench", ring: GOLD, x: GOLD, square: true },
};
for (const id of ["dcmotor", "car", "arm", "printer", "prosthetic", "bioreactor", "house", "shop", "factory", "road", "bridge", "tower", "metro", "rocket", "satellite", "rover", "dish", "station", "generator", "wind", "solar", "transformer", "pylon", "gridbattery", "motor", "ecg", "ventilator", "dialysis", "infusion", "ultrasound", "fridge", "pyrolysis", "maglevheart", "distillation", "electrolyzer", "motorcycle", "airplane", "tractor", "submarine", "humanoid", "quadruped", "drone", "delta"]) {
  STYLE[`complete_${id}`] = { sym: id, ring: GOLD, x: GOLD, o: "#a87a10", w: "#fff1a6" };
}

const cache = new Map();
/** A 20 x 20 pixel icon as a canvas; locked icons are drawn in greys. */
export function iconCanvas(id, locked = false) {
  const key = `${id}|${locked}`;
  if (cache.has(key)) return cache.get(key);
  const st = id === "streak" ? { sym: "bolt", x: "#ffe066", bare: true } : STYLE[id];
  const c = document.createElement("canvas");
  c.width = c.height = 20;
  const g = c.getContext("2d");
  const grey = (col) => (locked ? "#4a4a58" : col);
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  if (!st.bare) {
    // Chunky medal: octagon (badges) or square tile (gear) with a 2-pixel ring.
    for (let y = 0; y < 20; y++) {
      for (let x = 0; x < 20; x++) {
        const cut = st.square ? 1 : 4;
        const corner = Math.min(x, 19 - x) + Math.min(y, 19 - y);
        if (corner < cut) continue;
        const edge = Math.min(x, y, 19 - x, 19 - y) < 2 || corner < cut + 2;
        px(x, y, edge ? grey(st.ring) : locked ? "#22222a" : "#1A1A22");
      }
    }
    if (!locked) { g.fillStyle = "#000"; g.fillRect(2, 18, 16, 1); }
  }
  const rows = S[st.sym];
  const ox = st.bare ? 4 : 4;
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === ".") return;
    px(ox + x, 4 + y, grey(st[ch] ?? st.x));
  }));
  if (st.digit) {
    DIGITS[st.digit].forEach((row, y) => [...row].forEach((ch, x) => { if (ch === "x") px(13 + x, 12 + y, locked ? "#6e6a63" : "#E6E0D2"); }));
  }
  cache.set(key, c);
  return c;
}

// Published games allow blob images, but not data: image URLs.
export function canvasImageURL(canvas) {
  const encoded = canvas.toDataURL("image/png").split(",")[1];
  const bytes = Uint8Array.from(atob(encoded), (ch) => ch.charCodeAt(0));
  return URL.createObjectURL(new Blob([bytes], { type: "image/png" }));
}

export function iconURL(id, locked = false) {
  const c = iconCanvas(id, locked);
  c._url ??= canvasImageURL(c);
  return c._url;
}
