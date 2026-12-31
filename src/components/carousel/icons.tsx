const Icon = ({ path }: { path: string }) => (
  <svg
    className="size-[1.25em] rtl:-scale-x-100"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
  >
    <path d={path} />
  </svg>
);

export const Previous = () => <Icon path="m14.5 6-6 6 6 6" />;
export const Next = () => <Icon path="m9.5 6 6 6-6 6" />;
