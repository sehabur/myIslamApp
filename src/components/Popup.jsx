import { useEffect, useLayoutEffect, useRef } from 'react';
import { AArrowDown, AArrowUp, X } from 'lucide-react';
import { AmalList, TitleCards, Verse } from './Cards.jsx';

const list = (v) => (v == null ? [] : [].concat(v));
const byIds = (items, ids = []) => ids.map((id) => items.find((x) => x.id === id)).filter(Boolean);

function Dua({ dua, t }) {
  const uccharon = list(dua.uccharon);
  const meaning = list(dua.meaning);
  return (
    <>
      {list(dua.arabic).map((a, i) => (
        <section className="dua-part" key={i}>
          <p className="arabic arabic-lg" lang="ar" dir="rtl">{a}</p>
          {uccharon[i] && <><h3>{t.pronunciation}</h3><p className="uccharon">{uccharon[i]}</p></>}
          {meaning[i] && <><h3>{t.meaning}</h3><p className="meaning">{meaning[i]}</p></>}
        </section>
      ))}
      <footer className="dua-foot">
        {dua.note && <p><strong>{t.note}: </strong>{dua.note}</p>}
        <p className="ref">{t.reference}: {dua.ref}</p>
      </footer>
    </>
  );
}

function Event({ event, data, t, onOpen }) {
  const duas = byIds(data.duas, event.duaIds);
  const ayat = byIds(data.ayat, event.ayatIds);
  const hadis = byIds(data.hadis, event.hadisIds);
  return (
    <div className="event-body">
      <p className="lead">{event.summary}</p>
      {event.details.map((p) => <p key={p}>{p}</p>)}
      <h3>{t.specialAmal}</h3>
      <AmalList items={event.amals} />
      {ayat.length > 0 && <><h3>{t.relatedAyat}</h3>{ayat.map((x) => <Verse key={x.id} item={x} />)}</>}
      {hadis.length > 0 && <><h3>{t.relatedHadis}</h3>{hadis.map((x) => <Verse key={x.id} item={x} />)}</>}
      {duas.length > 0 && <><h3>{t.relatedDuas}</h3><TitleCards items={duas} onOpen={onOpen} /></>}
    </div>
  );
}

export default function Popup({ popup, data, onOpen, onClose, scale, setScale }) {
  const ref = useRef(null);
  const body = useRef(null);
  const t = data.labels;
  const item = (popup.kind === 'event' ? data.events : data.duas).find((x) => x.id === popup.id);
  const found = Boolean(item);
  const step = (by) => setScale((s) => Math.min(1.6, Math.max(0.8, +(s + by).toFixed(1))));

  // Layout effect: its cleanup runs while the dialog is still in the page, so close() can return focus.
  useLayoutEffect(() => {
    if (!found) {
      onClose();
      return undefined;
    }
    const el = ref.current;
    el.showModal();
    document.documentElement.classList.add('locked');
    return () => {
      document.documentElement.classList.remove('locked');
      el.close();
    };
  }, [found, onClose]);

  useEffect(() => { body.current?.scrollTo(0, 0); }, [popup.id]);

  if (!found) return null;
  return (
    <dialog ref={ref} className="popup" aria-labelledby="popup-title" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <header className="popup-head">
        <h2 id="popup-title">{item.title}</h2>
        <div className="popup-tools">
          <button type="button" className="icon-btn" aria-label={t.smaller} title={t.smaller} disabled={scale <= 0.8} onClick={() => step(-0.1)}><AArrowDown size={22} /></button>
          <button type="button" className="icon-btn" aria-label={t.larger} title={t.larger} disabled={scale >= 1.6} onClick={() => step(0.1)}><AArrowUp size={22} /></button>
          <button type="button" className="icon-btn" aria-label={t.close} title={t.close} onClick={onClose}><X size={24} /></button>
        </div>
      </header>
      <div className="popup-scroll" ref={body} tabIndex={0}>
        <div className="popup-body" style={{ '--scale': scale }}>
          {popup.kind === 'event'
            ? <Event event={item} data={data} t={t} onOpen={onOpen} />
            : <Dua dua={item} t={t} />}
        </div>
      </div>
    </dialog>
  );
}
