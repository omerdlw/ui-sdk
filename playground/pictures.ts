/** Drawn here, so the site needs no network. */
const landscape = (
  [sky, light, far, middle, near]: readonly string[],
  shift: number,
) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".75" stop-color="${light}"/></linearGradient></defs><rect width="600" height="400" fill="url(#s)"/><circle cx="${420 - shift}" cy="140" r="26" fill="#fff" opacity=".75"/><path d="M0 ${250 - shift / 6} 110 180 190 230 ${300 + shift / 3} 130 420 235 510 190 600 ${240 - shift / 8}V400H0Z" fill="${far}"/><path d="M0 300 ${150 + shift / 4} 235 290 300 430 225 600 305V400H0Z" fill="${middle}"/><path d="M0 345 ${200 + shift / 2} 300 380 350 600 310V400H0Z" fill="${near}"/></svg>`,
  )}`;

const COLOURS = {
  "Mountain range at dawn": [
    "#8fa6c4",
    "#f1d9c7",
    "#8a97b3",
    "#5d6b8a",
    "#333f5c",
  ],
  "Valley in morning fog": [
    "#c3d0d3",
    "#eef0ea",
    "#a3b5b3",
    "#6f8a86",
    "#3d5653",
  ],
  "Ridge at dusk": ["#4c5578", "#dba38c", "#6d6385", "#463f63", "#262540"],
  "Coastal hills in summer": [
    "#8dbbd6",
    "#e6f0ee",
    "#8fb0a8",
    "#5f8a78",
    "#32594c",
  ],
  "Desert plateau at noon": [
    "#a9c3d1",
    "#f3e3c8",
    "#d3a883",
    "#a97955",
    "#6b4733",
  ],
  "Northern hills in winter": [
    "#a9b6c6",
    "#eff3f7",
    "#cdd7e1",
    "#93a3b5",
    "#55667b",
  ],
} as const;

export const pictures = Object.entries(COLOURS).map(([alt, colours], at) => ({
  alt,
  src: landscape(colours, at * 45),
}));
