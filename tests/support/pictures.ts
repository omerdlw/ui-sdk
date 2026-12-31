let made = 0;

/** A picture no browser has seen before. */
export function picture(width = 40, height = 20): string {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  made += 1;
  context.fillStyle = `hsl(${(made * 47) % 360} 60% 50%)`;
  context.fillRect(0, 0, width, height);
  return canvas.toDataURL();
}

export const BROKEN = "data:image/png;base64,AAAA";

/** Resolves once the browser holds the picture. */
export async function known(source: string): Promise<string> {
  const image = new Image();
  image.src = source;
  await image.decode();
  return source;
}
