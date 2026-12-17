import { ChevronRight } from 'lucide-react';

// Title-only cards; the content opens in the popup. `kind` is "dua" or "event".
export function TitleCards({ items, kind = 'dua', onOpen }) {
  return (
    <ul className="title-grid">
      {items.map((x) => (
        <li key={x.id}>
          <button type="button" className="title-card" onClick={() => onOpen(kind, x.id)}>
            <span>{x.title}</span>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Verse({ item }) {
  return (
    <article className="verse">
      {item.arabic && <p className="arabic" lang="ar" dir="rtl">{item.arabic}</p>}
      <p className="verse-meaning">{item.meaning}</p>
      {item.note && <p className="verse-note">{item.note}</p>}
      <p className="ref">{item.ref}</p>
    </article>
  );
}

export function AmalList({ items }) {
  return <ul className="amal">{items.map((a) => <li key={a}>{a}</li>)}</ul>;
}
