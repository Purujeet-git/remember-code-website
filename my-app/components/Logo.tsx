export function Logo({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="3"
        y="3"
        width="12"
        height="12"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <rect
        x="9"
        y="9"
        width="12"
        height="12"
        rx="1.5"
        fill="var(--signal)"
        fillOpacity="0.16"
        stroke="var(--signal)"
        strokeWidth="1.75"
      />
      <path
        d="M12.5 15h5M15 12.5v5"
        stroke="var(--signal)"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  );
}
