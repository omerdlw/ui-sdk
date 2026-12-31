import {
  type RefObject,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

/** `served` came with the page and may be painted already, so it stays in sight. */
export type ImageStatus = "served" | "loading" | "loaded" | "failed";

interface Known {
  readonly source: string | null;
  readonly status: ImageStatus;
  /** There was no wait to show: it was there at once, or has been loaded before. */
  readonly instant: boolean;
}

export interface ImageLoad extends Known {
  readonly props: {
    readonly onError: () => void;
    readonly onLoad: () => void;
    readonly ref: RefObject<HTMLImageElement | null>;
  };
}

const unchanging = () => () => undefined;

const useHydrating = () =>
  useSyncExternalStore(
    unchanging,
    () => false,
    () => true,
  );

/*
 * What has loaded once. A lazy image is not complete the moment it is put back, so
 * without this a list shown again would have all its pictures arrive anew.
 */
const loaded = new Set<string>();

const start = (source: string | null, served: boolean): Known =>
  source !== null && !served && loaded.has(source)
    ? { instant: true, source, status: "loaded" }
    : {
        instant: false,
        source,
        status: source === null ? "failed" : served ? "served" : "loading",
      };

/** Follows one `<img>`; give the element `source` as its key. */
export function useImage(source: string | null): ImageLoad {
  const element = useRef<HTMLImageElement>(null);
  const hydrating = useHydrating();
  const [known, setKnown] = useState(() => start(source, hydrating));
  if (known.source !== source) setKnown(start(source, false));

  const settle = (status: ImageStatus, instant = false) =>
    setKnown((last) =>
      last.source === source && last.status !== status
        ? { instant, source, status }
        : last,
    );

  useLayoutEffect(() => {
    if (known.status === "loaded" && source !== null) loaded.add(source);
  }, [known.status, source]);

  useLayoutEffect(() => {
    const image = element.current;
    if (!image?.complete) return;
    setKnown((last) => {
      if (image.naturalWidth > 0)
        return last.status === "loaded"
          ? last
          : { instant: true, source, status: "loaded" };
      return last.status === "served"
        ? { instant: true, source, status: "failed" }
        : last;
    });
  }, [source]);

  return {
    ...known,
    props: {
      onError: () => settle("failed"),
      onLoad: () => settle("loaded"),
      ref: element,
    },
  };
}
