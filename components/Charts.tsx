// Graphiques SVG rendus côté serveur : aucune dépendance.
type Pt = { label: string; value: number };

export function BarChart({ data, format, title }: { data: Pt[]; format: (n: number) => string; title: string }) {
  const W = 560, H = 190, pad = 26;
  const max = Math.max(...data.map((d) => d.value), 1);
  const bw = W / data.length;
  return (
    <svg viewBox={`0 0 ${W} ${H + pad}`} className="chart" role="img" aria-label={title}>
      {[0.5, 1].map((t) => <line key={t} x1="0" x2={W} y1={H - H * t * 0.9} y2={H - H * t * 0.9} stroke="var(--line)" strokeDasharray="3 5" />)}
      {data.map((d, i) => {
        const h = Math.max((d.value / max) * H * 0.9, d.value ? 4 : 2);
        const last = i === data.length - 1;
        return (
          <g key={d.label + i}>
            <rect x={i * bw + bw * 0.18} y={H - h} width={bw * 0.64} height={h} rx="6" fill={last ? 'var(--fox)' : 'var(--sky)'} />
            <text x={i * bw + bw / 2} y={H + 18} textAnchor="middle" fontSize="12" fill="var(--muted)">{d.label}</text>
            {d.value > 0 && <text x={i * bw + bw / 2} y={H - h - 6} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink)">{format(d.value)}</text>}
          </g>
        );
      })}
    </svg>
  );
}

export function LineChart({ data, title }: { data: Pt[]; title: string }) {
  const W = 560, H = 170, pad = 26, px = 24;
  const max = Math.max(...data.map((d) => d.value), 1);
  const step = (W - px * 2) / Math.max(data.length - 1, 1);
  const pts = data.map((d, i) => [px + i * step, H - (d.value / max) * H * 0.85 - 8] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ');
  const area = `${line} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H + pad}`} className="chart" role="img" aria-label={title}>
      <path d={area} fill="var(--mint)" opacity="0.7" />
      <path d={line} fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={i === pts.length - 1 ? 6 : 3.5} fill={i === pts.length - 1 ? 'var(--fox)' : 'var(--ink)'} />
          <text x={x} y={H + 18} textAnchor="middle" fontSize="12" fill="var(--muted)">{data[i].label}</text>
          {data[i].value > 0 && <text x={x} y={y - 12} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink)">{data[i].value}</text>}
        </g>
      ))}
    </svg>
  );
}
