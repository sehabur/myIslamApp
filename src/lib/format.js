const BN = '০১২৩৪৫৬৭৮৯';
const AR = '٠١٢٣٤٥٦٧٨٩';
export const bn = (v) => String(v).replace(/\d/g, (d) => BN[d]);
export const ar = (v) => String(v).replace(/\d/g, (d) => AR[d]);

export function partsIn(date, timeZone) {
  const f = new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
  });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, +x.value]));
  return { y: p.year, m: p.month, d: p.day, h: p.hour, min: p.minute };
}

const dayPart = (h) =>
  h < 4 ? 'রাত' : h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 17 ? 'বিকাল' : h < 19 ? 'সন্ধ্যা' : 'রাত';

export function fmtTime(date, timeZone) {
  const { h, min } = partsIn(date, timeZone);
  return `${dayPart(h)} ${bn(h % 12 || 12)}:${bn(String(min).padStart(2, '0'))}`;
}

export function fmtDuration(ms) {
  const t = Math.max(1, Math.ceil(ms / 60000));
  const h = Math.floor(t / 60);
  const m = t % 60;
  return [h && `${bn(h)} ঘণ্টা`, m && `${bn(m)} মিনিট`].filter(Boolean).join(' ');
}

export const fmtDate = (date, opts) => new Intl.DateTimeFormat('bn-BD', opts).format(date);
