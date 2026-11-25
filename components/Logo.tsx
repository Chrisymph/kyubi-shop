// Neuf points en éventail : les neuf queues de Kyubi.
export function Logo({ size = 30 }: { size?: number }) {
  const dots = Array.from({ length: 9 }, (_, i) => {
    const a = ((-80 + i * 20) * Math.PI) / 180;
    return { x: 24 + Math.sin(a) * 19, y: 30 - Math.cos(a) * 19, mid: i === 4 };
  });
  return (
    <span className="logo">
      <svg width={size * 1.2} height={size * 0.9} viewBox="0 0 48 36" aria-hidden="true">
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.mid ? 4.6 : 3.2} fill={d.mid ? 'var(--fox)' : 'var(--ink)'} />
        ))}
      </svg>
      <span className="logo-word">Kyubi-Shop</span>
    </span>
  );
}
