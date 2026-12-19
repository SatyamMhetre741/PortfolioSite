export function RidgeMark({ className = "w-5 h-5" }) {
  return (
    <svg
      viewBox="0 0 28 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M1.5 17.5 L10 5.5 L15 12.5 L19.5 7 L26.5 17.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <circle cx="10" cy="5.5" r="1.5" fill="var(--summit-amber)" />
      <line
        x1="1"
        y1="17.5"
        x2="27"
        y2="17.5"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.4"
      />
    </svg>
  );
}
