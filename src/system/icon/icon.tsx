import type { ReactNode } from "react";

/** Drawn with strokes on a 24 grid, a little larger than the text beside it. */
export const Icon = ({ children }: { readonly children: ReactNode }) => (
  <svg
    className="size-[1.15em]"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
  >
    {children}
  </svg>
);

export const Check = () => (
  <Icon>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Icon>
);
