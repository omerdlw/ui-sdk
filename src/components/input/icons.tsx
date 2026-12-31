import { Icon } from "../../system";

export const Mail = () => (
  <Icon>
    <rect height="14" rx="2" width="18" x="3" y="5" />
    <path d="m4 7 8 6 8-6" />
  </Icon>
);

export const Search = () => (
  <Icon>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </Icon>
);

export const Clear = () => (
  <Icon>
    <path d="m7 7 10 10m0-10L7 17" />
  </Icon>
);

const EYE =
  "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z";

export const Show = () => (
  <Icon>
    <path d={EYE} />
    <circle cx="12" cy="12" r="2.75" />
  </Icon>
);

export const Hide = () => (
  <Icon>
    <path d={EYE} />
    <circle cx="12" cy="12" r="2.75" />
    <path d="m4 20 16-16" />
  </Icon>
);

export const Caps = () => (
  <Icon>
    <path d="m12 4 7.5 8H15v4H9v-4H4.5L12 4ZM9 20h6" />
  </Icon>
);
