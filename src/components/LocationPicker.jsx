import { useState } from 'react';
import { LocateFixed } from 'lucide-react';

export default function LocationPicker({ data, loc, setLoc }) {
  const t = data.labels;
  const [state, setState] = useState('idle');

  const locate = () => {
    if (!navigator.geolocation) {
      setState('error');
      return;
    }
    setState('busy');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
        setLoc({ gps: true, lat: coords.latitude, lng: coords.longitude, timeZone });
        setState('idle');
      },
      () => setState('error'),
      { timeout: 15000, maximumAge: 600000 },
    );
  };

  const choose = (e) => {
    setState('idle');
    setLoc({ name: e.target.value });
  };

  return (
    <div className="picker">
      <label>
        <span>{t.location}</span>
        <select value={loc.gps ? '' : loc.name} onChange={choose}>
          {loc.gps && <option value="" disabled>{t.myLocation}</option>}
          {data.locations.map((l) => <option key={l.name}>{l.name}</option>)}
        </select>
      </label>
      <button type="button" className="btn" onClick={locate} disabled={state === 'busy'}>
        <LocateFixed size={19} aria-hidden="true" /> {state === 'busy' ? t.locating : t.useMyLocation}
      </button>
      <p role="status" className="picker-msg">{state === 'error' ? t.locationError : ''}</p>
    </div>
  );
}
