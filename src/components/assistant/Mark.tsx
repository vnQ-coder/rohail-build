// The assistant's robot. While working it bobs, blinks and pulses its antenna.
export default function Mark({ busy = false, className = "size-4" }: { busy?: boolean; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 overflow-visible text-lime ${busy ? "motion-safe:animate-bob" : ""} ${className}`}
    >
      <path d="M12 7V4" />
      <circle cx="12" cy="2.8" r="1.4" fill="currentColor" stroke="none" className={busy ? "motion-safe:animate-pulse" : ""} />
      <rect x="3.5" y="7" width="17" height="13.5" rx="4.5" />
      <path d="M1.5 12.5v3M22.5 12.5v3" />
      <g fill="currentColor" stroke="none" className={`origin-center transform-fill ${busy ? "motion-safe:animate-blink" : ""}`}>
        <circle cx="9" cy="12.8" r="1.5" />
        <circle cx="15" cy="12.8" r="1.5" />
      </g>
      <path d="M9.5 16.8h5" />
    </svg>
  );
}
