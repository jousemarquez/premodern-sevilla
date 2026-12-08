/** Ilustración abstracta original para la "ventana de arte" del hero. Decorativa. */
export function CardArt() {
  const rays = Array.from({ length: 19 }, (_, i) => {
    const a = (Math.PI * (i + 0.5)) / 19;
    return { x2: 300 + Math.cos(Math.PI + a) * -520, y2: 240 - Math.sin(a) * 520, key: i };
  });
  return (
    <svg viewBox="0 0 600 240" role="img" aria-label="Ilustración abstracta decorativa" className="block h-full w-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="art-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f1a2a" />
          <stop offset="0.55" stopColor="#1d4a3a" />
          <stop offset="1" stopColor="#3b2a17" />
        </linearGradient>
        <radialGradient id="art-sun" cx="0.5" cy="1" r="0.6">
          <stop offset="0" stopColor="#f0c487" stopOpacity="0.95" />
          <stop offset="1" stopColor="#cf9358" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="240" fill="url(#art-sky)" />
      <g stroke="#cf9358" strokeOpacity="0.28" strokeWidth="1.2">
        {rays.map((r) => (<line key={r.key} x1="300" y1="240" x2={r.x2} y2={r.y2} />))}
      </g>
      <circle cx="300" cy="240" r="190" fill="url(#art-sun)" />
      <g fill="none" stroke="#e8c48f" strokeOpacity="0.85">
        <circle cx="300" cy="240" r="92" strokeWidth="2" />
        <circle cx="300" cy="240" r="120" strokeWidth="1" strokeDasharray="3 7" />
        <path d="M300 118 L346 172 L300 226 L254 172 Z" strokeWidth="2" />
        <path d="M300 140 L328 172 L300 204 L272 172 Z" strokeWidth="1" />
      </g>
      <path d="M0 240 L0 196 L70 214 L140 188 L230 224 L300 206 L380 226 L470 190 L540 212 L600 192 L600 240 Z" fill="#0a1019" fillOpacity="0.88" />
    </svg>
  );
}
