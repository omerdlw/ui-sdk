import {
  Children,
  type ComponentProps,
  type CSSProperties,
  type FocusEvent,
  isValidElement,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
} from "react";

import { mergeProps, stepFrom, stepOf, useFocusRing } from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  useGlide,
  type VariantsOf,
} from "../../system";
import { Arrow } from "./arrow";
import { Dots } from "./dots";
import { carousel } from "./spec";
import { useEdge } from "./use-edge";

type Spec = typeof carousel;

/** What a screen reader says; English when left out. */
export interface CarouselLabels {
  readonly carousel?: string;
  readonly slide?: string;
  readonly next?: string;
  readonly previous?: string;
  readonly goTo?: (position: number) => string;
  readonly position?: (position: number, count: number) => string;
}

type CarouselOwnProps = VariantsOf<Spec> & {
  /** Each child becomes a slide. */
  readonly children: ReactNode;
  /** The slide it rests at; changing it travels there. */
  readonly index?: number;
  readonly defaultIndex?: number;
  /** Called when someone moved it to another slide, once per trip. */
  readonly onChange?: (index: number) => void;
  /** Slides in sight at once, `1.2` for a glimpse of the next. Without it they keep their own width. */
  readonly perView?: number;
  readonly arrows?: boolean;
  readonly dots?: boolean;
  /** The last slide is a view away at most: time to load more. */
  readonly onNearEnd?: () => void;
  readonly labels?: CarouselLabels;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type CarouselProps = CarouselOwnProps &
  Omit<ComponentProps<"div">, keyof CarouselOwnProps | "role">;

const LABELS: Required<CarouselLabels> = {
  carousel: "carousel",
  goTo: (position) => `Go to slide ${position}`,
  next: "Next",
  position: (position, count) => `${position} of ${count}`,
  previous: "Previous",
  slide: "slide",
};

const TAKES_FOCUS =
  "a[href], button:not(:disabled), [tabindex]:not([tabindex='-1'])";
const KEEPS_ARROWS =
  "input, textarea, select, [contenteditable], [role=slider], [role=radiogroup]";

const keyOf = (slide: ReactNode, at: number) =>
  isValidElement(slide) ? (slide.key ?? String(at)) : String(at);

const widthFor = (perView: number | undefined): CSSProperties | undefined =>
  perView === undefined
    ? undefined
    : {
        flexBasis: `calc((100% - ${Math.ceil(perView) - 1} * var(--ui-carousel-gap)) / ${perView})`,
      };

export function Carousel({
  align,
  arrows = true,
  children,
  className,
  defaultIndex = 0,
  dots = false,
  gap,
  index,
  labels,
  look,
  motion,
  onChange,
  onNearEnd,
  perView,
  ...element
}: CarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const ring = useFocusRing();
  const slides = Children.toArray(children);
  const count = slides.length;
  const words = { ...LABELS, ...labels };

  const parts = useComponent(carousel, {
    look: { ...look, root: [look?.root, className] },
    motion,
    variants: { align, gap },
  });
  const order = slides.map(keyOf).join("\n");
  const { dragging, goTo, props, sight, turn } = useGlide({
    align: align ?? "start",
    clock: parts.clock,
    move: parts.motionOf("track").move,
    onSettle: (next) => onChange?.(next),
    order,
    start: index ?? defaultIndex,
    track,
  });

  useEdge(track, order);

  const follow = useEffectEvent((next: number) => {
    if (next !== sight.current) goTo(next, true);
  });
  useEffect(() => {
    if (index !== undefined) follow(index);
  }, [index]);

  const reachEnd = useEffectEvent(() => onNearEnd?.());
  const nearEnd = sight.ready && sight.nearEnd;
  useEffect(() => {
    if (nearEnd) reachEnd();
  }, [count, nearEnd]);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const { altKey, ctrlKey, currentTarget, defaultPrevented, key, metaKey } =
      event;
    const target = event.target as Element;
    if (defaultPrevented || altKey || ctrlKey || metaKey) return;
    if (/^Arrow(Up|Down)$/.test(key) || target.closest(KEEPS_ARROWS)) return;
    const { direction } = getComputedStyle(currentTarget);
    const step = stepOf(key, direction === "rtl");
    if (!step) return;
    event.preventDefault();
    const list = Array.from(currentTarget.children);
    const within = list.findIndex((slide) => slide.contains(target));
    const next = stepFrom(
      within < 0 ? sight.current : within,
      step,
      list.map(() => true),
      false,
    );
    if (within >= 0)
      list[next]
        ?.querySelector<HTMLElement>(TAKES_FOCUS)
        ?.focus({ preventScroll: true });
    goTo(next);
  };

  return (
    <Part
      aria-roledescription={words.carousel}
      {...element}
      as="div"
      of={parts}
      part="root"
      role="group"
    >
      <Part as="div" of={parts} part="stage">
        {arrows && (
          <Arrow
            label={words.previous}
            onPress={() => turn(-1)}
            open={sight.ready && !sight.atStart}
            parts={parts}
            side="previous"
          />
        )}
        <Part
          {...mergeProps(props, {
            onBlur: ring.props.onBlur,
            onFocus: (event: FocusEvent) => {
              if (event.target === event.currentTarget)
                ring.props.onFocus(event);
            },
            onKeyDown,
          })}
          as="div"
          focused={ring.focused}
          of={parts}
          part="track"
          ref={track}
          states={{ dragging }}
          tabIndex={0}
        >
          {slides.map((slide, at) => (
            <Part
              aria-label={words.position(at + 1, count)}
              aria-roledescription={words.slide}
              as="div"
              key={keyOf(slide, at)}
              of={parts}
              part="slide"
              role="group"
              states={{
                current: at === sight.current,
                outside: at < sight.first || at > sight.last,
              }}
              style={widthFor(perView)}
            >
              {slide}
            </Part>
          ))}
        </Part>
        {arrows && (
          <Arrow
            label={words.next}
            onPress={() => turn(1)}
            open={sight.ready && !sight.atEnd}
            parts={parts}
            side="next"
          />
        )}
      </Part>
      {dots && sight.stops > 1 && (
        <Dots
          count={sight.stops}
          current={sight.current}
          labelOf={words.goTo}
          onGo={goTo}
          parts={parts}
        />
      )}
    </Part>
  );
}
