import {
  BookOpen, CalendarDays, Circle, Clock, Compass, Moon, MoonStar, ScrollText, Sparkles, Star, Sun, Sunrise, Sunset,
} from 'lucide-react';

// Names usable in content.json. Add a lucide icon here to make it available there.
const icons = {
  sun: Sun, hands: MoonStar, calendar: CalendarDays, star: Star, book: BookOpen, scroll: ScrollText,
  clock: Clock, compass: Compass, sunrise: Sunrise, sunset: Sunset, moon: Moon, stars: Sparkles,
};

export default function Icon({ name, size = 22 }) {
  const C = icons[name] || Circle;
  return <C size={size} strokeWidth={1.75} aria-hidden="true" />;
}
