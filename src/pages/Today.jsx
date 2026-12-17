import Icon from '../components/Icon.jsx';
import MoonPhase from '../components/Moon.jsx';
import { AmalList, TitleCards, Verse } from '../components/Cards.jsx';
import { ar, bn, fmtDate, fmtDuration, fmtTime } from '../lib/format.js';

function Upcoming({ items, t, onOpen }) {
  return (
    <ul className="upcoming">
      {items.map(({ event, date, days }) => (
        <li key={event.id}>
          <button type="button" onClick={() => onOpen('event', event.id)}>
            <strong>{event.title}</strong>
            <span>{fmtDate(date, { timeZone: 'UTC', day: 'numeric', month: 'long' })}{event.night && ` ${t.nightOf}`}</span>
            <em>{days === 0 ? t.tonight : days === 1 ? t.tomorrow : `${bn(days)} ${t.daysLeft}`}</em>
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function Today({ data, day, place, onOpen }) {
  const t = data.labels;
  const { hijri, events, slot } = day;
  const month = data.hijriMonths[hijri.month - 1];
  const [main, ...others] = events;
  const slotDuas = slot.duaIds.map((id) => data.duas.find((d) => d.id === id)).filter(Boolean);

  return (
    <>
      <header className="hero">
        <MoonPhase day={hijri.day} />
        <div>
          <p className="hero-ar" lang="ar" dir="rtl">{ar(hijri.day)} {month.ar} {ar(hijri.year)}</p>
          <h1>{bn(hijri.day)} {month.bn} {bn(hijri.year)} {t.hijriSuffix}</h1>
          <p className="hero-greg">{fmtDate(day.now, { timeZone: day.tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          {day.afterMaghrib && <p className="hero-note">{t.afterMaghrib}</p>}
        </div>
        <a className="hero-next" href="#/timing">
          <span>{t.next} {t.prayer}, {place}</span>
          <strong>{data.prayerNames[day.next.id]}</strong>
          <span>{fmtTime(day.next.start, day.tz)}</span>
          <span>{fmtDuration(day.next.start - day.now)} {t.remaining}</span>
        </a>
      </header>

      <section aria-labelledby="special-h">
        <h2 id="special-h">{main ? t.todaySpecial : t.upcoming}</h2>
        {main ? (
          <div className="special">
            <div className="special-main">
              <h3>{main.title}</h3>
              <p>{main.summary}</p>
              <button type="button" className="btn btn-primary" onClick={() => onOpen('event', main.id)}>{t.readMore}</button>
            </div>
            <div className="special-amal">
              <h4>{t.specialAmal}</h4>
              <AmalList items={main.amals} />
            </div>
          </div>
        ) : <p className="section-text">{t.noSpecial}</p>}
        {others.length > 0 && (
          <>
            <h3 className="sub">{t.alsoToday}</h3>
            <TitleCards items={others} kind="event" onOpen={onOpen} />
          </>
        )}
        {main && <h3 className="sub">{t.upcoming}</h3>}
        <Upcoming items={day.upcoming} t={t} onOpen={onOpen} />
        <p className="small muted">{t.approxDate}</p>
      </section>

      <section aria-labelledby="slot-h">
        <h2 id="slot-h" className="with-icon"><Icon name={slot.icon} size={28} /> {slot.title}</h2>
        <p className="section-text">{slot.text}</p>
        <TitleCards items={slotDuas} onOpen={onOpen} />
        <h3 className="sub">{t.amal}</h3>
        <AmalList items={slot.amals} />
      </section>

      <section aria-labelledby="ayat-h">
        <h2 id="ayat-h">{t.todayAyat}</h2>
        {day.ayat.map((x) => <Verse key={x.id} item={x} />)}
      </section>

      <section aria-labelledby="hadis-h">
        <h2 id="hadis-h">{t.todayHadis}</h2>
        {day.hadis.map((x) => <Verse key={x.id} item={x} />)}
      </section>
    </>
  );
}
