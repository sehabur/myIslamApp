import { useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import Icon from './components/Icon.jsx';
import Popup from './components/Popup.jsx';
import Today from './pages/Today.jsx';
import Duas from './pages/Duas.jsx';
import Topics from './pages/Topics.jsx';
import Timing from './pages/Timing.jsx';
import Qibla from './pages/Qibla.jsx';
import { buildDay } from './lib/islamic.js';
import { useNow, useRoute, useStored } from './lib/hooks.js';

export default function App() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch('./content.json', { cache: 'no-cache' })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(setData)
      .catch((e) => { console.error('content.json:', e); setFailed(true); });
  }, []);
  // This one text cannot live in content.json: it shows when that file is broken.
  if (failed) return <p className="load-error">content.json ফাইলটি পড়া যায়নি। ফাইলে কমা বা উদ্ধৃতি চিহ্নের ভুল আছে কি না দেখুন।</p>;
  return data && <Site data={data} />;
}

function Site({ data }) {
  const t = data.labels;
  const { page, topic, popup, openPopup, closePopup } = useRoute();
  const now = useNow();
  const [theme, setTheme] = useStored('theme', data.settings.defaultTheme);
  const [scale, setScale] = useStored('textScale', 1);
  const [saved, setLoc] = useStored('location', null);
  const [open, setOpen] = useState(false);
  const menuBtn = useRef(null);
  const closeBtn = useRef(null);

  const menu = data.menu.find((m) => m.id === page) || data.menu[0];
  // Coordinates are looked up by name, so edits in content.json reach returning visitors.
  const loc = saved?.gps ? saved
    : data.locations.find((l) => l.name === saved?.name)
    || data.locations.find((l) => l.name === data.settings.defaultLocation)
    || data.locations[0];
  const day = useMemo(() => buildDay(now, loc, data), [now, loc, data]);
  const dark = theme === 'dark';

  useEffect(() => {
    const root = document.documentElement;
    for (const [k, v] of Object.entries(data.theme[dark ? 'dark' : 'light'])) {
      root.style.setProperty(`--${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`, v);
    }
    root.style.colorScheme = dark ? 'dark' : 'light';
  }, [dark, data]);

  useEffect(() => {
    const label = data.topics.find((x) => x.id === topic)?.label;
    document.title = [label, menu.label, data.site.name].filter(Boolean).join(' | ');
    window.scrollTo(0, 0);
  }, [menu, topic, data]);

  const closeMenu = () => {
    setOpen(false);
    menuBtn.current?.focus();
  };
  useEffect(() => {
    if (!open) return undefined;
    closeBtn.current?.focus();
    const esc = (e) => { if (e.key === 'Escape') closeMenu(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  return (
    <div className="shell">
      <div className="topbar">
        <button type="button" ref={menuBtn} className="icon-btn" aria-label={t.menu} aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen(true)}><Menu size={26} /></button>
        <span>{data.site.name}</span>
      </div>
      {open && <div className="scrim" onClick={closeMenu} />}

      <aside id="sidebar" className={open ? 'sidebar open' : 'sidebar'}>
        <div className="brand">
          <a href="#/today" onClick={() => setOpen(false)}><strong>{data.site.name}</strong><span>{data.site.tagline}</span></a>
          <button type="button" ref={closeBtn} className="icon-btn only-mobile" aria-label={t.close} onClick={closeMenu}><X size={24} /></button>
        </div>
        <nav aria-label={t.menu}>
          {data.menu.map((m) => (
            <a key={m.id} href={`#/${m.id}`} aria-current={m.id === menu.id ? 'page' : undefined} onClick={() => setOpen(false)}>
              <Icon name={m.icon} /> {m.label}
            </a>
          ))}
        </nav>
        <button type="button" className="theme-btn" onClick={() => setTheme(dark ? 'light' : 'dark')}>
          {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
          {dark ? t.lightMode : t.darkMode}
        </button>
      </aside>

      <main key={menu.id}>
        {!['today', 'ayat', 'hadis'].includes(menu.type) && <header className="page-head"><h1>{menu.label}</h1><p>{menu.intro}</p></header>}
        {menu.type === 'today' && <Today data={data} day={day} place={loc.gps ? t.myLocation : loc.name} onOpen={openPopup} />}
        {menu.type === 'duas' && <Duas data={data} menu={menu} onOpen={openPopup} />}
        {(menu.type === 'ayat' || menu.type === 'hadis') && <Topics data={data} menu={menu} topicId={topic} />}
        {menu.type === 'timing' && <Timing data={data} day={day} loc={loc} setLoc={setLoc} />}
        {menu.type === 'qibla' && <Qibla data={data} loc={loc} setLoc={setLoc} />}
        <footer className="site-foot">{data.site.footer}</footer>
      </main>

      {popup && <Popup popup={popup} data={data} onOpen={openPopup} onClose={closePopup} scale={scale} setScale={setScale} />}
    </div>
  );
}
