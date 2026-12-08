import { useId } from "react";

/** Antorcha decorativa original (con llama animada). */
export function Torch({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 24 56" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={`${id}-f`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#c0521b" />
          <stop offset="0.55" stopColor="#f08a2c" />
          <stop offset="1" stopColor="#ffd98a" />
        </linearGradient>
        <linearGradient id={`${id}-h`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5c3a17" />
          <stop offset="0.5" stopColor="#a87b30" />
          <stop offset="1" stopColor="#5c3a17" />
        </linearGradient>
      </defs>
      <g className="torch-flame">
        <path d="M12 2c2.6 6.2 7.4 9 7.4 15.2A7.4 7.4 0 0 1 12 24.6a7.4 7.4 0 0 1-7.4-7.4c0-3.2 2-4.6 3.2-7.6 1.2 2 2.2 3 3.4 3C11.2 8.4 10.8 5.6 12 2z" fill={`url(#${id}-f)`} />
        <path d="M12 12c1.4 3 3.2 4.2 3.2 7a3.2 3.2 0 0 1-6.4 0c0-1.6 1.2-2.6 1.8-4 .5 1 1 1.4 1.4 1.4-.1-1.6 0-3 0-4.4z" fill="#fff3c9" fillOpacity="0.85" />
      </g>
      <rect x="5" y="25" width="14" height="5" rx="1.5" fill={`url(#${id}-h)`} />
      <path d="M8 30h8l-1.2 24h-5.6z" fill={`url(#${id}-h)`} />
    </svg>
  );
}
