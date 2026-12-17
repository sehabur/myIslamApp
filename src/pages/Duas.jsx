import { useState } from 'react';
import { Search } from 'lucide-react';
import { TitleCards } from '../components/Cards.jsx';

const searchable = (d) => [d.title, d.group].concat(d.meaning).join(' ').normalize('NFC');

export default function Duas({ data, menu, onOpen }) {
  const t = data.labels;
  const [query, setQuery] = useState('');
  const q = query.trim().normalize('NFC');
  const found = data.duas.filter((d) => d.category === menu.category && searchable(d).includes(q));
  const groups = [...new Set(found.map((d) => d.group))];

  return (
    <>
      <div className="search">
        <Search size={20} aria-hidden="true" />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} aria-label={t.search} />
      </div>
      {groups.length === 0 && <p className="muted" role="status">{t.noResult}</p>}
      {groups.map((g) => (
        <section key={g}>
          <h2>{g}</h2>
          <TitleCards items={found.filter((d) => d.group === g)} onOpen={onOpen} />
        </section>
      ))}
    </>
  );
}
