// The moon as it looks on the given Hijri day.
export default function MoonPhase({ day }) {
  const p = Math.min(Math.max(day, 2.5), 27.5) / 29.53; // keep the thinnest crescents visible
  const c = Math.cos(2 * Math.PI * p);
  const r = 46;
  const lit = `M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${Math.abs(c) * r} ${r} 0 0 ${c > 0 ? 0 : 1} 0 ${-r}Z`;
  return (
    <svg className="moon" viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r={r} className="moon-dark" />
      <path d={lit} className="moon-lit" transform={p <= 0.5 ? undefined : 'scale(-1 1)'} />
    </svg>
  );
}
