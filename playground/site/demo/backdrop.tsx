import {
  type AmbientPalette,
  ambientTheme,
  useAmbientTheme,
} from "@omerdlw/core/ambient";
import { defineTheme, ThemeProvider } from "@omerdlw/core/theme";
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { UploadIcon } from "../../icons";
import { useScheme } from "../scheme";
import { MOODS, readyScene, sceneOf } from "./scenes";

const KEPT = "ui-backdrop";
const YOURS = "Your picture";
const NAMES = ["Plain", "Moving", ...MOODS.map(({ name }) => name)];

/** The same on every page of the guide. A picture of the reader's own is never kept. */
let yours: string | null = null;
let chosen: string | null = null;
const listeners = new Set<() => void>();

const read = () => {
  if (chosen !== null) return chosen;
  const kept = localStorage.getItem(KEPT);
  return kept !== null && NAMES.includes(kept) ? kept : null;
};

const choose = (name: string) => {
  chosen = name;
  if (name !== YOURS) localStorage.setItem(KEPT, name);
  for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The address of a still, or null until it is painted. */
export function useScene(name: string): string | null {
  const [scene, setScene] = useState<{ name: string; src: string } | null>(
    null,
  );
  useEffect(() => {
    let wanted = true;
    void sceneOf(name)?.then((src) => {
      if (wanted) setScene({ name, src });
    });
    return () => {
      wanted = false;
    };
  }, [name]);
  return scene?.name === name ? scene.src : readyScene(name);
}

/** What the demo stands on, and the picture that lights the page, if it is one. */
export function useBackdrop(usual: string) {
  const name = useSyncExternalStore(subscribe, read) ?? usual;
  const scene = useScene(name);
  const picture = name === YOURS ? yours : scene;
  return { name, picture };
}

/** Kept outside: options made anew in a render are read anew, without end. */
const LIGHT = {
  dark: { analysis: { ground: "dark" } },
  light: { analysis: { ground: "light" } },
} as const;
const THEMES = [defineTheme(ambientTheme, { slots: { transition: "" } })];

/** The last light of each ground, so that the next page has it from the start. */
const last: Partial<Record<keyof typeof LIGHT, AmbientPalette>> = {};

function Shine({ picture }: { picture: string }) {
  const [dark] = useScheme();
  const ground = dark ? "dark" : "light";
  const { palette } = useAmbientTheme({
    image: picture,
    initialPalette: last[ground] ?? null,
    linger: 0,
    options: LIGHT[ground],
  });
  useEffect(() => {
    if (palette) last[ground] = palette;
  }, [ground, palette]);
  const lit = palette !== null;
  useLayoutEffect(() => {
    if (!lit) return;
    const page = document.documentElement;
    page.dataset.uiAmbient = "";
    return () => {
      delete page.dataset.uiAmbient;
    };
  }, [lit]);
  return null;
}

/** Lights the whole page, since a dialog or a toast leaves the stage. */
export function Light({ picture }: { picture: string | null }) {
  return (
    <ThemeProvider themes={THEMES}>
      {picture !== null && <Shine picture={picture} />}
    </ThemeProvider>
  );
}

export function Backdrop({
  children,
  name,
  picture,
}: {
  children: ReactNode;
  name: string;
  picture: string | null;
}) {
  return (
    <div
      className={
        name === "Moving" ? "site-moving" : picture ? "bg-cover bg-center" : ""
      }
      data-backdrop={name}
      style={picture ? { backgroundImage: `url("${picture}")` } : undefined}
    >
      {children}
    </div>
  );
}

const DOT =
  "size-7 cursor-pointer rounded-full bg-cover bg-center ring-1 ring-ui-border-strong outline-offset-2 outline-ui-foreground ring-inset aria-pressed:outline-2 focus-visible:outline-2 focus-visible:outline-ui-ring";

function Dot({
  chosen,
  className = "",
  name,
  style,
}: {
  chosen: boolean;
  className?: string;
  name: string;
  style?: CSSProperties;
}) {
  return (
    <button
      aria-label={name}
      aria-pressed={chosen}
      className={`${DOT} ${className}`}
      onClick={() => choose(name)}
      style={style}
      title={name}
      type="button"
    />
  );
}

export function BackdropPicker({ name }: { name: string }) {
  const file = useRef<HTMLInputElement>(null);
  return (
    <div
      aria-label="Background"
      className="flex flex-wrap items-center gap-2.5"
      role="group"
    >
      <Dot
        chosen={name === "Plain"}
        className="bg-ui-background"
        name="Plain"
      />
      <Dot chosen={name === "Moving"} className="site-moving" name="Moving" />
      <span aria-hidden className="mx-1 h-5 w-px bg-ui-border-strong" />
      {MOODS.map((mood) => (
        <Dot
          chosen={name === mood.name}
          key={mood.name}
          name={mood.name}
          style={{
            backgroundImage: `linear-gradient(150deg, ${mood.sky.join(", ")} 62%, ${mood.hills[0]} 62%)`,
          }}
        />
      ))}
      <button
        aria-label={YOURS}
        aria-pressed={name === YOURS}
        className={`${DOT} grid place-items-center text-ui-foreground`}
        onClick={() => file.current?.click()}
        title={YOURS}
        type="button"
      >
        <UploadIcon />
      </button>
      <input
        accept="image/*"
        aria-label="Picture file"
        className="hidden"
        onChange={({ target }) => {
          const picture = target.files?.[0];
          target.value = "";
          if (!picture) return;
          if (yours !== null) URL.revokeObjectURL(yours);
          yours = URL.createObjectURL(picture);
          choose(YOURS);
        }}
        ref={file}
        type="file"
      />
    </div>
  );
}
