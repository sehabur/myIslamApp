import { useEffect, useRef, useState } from 'react';
import { Compass } from 'lucide-react';
import LocationPicker from '../components/LocationPicker.jsx';
import { bn } from '../lib/format.js';
import { qiblaFrom } from '../lib/islamic.js';

function useCompass() {
  const [heading, setHeading] = useState(null);
  const [failed, setFailed] = useState(false);
  const stop = useRef(null);
  const smooth = useRef(null);
  useEffect(() => () => stop.current?.(), []);

  const start = async () => {
    stop.current?.();
    smooth.current = null;
    setFailed(false);
    const Orientation = window.DeviceOrientationEvent;
    try {
      if (!Orientation) throw new Error('no sensor');
      // iOS asks the user; other browsers have no such method.
      if (Orientation.requestPermission && (await Orientation.requestPermission()) !== 'granted') throw new Error('denied');
    } catch {
      setFailed(true);
      return;
    }
    let seen = false;
    const on = (e) => {
      const screenAngle = window.screen.orientation?.angle || 0;
      let h;
      if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading + screenAngle;
      else if (e.absolute && e.alpha != null) h = 360 - e.alpha + screenAngle;
      else return; // a relative angle does not know where north is
      seen = true;
      setFailed(false);
      // Sensors jitter by a few degrees; average on the circle so 359° and 1° blend to 0°, not 180°.
      const r = (h * Math.PI) / 180;
      const s = smooth.current;
      smooth.current = s ? { x: s.x * 0.75 + Math.cos(r) * 0.25, y: s.y * 0.75 + Math.sin(r) * 0.25 } : { x: Math.cos(r), y: Math.sin(r) };
      const deg = (Math.atan2(smooth.current.y, smooth.current.x) * 180) / Math.PI;
      setHeading(((deg % 360) + 360) % 360);
    };
    const type = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    window.addEventListener(type, on);
    const timer = setTimeout(() => { if (!seen) setFailed(true); }, 2500);
    stop.current = () => {
      window.removeEventListener(type, on);
      clearTimeout(timer);
    };
  };
  return { heading, failed, start };
}

const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);

export default function QiblaPage({ data, loc, setLoc }) {
  const t = data.labels;
  const { bearing, km } = qiblaFrom(loc);
  const { heading, failed, start } = useCompass();
  const on = heading != null;
  const turn = on ? -heading : 0;
  const offBy = Math.abs(((bearing + turn + 540) % 360) - 180);
  // A wider band to leave than to enter keeps the ring from flickering at the edge.
  const wasAligned = useRef(false);
  const aligned = on && offBy < (wasAligned.current ? 7 : 4);
  wasAligned.current = aligned;
  const hint = aligned ? t.compassAligned : on ? t.compassOn : failed ? t.compassError : t.compassOff;

  return (
    <>
      <LocationPicker data={data} loc={loc} setLoc={setLoc} />
      <div className="qibla">
        <svg className={`dial${aligned ? ' aligned' : ''}`} viewBox="-150 -165 300 320" role="img" aria-label={`${t.qiblaFromNorth} ${bn(Math.round(bearing))} ${t.degree}`}>
          <path d="M0 -146 l-9 -16 h18z" className="dial-mark" />
          <g transform={`rotate(${turn})`}>
            <circle r="140" className="dial-face" />
            {TICKS.map((a) => <line key={a} y1="-136" y2={a % 30 ? -129 : -120} transform={`rotate(${a})`} className="dial-tick" />)}
            {[[0, t.north], [90, t.east], [180, t.south], [270, t.west]].map(([a, label]) => (
              <text key={a} transform={`rotate(${a}) translate(0 -100) rotate(${-a - turn})`} className={a ? 'dial-label' : 'dial-label north'} dy="7">{label}</text>
            ))}
            <g transform={`rotate(${bearing})`}>
              <line y1="0" y2="-62" className="dial-needle" />
              <path d="M0 -80 l-9 19 h18z" className="dial-arrow" />
              <g transform="translate(0 -127)">
                <rect x="-13" y="-13" width="26" height="26" rx="2" className="kaaba" />
                <rect x="-12" y="-7" width="24" height="4" className="kaaba-band" />
              </g>
            </g>
            <circle r="6" className="dial-arrow" />
          </g>
        </svg>
        <div>
          <p>{t.qiblaFromNorth}</p>
          <p className="qibla-deg">{bn(bearing.toFixed(1))}°</p>
          <p>{t.distance}: {bn(km.toLocaleString('en-IN'))} {t.km}</p>
          <p className="qibla-hint" role="status">{hint}</p>
          {!on && <button type="button" className="btn btn-primary" onClick={start}><Compass size={19} aria-hidden="true" /> {t.enableCompass}</button>}
        </div>
      </div>
    </>
  );
}
