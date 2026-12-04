/** Laptop 2D statis: dirender di server sebagai placeholder dan dipakai bila WebGL tidak ada. */
export default function LaptopFallback() {
  const rows = [
    [14, "#f85149", 40],
    [14, "#58a6ff", 90],
    [0, "", 0],
    [14, "#e6edf3", 120],
    [22, "#3fb950", 70],
    [22, "#e6edf3", 150],
    [22, "#f85149", 60],
  ] as const;
  return (
    <svg viewBox="0 0 400 300" role="img" aria-hidden="true" className="mx-auto h-full w-full max-w-[560px]">
      <ellipse cx="200" cy="262" rx="150" ry="14" fill="#3fb950" opacity="0.1" />
      <g transform="skewX(-3)">
        <rect x="70" y="36" width="260" height="162" rx="8" fill="#14181e" stroke="#2b323c" />
        <rect x="80" y="46" width="240" height="142" rx="3" fill="#0a0c10" />
        <rect x="80" y="46" width="240" height="12" fill="#0f1217" />
        <rect x="84" y="49" width="48" height="6" fill="#58a6ff" opacity="0.6" />
        {rows.map(([x, c, w], i) =>
          w ? <rect key={i} x={88 + x} y={66 + i * 11} width={w} height="4" rx="1" fill={c} opacity="0.85" /> : null,
        )}
        <rect x="88" y="150" width="224" height="30" fill="#0d1015" />
        <rect x="94" y="156" width="70" height="4" rx="1" fill="#3fb950" />
        <rect x="94" y="165" width="120" height="4" rx="1" fill="#7d8590" />
        <path d="M60 198 H340 L352 226 H48 Z" fill="#1b2027" stroke="#2b323c" />
        <rect x="76" y="203" width="248" height="14" rx="1" fill="#0b0e12" />
      </g>
    </svg>
  );
}
