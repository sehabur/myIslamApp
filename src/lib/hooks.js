import { useCallback, useEffect, useState } from 'react';

// Route shape: #/page, #/page/topic/<id>, #/page/dua/<id> or #/page/event/<id>.
// The popup is part of the URL, so the phone's back button closes it and a dua can be shared by link.
const parse = () => {
  const [page = '', kind = '', id = ''] = window.location.hash.replace(/^#\/?/, '').split('/');
  if (kind === 'topic') return { page, topic: id, popup: null };
  return { page, topic: '', popup: kind && id ? { kind, id } : null };
};

export function useRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener('popstate', on);
    window.addEventListener('hashchange', on);
    return () => {
      window.removeEventListener('popstate', on);
      window.removeEventListener('hashchange', on);
    };
  }, []);

  const openPopup = useCallback((kind, id) => {
    const depth = (window.history.state?.depth || 0) + 1;
    window.history.pushState({ depth }, '', `#/${parse().page || 'today'}/${kind}/${id}`);
    setRoute(parse());
  }, []);

  const closePopup = useCallback(() => {
    const depth = window.history.state?.depth || 0;
    if (depth) {
      window.history.go(-depth);
    } else {
      window.history.replaceState(null, '', `#/${parse().page}`);
      setRoute(parse());
    }
  }, []);

  return { ...route, openPopup, closePopup };
}

export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch { /* storage may be blocked; the choice then lasts for this visit only */ }
  }, [key, value]);
  return [value, setValue];
}

// ?now=2027-02-10T05:30 previews the site as it will look at that moment.
const preview = Date.parse(new URLSearchParams(window.location.search).get('now'));
const shift = Number.isNaN(preview) ? 0 : preview - Date.now();

export function useNow(everyMs = 15000) {
  const [now, setNow] = useState(() => new Date(Date.now() + shift));
  useEffect(() => {
    const tick = () => setNow(new Date(Date.now() + shift));
    const t = setInterval(tick, everyMs);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [everyMs]);
  return now;
}
