import { Icon } from "../../system";

export const Done = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12.5 2.75 2.75L16 9.5" />
  </Icon>
);

export const Alert = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5.25M12 16.25v.01" />
  </Icon>
);

export const Close = () => (
  <Icon>
    <path d="m7 7 10 10m0-10L7 17" />
  </Icon>
);
