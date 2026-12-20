// Crisp text. The game's two fonts are pixel fonts: VT323 is drawn on a 16-pixel grid and Press Start
// 2P on an 8-pixel one. At any in-between size the browser has to smear their pixels, so every text
// size here is a whole number of grid steps in real screen pixels, whatever the display's scaling.
//   --v: VT323, for reading (about 21 to 32 px).   --p: Press Start 2P, for titles and buttons.
export function fitText() {
  const set = () => {
    const d = window.devicePixelRatio || 1;
    const small = window.innerHeight < 520 || window.innerWidth < 760;
    const fit = (grid, least) => (grid * Math.max(1, Math.ceil((least * d) / grid - 0.01))) / d;
    const root = document.documentElement.style;
    root.setProperty("--v", `${fit(16, small ? 16 : 20)}px`);
    root.setProperty("--p", `${fit(8, small ? 10 : 11)}px`);
  };
  set();
  window.addEventListener("resize", set);
  return () => window.removeEventListener("resize", set);
}
