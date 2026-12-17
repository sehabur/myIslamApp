import LocationPicker from '../components/LocationPicker.jsx';
import { fmtDuration, fmtTime } from '../lib/format.js';

export default function Timing({ data, day, loc, setLoc }) {
  const t = data.labels;
  const names = data.prayerNames;
  const { current, next, now, times, tz } = day;
  const time = (d) => fmtTime(d, tz);

  return (
    <>
      <LocationPicker data={data} loc={loc} setLoc={setLoc} />
      <div className="now-card">
        {current && (
          <div>
            <span>{t.now}</span>
            <strong>{names[current.id]}</strong>
            <span>{t.end} {time(current.end)}, {fmtDuration(current.end - now)} {t.remaining}</span>
            <i className="bar"><i style={{ width: `${((now - current.start) / (current.end - current.start)) * 100}%` }} /></i>
          </div>
        )}
        <div>
          <span>{t.next}</span>
          <strong>{names[next.id]}</strong>
          <span>{t.start} {time(next.start)}, {fmtDuration(next.start - now)} {t.remaining}</span>
        </div>
      </div>

      <table className="times">
        <thead><tr><th scope="col">{t.prayer}</th><th scope="col">{t.start}</th><th scope="col">{t.end}</th></tr></thead>
        <tbody>
          {day.waqts.map((w) => (
            <tr key={w.id} className={current?.id === w.id ? 'is-now' : undefined} aria-current={current?.id === w.id ? 'time' : undefined}>
              <th scope="row">{names[w.id]}</th><td>{time(w.start)}</td><td>{time(w.end)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="two">
        <section>
          <h2>{t.otherTimes}</h2>
          <dl className="facts">
            <div><dt>{t.sehriEnd}</dt><dd>{time(times.fajr)}</dd></div>
            <div><dt>{names.sunrise}</dt><dd>{time(times.sunrise)}</dd></div>
            <div><dt>{t.iftar}</dt><dd>{time(times.maghrib)}</dd></div>
            <div><dt>{t.lastThird}</dt><dd>{time(day.lastThird)}</dd></div>
          </dl>
        </section>
        <section>
          <h2>{t.forbiddenTimes}</h2>
          <dl className="facts">
            {day.forbidden.map((f) => <div key={f.id}><dt>{t[f.id]}</dt><dd>{time(f.start)} – {time(f.end)}</dd></div>)}
          </dl>
        </section>
      </div>
      <p className="small muted">{t.timingNote}</p>
    </>
  );
}
