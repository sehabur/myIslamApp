import { ArrowLeft, ChevronRight } from 'lucide-react';
import { Verse } from '../components/Cards.jsx';
import { bn } from '../lib/format.js';

const inTopic = (items, id) => (id === 'all' ? items : items.filter((x) => x.topics?.includes(id)));

// Category list for the ayat and hadis pages; with a topic in the URL, the items of that topic.
export default function Topics({ data, menu, topicId }) {
  const t = data.labels;
  const items = data[menu.type];
  const count = (id, type = menu.type) => `${bn(inTopic(data[type], id).length)}${t[type === 'ayat' ? 'countAyat' : 'countHadis']}`;
  const topics = [...data.topics, { id: 'all', label: t.all }].filter((x) => inTopic(items, x.id).length > 0);
  const topic = topics.find((x) => x.id === topicId);

  if (!topic) {
    return (
      <>
        <header className="page-head"><h1>{menu.label}</h1><p>{menu.intro}</p></header>
        <ul className="title-grid topic-grid">
          {topics.map((x) => (
            <li key={x.id}>
              <a className="title-card" href={`#/${menu.id}/topic/${x.id}`}>
                <span>{x.label}<small>{count(x.id)}</small></span>
                <ChevronRight size={20} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </>
    );
  }

  const otherType = menu.type === 'ayat' ? 'hadis' : 'ayat';
  const other = data.menu.find((m) => m.type === otherType);
  const note = topic[`${menu.type}Note`];
  return (
    <>
      <header className="page-head">
        <a className="back-link" href={`#/${menu.id}`}><ArrowLeft size={20} aria-hidden="true" />{t.allTopics}</a>
        <h1>{topic.label}</h1>
        <p>{count(topic.id)}</p>
        {note && <p className="topic-note">{note}</p>}
      </header>
      {inTopic(items, topic.id).map((x) => <Verse key={x.id} item={x} />)}
      {other && topic.id !== 'all' && inTopic(data[otherType], topic.id).length > 0 && (
        <a className="btn topic-other" href={`#/${other.id}/topic/${topic.id}`}>
          {t[otherType === 'ayat' ? 'topicAyat' : 'topicHadis']} ({count(topic.id, otherType)})
          <ChevronRight size={20} aria-hidden="true" />
        </a>
      )}
    </>
  );
}
