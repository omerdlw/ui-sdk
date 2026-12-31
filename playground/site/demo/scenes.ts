interface Mood {
  readonly name: string;
  readonly sky: readonly [string, string, string];
  readonly lights: readonly string[];
  readonly hills: readonly [string, string, string];
}

/** Film-like stills in very different moods, painted here so nothing is fetched. */
export const MOODS: readonly Mood[] = [
  {
    name: "Neon",
    sky: ["#12062e", "#5b1a86", "#f0468f"],
    lights: ["#ff3fa0", "#29d3ff", "#ffb14a"],
    hills: ["#3a1466", "#1f0b40", "#0c0420"],
  },
  {
    name: "Dunes",
    sky: ["#7c3a1c", "#e08a3c", "#ffd59a"],
    lights: ["#fff0c8", "#ff9b45"],
    hills: ["#b8622c", "#7d3b1a", "#3c1a0c"],
  },
  {
    name: "Forest",
    sky: ["#0c2a20", "#2f6b48", "#c3dc9a"],
    lights: ["#e9ffc0", "#8fd07c"],
    hills: ["#265c3e", "#123a27", "#071a12"],
  },
  {
    name: "Ocean",
    sky: ["#04203f", "#0f6ea8", "#9be0ee"],
    lights: ["#eaffff", "#4bc6f0"],
    hills: ["#0e5583", "#083458", "#031728"],
  },
  {
    name: "Red room",
    sky: ["#2a0306", "#a3121c", "#ff6a4d"],
    lights: ["#ff5a48", "#ffd0b0"],
    hills: ["#7a0c14", "#45060b", "#1b0204"],
  },
  {
    name: "Noir",
    sky: ["#101010", "#6a6a6a", "#e4e4e4"],
    lights: ["#ffffff", "#bdbdbd"],
    hills: ["#4a4a4a", "#262626", "#0c0c0c"],
  },
  {
    name: "Snow",
    sky: ["#b9cbe0", "#e3ebf4", "#ffffff"],
    lights: ["#ffffff", "#ffe3cf"],
    hills: ["#c9d6e6", "#94a9c4", "#5b7192"],
  },
  {
    name: "Lemon",
    sky: ["#e8b400", "#ffd52e", "#fff2a8"],
    lights: ["#ffffff", "#ff7a3d"],
    hills: ["#e09a00", "#2f8f8a", "#123f46"],
  },
];

const WIDTH = 1600;
const HEIGHT = 1000;

/** The same picture on every load. */
function dice(seed: number) {
  let state = seed * 7919 + 17;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

async function paint({ hills, lights, sky }: Mood, seed: number) {
  const random = dice(seed + 1);
  const canvas = new OffscreenCanvas(WIDTH, HEIGHT);
  const pen = canvas.getContext("2d")!;
  const air = pen.createLinearGradient(0, 0, WIDTH * 0.2, HEIGHT * 0.8);
  sky.forEach((colour, at) => air.addColorStop(at / 2, colour));
  pen.fillStyle = air;
  pen.fillRect(0, 0, WIDTH, HEIGHT);

  for (let at = 0; at < 26; at++) {
    const x = random() * WIDTH;
    const y = random() * HEIGHT * 0.7;
    const r = at < 3 ? 260 + random() * 220 : 14 + random() * 70;
    const colour = lights[at % lights.length];
    const glow = pen.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, colour);
    glow.addColorStop(at < 3 ? 0.1 : 0.85, colour);
    glow.addColorStop(1, `${colour}00`);
    pen.globalAlpha = at < 3 ? 0.55 : 0.12 + random() * 0.45;
    pen.fillStyle = glow;
    pen.fillRect(x - r, y - r, r * 2, r * 2);
  }
  pen.globalAlpha = 1;

  hills.forEach((colour, row) => {
    const base = HEIGHT * (0.55 + row * 0.15);
    pen.fillStyle = colour;
    pen.beginPath();
    pen.moveTo(0, HEIGHT);
    let y = base;
    for (let x = 0; x <= WIDTH; x += 40) {
      y += (random() - 0.5) * 70 + (base - y) * 0.15;
      pen.lineTo(x, y);
    }
    pen.lineTo(WIDTH, HEIGHT);
    pen.fill();
    /* Trunks and windows: glass over a smooth picture has nothing to bend. */
    for (let x = 0; x < WIDTH; x += 9 + random() * 16) {
      const tall = 30 + random() * 80;
      pen.fillRect(x, base - tall, 3 + random() * 5, tall + 60);
    }
    for (let at = 0; at < 90; at++) {
      pen.fillStyle = lights[at % lights.length];
      pen.globalAlpha = 0.35 + random() * 0.6;
      pen.fillRect(random() * WIDTH, base + random() * 140, 4, 7);
    }
    pen.globalAlpha = 1;
  });
  const blob = await canvas.convertToBlob({ quality: 0.9, type: "image/jpeg" });
  return URL.createObjectURL(blob);
}

const painted = new Map<string, Promise<string>>();
const ready = new Map<string, string>();

/** The same, if it has been painted already. */
export const readyScene = (name: string) => ready.get(name) ?? null;

/** The address of a still, painted the first time it is asked for. */
export function sceneOf(name: string): Promise<string> | null {
  const at = MOODS.findIndex((mood) => mood.name === name);
  if (at < 0) return null;
  const known = painted.get(name) ?? paint(MOODS[at], at);
  painted.set(name, known);
  void known.then((src) => ready.set(name, src));
  return known;
}
