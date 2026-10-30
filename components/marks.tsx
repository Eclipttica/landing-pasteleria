export function WhiskMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <path
        d="M40 8v26M40 8c-6 0-10 5-10 11s4 9 10 9 10-3 10-9-4-11-10-11Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M40 8c-11 0-19 8-19 18s8 15 19 15 19-5 19-15S51 8 40 8Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M40 8c-16 0-27 10-27 22s11 18 27 18 27-6 27-18S56 8 40 8Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path d="M31 58c0 6 4 10 9 10s9-4 9-10" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

export function Drizzle({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`thread ${className}`}
      viewBox="0 0 1400 260"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        data-thread
        d="M-30 150c90 40 140-30 210-30s70 70 140 70 90-90 170-90 100 60 180 60 110-60 200-60 120 50 200 50 90-40 160-40 110 30 170 10"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
