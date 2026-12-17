import { CalculationMethod, Coordinates, Madhab, PrayerTimes, Qibla, SunnahTimes } from 'adhan';
import { partsIn } from './format.js';

const DAY = 86400000;
const MIN = 60000;

// Civil days are carried as UTC-noon timestamps so arithmetic never crosses a DST edge.
const civil = (p) => Date.UTC(p.y, p.m - 1, p.d, 12);

const hijriFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
  timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric',
});

export function hijriOf(ts, offsetDays = 0) {
  const parts = hijriFmt.formatToParts(new Date(ts + offsetDays * DAY));
  const p = Object.fromEntries(parts.map((x) => [x.type, parseInt(x.value, 10)]));
  return { day: p.day, month: p.month, year: p.year || p.relatedYear };
}

export function prayerTimes(loc, ts, settings) {
  const d = new Date(ts);
  const params = (CalculationMethod[settings.prayerMethod] || CalculationMethod.Karachi)();
  params.madhab = settings.madhab === 'shafi' ? Madhab.Shafi : Madhab.Hanafi;
  Object.assign(params.adjustments, settings.prayerAdjustMinutes);
  return new PrayerTimes(
    new Coordinates(loc.lat, loc.lng),
    new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()),
    params,
  );
}

const matches = ({ match: m }, hijri, weekday) =>
  (!m.month || m.month === hijri.month)
  && !m.excludeMonths?.includes(hijri.month)
  && !m.excludeDates?.includes(`${hijri.month}-${hijri.day}`)
  && (!m.days || (hijri.day >= m.days[0] && hijri.day <= m.days[1]))
  && (!m.weekdays || m.weekdays.includes(weekday));

function eventsOn(ts, data) {
  const hijri = hijriOf(ts, data.settings.hijriOffsetDays);
  const weekday = new Date(ts).getUTCDay();
  return data.events.filter((e) => matches(e, hijri, weekday)).sort((a, b) => b.priority - a.priority);
}

// Slot edges in content.json are either "HH:mm" or the name of a prayer.
function currentSlot(now, tz, times, slots) {
  const ofDay = (p) => p.h * 60 + p.min;
  const minutes = (v) => {
    if (!v.includes(':')) return ofDay(partsIn(times[v], tz));
    const [h, min] = v.split(':').map(Number);
    return ofDay({ h, min });
  };
  const t = ofDay(partsIn(now, tz));
  return slots.find((s) => {
    const a = minutes(s.from);
    const b = minutes(s.to);
    return a <= b ? t >= a && t < b : t >= a || t < b;
  }) || slots[0];
}

function upcomingEvents(from, today, data) {
  const out = [];
  let prev = eventsOn(from, data);
  for (let i = 1; i <= 360 && out.length < data.settings.upcomingCount; i++) {
    const ts = from + i * DAY;
    const list = eventsOn(ts, data);
    for (const event of list) {
      if (!event.major || prev.includes(event)) continue;
      // A night event begins at maghrib of the previous civil day.
      const date = new Date(event.night && data.settings.hijriDayStartsAtMaghrib ? ts - DAY : ts);
      out.push({ event, date, days: Math.round((date - today) / DAY) });
    }
    prev = list;
  }
  return out.slice(0, data.settings.upcomingCount);
}

// Items tied to today's event come first; the rest rotates daily through items no event claims.
function pickDaily(items, key, count, events, allEvents, dayIndex) {
  const todays = [...new Set(events.flatMap((e) => e[key] || []))];
  const limit = Math.min(events[0]?.major ? count : 1, todays.length);
  const ids = Array.from({ length: limit }, (_, i) => todays[(events[0].major ? i : dayIndex) % todays.length]);
  const picked = ids.map((id) => items.find((x) => x.id === id)).filter(Boolean);

  const claimed = new Set(allEvents.flatMap((e) => e[key] || []));
  const pool = items.filter((x) => !claimed.has(x.id));
  for (let i = 0; picked.length < count && i < pool.length; i++) {
    picked.push(pool[(dayIndex * count + i) % pool.length]);
  }
  return picked;
}

export function buildDay(now, loc, data) {
  const { settings } = data;
  const tz = loc.timeZone || settings.timeZone;
  const today = civil(partsIn(now, tz));
  const times = prayerTimes(loc, today, settings);
  const tomorrow = prayerTimes(loc, today + DAY, settings);
  const yesterday = prayerTimes(loc, today - DAY, settings);

  const afterMaghrib = settings.hijriDayStartsAtMaghrib && now >= times.maghrib;
  const islamicDay = today + (afterMaghrib ? DAY : 0);
  const events = eventsOn(islamicDay, data);
  const dayIndex = Math.floor(islamicDay / DAY);

  const isFriday = new Date(today).getUTCDay() === 5;
  const waqts = [
    { id: 'fajr', start: times.fajr, end: times.sunrise },
    { id: isFriday ? 'jumuah' : 'dhuhr', start: times.dhuhr, end: times.asr },
    { id: 'asr', start: times.asr, end: times.maghrib },
    { id: 'maghrib', start: times.maghrib, end: times.isha },
    { id: 'isha', start: times.isha, end: tomorrow.fajr },
  ];
  const current = now < times.fajr
    ? { id: 'isha', start: yesterday.isha, end: times.fajr }
    : waqts.find((w) => now >= w.start && now < w.end) || null;
  const next = waqts.find((w) => w.start > now) || { id: 'fajr', start: tomorrow.fajr, end: tomorrow.sunrise };

  // Before dawn, "tonight" is the night that began yesterday.
  const night = new SunnahTimes(now < times.fajr ? yesterday : times);
  const f = settings.forbiddenMinutes;

  return {
    tz, now, times, waqts, current, next, afterMaghrib, events,
    hijri: hijriOf(islamicDay, settings.hijriOffsetDays),
    slot: currentSlot(now, tz, times, data.timeSlots),
    upcoming: upcomingEvents(islamicDay, today, data),
    ayat: pickDaily(data.ayat, 'ayatIds', settings.dailyAyatCount, events, data.events, dayIndex),
    hadis: pickDaily(data.hadis, 'hadisIds', settings.dailyHadisCount, events, data.events, dayIndex),
    lastThird: night.lastThirdOfTheNight,
    forbidden: [
      { id: 'forbiddenSunrise', start: times.sunrise, end: new Date(+times.sunrise + f.afterSunrise * MIN) },
      { id: 'forbiddenNoon', start: new Date(+times.dhuhr - f.beforeDhuhr * MIN), end: times.dhuhr },
      { id: 'forbiddenSunset', start: new Date(+times.maghrib - f.beforeSunset * MIN), end: times.maghrib },
    ],
  };
}

const KAABA = { lat: 21.4225241, lng: 39.8261818 };

export function qiblaFrom(loc) {
  const r = Math.PI / 180;
  const a = Math.sin(((KAABA.lat - loc.lat) * r) / 2) ** 2
    + Math.cos(loc.lat * r) * Math.cos(KAABA.lat * r) * Math.sin(((KAABA.lng - loc.lng) * r) / 2) ** 2;
  return { bearing: Qibla(new Coordinates(loc.lat, loc.lng)), km: Math.round(12742 * Math.asin(Math.sqrt(a))) };
}
