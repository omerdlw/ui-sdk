export interface Slide {
  /** Distance from the edge where reading starts, along the whole rail. */
  readonly start: number;
  readonly width: number;
}

/** A row that scrolls sideways, measured in the direction it is read. */
export interface Rail {
  readonly slides: readonly Slide[];
  /** What it shows at once, and how far it scrolls. */
  readonly view: number;
  readonly max: number;
  /** Space kept before the first slide and after the last. */
  readonly padding: number;
}

export type Align = "start" | "center";

const ROUNDING = 1;
/** Seconds a throw goes on, and the speed from which it leaves its slide. */
const REACH = 0.2;
const THROW = 250;

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max);

/** Where the rail rests for each slide; the last few often share the end. */
export const stopsOf = (
  { max, padding, slides, view }: Rail,
  align: Align,
): number[] =>
  slides.map(({ start, width }) =>
    clamp(
      align === "start" ? start - padding : start - (view - width) / 2,
      max,
    ),
  );

/** The slide whose stop is closest, the first of those that share one. */
export function stopAt(stops: readonly number[], offset: number): number {
  const distances = stops.map((stop) => Math.abs(stop - offset));
  const best = Math.min(...distances);
  return Math.max(
    distances.findIndex((distance) => distance < best + 0.5),
    0,
  );
}

export const offsetOf = (stops: readonly number[], index: number): number =>
  stops[clamp(index, stops.length - 1)] ?? 0;

/** The first and last slide in full sight; the last is before the first for none. */
export function spanOf(
  { slides, view }: Rail,
  offset: number,
): readonly [first: number, last: number] {
  const inSight = ({ start, width }: Slide) =>
    start >= offset - ROUNDING && start + width <= offset + view + ROUNDING;
  const first = slides.findIndex(inSight);
  return first < 0 ? [0, -1] : [first, slides.findLastIndex(inSight)];
}

/** Turns the page: what was cut off comes first, and never less than one slide. */
export function pageFrom(
  rail: Rail,
  stops: readonly number[],
  offset: number,
  step: 1 | -1,
): number {
  const { padding, slides, view } = rail;
  const now = stopAt(stops, offset);
  if (step === 1) {
    const cut = slides.findIndex(
      ({ start, width }) => start + width > offset + view + ROUNDING,
    );
    const later = stops.findIndex((stop) => stop > offset + ROUNDING);
    return Math.max(cut, later < 0 ? now : later);
  }
  const lead = slides.findIndex(
    ({ start }) => start >= offset + padding - ROUNDING,
  );
  const before = slides[(lead < 0 ? slides.length : lead) - 1];
  const end = before ? before.start + before.width : 0;
  const back = stops.findIndex(
    (stop) => stop + view - padding >= end - ROUNDING,
  );
  const earlier = stops.findLastIndex((stop) => stop < offset - ROUNDING);
  return Math.max(Math.min(back < 0 ? now : back, earlier), 0);
}

/** Where a drag that let go at `offset` comes to rest. */
export function landingOf(
  stops: readonly number[],
  from: number,
  offset: number,
  velocity: number,
): number {
  const landing = stopAt(stops, offset + velocity * REACH);
  if (Math.abs(velocity) < THROW || landing !== stopAt(stops, from))
    return landing;
  const next =
    velocity > 0
      ? stops.findIndex((stop) => stop > offset + ROUNDING)
      : stops.findLastIndex((stop) => stop < offset - ROUNDING);
  return next < 0 ? landing : next;
}
