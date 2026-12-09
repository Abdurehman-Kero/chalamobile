import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

/**
 * The right side of the home banner: a slideshow of flagship phones that changes by itself.
 *
 * Each phone is drawn here (no photo files to load). To show a real photo instead, put the
 * picture in `public/hero/` and set `image` on that slide, e.g. image: '/hero/iphone-17.png'.
 * Names and brands are not translated; they are the product names.
 */

interface Colors { room: string; body: string; frame: string; plateau: string }
interface Slide {
  id: string;
  brand: 'Apple' | 'Samsung';
  name: string;
  look: 'iphone' | 'galaxy';
  query: string;        // what the shop page searches for when the card is tapped
  colors: Colors;
  image?: string;       // optional real photo (see above)
}

const SLIDES: Slide[] = [
  {
    id: 'iphone-18-pro-max', brand: 'Apple', name: 'iPhone 18 Pro Max', look: 'iphone', query: 'iPhone',
    colors: { room: '#27324d', body: '#3b4b75', frame: '#8294c2', plateau: '#2f3d63' },
  },
  {
    id: 'iphone-17-pro-max', brand: 'Apple', name: 'iPhone 17 Pro Max', look: 'iphone', query: 'iPhone',
    colors: { room: '#3a2a22', body: '#d9763a', frame: '#f0a46a', plateau: '#c2652c' },
  },
  {
    id: 'galaxy-s24-ultra', brand: 'Samsung', name: 'Galaxy S24 Ultra', look: 'galaxy', query: 'Samsung',
    colors: { room: '#352f42', body: '#8c82a8', frame: '#bab2d0', plateau: '#72688c' },
  },
  {
    id: 'galaxy-s23-ultra', brand: 'Samsung', name: 'Galaxy S23 Ultra', look: 'galaxy', query: 'Samsung',
    colors: { room: '#243630', body: '#5b7f68', frame: '#8fb59c', plateau: '#4a6a56' },
  },
];

const INTERVAL_MS = 4500;

function Lens({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#d9d9de" />
      <circle cx={cx} cy={cy} r={r * 0.78} fill="#0e0e12" />
      <circle cx={cx} cy={cy} r={r * 0.4} fill="#1d2440" />
      <circle cx={cx - r * 0.28} cy={cy - r * 0.28} r={r * 0.14} fill="#8fa0d6" opacity="0.85" />
    </g>
  );
}

/** A phone seen from the back. The camera layout tells the two families apart. */
function PhoneArt({ look, colors }: { look: Slide['look']; colors: Colors }) {
  const corner = look === 'iphone' ? 20 : 12;
  return (
    <svg viewBox="0 0 120 240" className="h-full w-auto" aria-hidden="true" focusable="false">
      {/* side buttons */}
      <rect x="11" y="58" width="4" height="16" rx="1.5" fill={colors.frame} />
      <rect x="11" y="86" width="4" height="26" rx="1.5" fill={colors.frame} />
      <rect x="105" y="84" width="4" height="34" rx="1.5" fill={colors.frame} />
      {/* body */}
      <rect x="14" y="6" width="92" height="228" rx={corner} fill={colors.body} stroke={colors.frame} strokeWidth="3" />
      <rect x="22" y="80" width="3" height="120" rx="1.5" fill="#fff" opacity="0.14" />
      {look === 'iphone' ? (
        <g>
          <rect x="22" y="14" width="76" height="48" rx="12" fill={colors.plateau} />
          <Lens cx={36} cy={28} r={8.5} />
          <Lens cx={36} cy={48} r={8.5} />
          <Lens cx={57} cy={38} r={8.5} />
          <circle cx={82} cy={27} r={4} fill="#f4e9c8" />
          <circle cx={82} cy={48} r={3.2} fill="#0e0e12" />
          <circle cx={89} cy={38} r={1.6} fill="#0e0e12" />
        </g>
      ) : (
        <g>
          <Lens cx={34} cy={28} r={7.5} />
          <Lens cx={34} cy={48} r={7.5} />
          <Lens cx={34} cy={68} r={7.5} />
          <Lens cx={34} cy={88} r={7.5} />
          <circle cx={54} cy={28} r={3.2} fill="#f4e9c8" />
          <circle cx={54} cy={46} r={2.4} fill="#0e0e12" />
        </g>
      )}
    </svg>
  );
}

export function PhoneShowcase() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Changes by itself, but not while someone is pointing at it, when the tab is hidden, or when
  // the person has asked their device for less motion.
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex(i => (i + 1) % SLIDES.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused]);

  const active = SLIDES[index] ?? SLIDES[0]!;

  return (
    <div
      className="relative w-[34vw] max-w-[150px] sm:w-[200px] md:ml-auto md:w-full md:max-w-sm"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
    >
      <Link
        to={`/shop?q=${encodeURIComponent(active.query)}`}
        aria-label={`${active.brand} ${active.name}`}
        className="relative block aspect-[3/4] overflow-hidden rounded-xl text-white shadow-pop sm:rounded-2xl md:aspect-[4/5]"
      >
        {SLIDES.map((s, i) => (
          <div
            key={s.id} aria-hidden={i !== index}
            className={`absolute inset-0 flex items-start justify-center pt-[14%] transition-opacity duration-700 ease-in-out ${i === index ? 'opacity-100' : 'opacity-0'}`}
            style={{ backgroundColor: s.colors.room }}
          >
            <div className="float h-[62%] md:h-[64%]">
              {s.image
                ? <img src={s.image} alt="" loading={i === 0 ? 'eager' : 'lazy'} className="h-full w-auto object-contain" />
                : <PhoneArt look={s.look} colors={s.colors} />}
            </div>
          </div>
        ))}

        <div className="absolute inset-x-0 bottom-0 bg-black/45 px-2.5 pb-2 pt-4 sm:px-4 sm:pb-3 sm:pt-6">
          <span className="block text-[9px] font-semibold uppercase tracking-wider text-white/70 sm:text-[11px]">{active.brand}</span>
          <span className="block truncate text-[11px] font-bold leading-tight sm:text-base">{active.name}</span>
        </div>
      </Link>

      {/* along the top, so they never cover the phone's name */}
      <div className="absolute inset-x-0 top-1 z-10 flex justify-center gap-0.5 sm:top-2 sm:gap-1.5">
        {SLIDES.map((s, i) => (
          <button
            key={s.id} type="button" aria-label={s.name} aria-current={i === index}
            onClick={() => setIndex(i)}
            className="grid h-5 w-5 place-items-center sm:h-6 sm:w-6"
          >
            <span className={`block h-1.5 rounded-full transition-all sm:h-2 ${i === index ? 'w-4 bg-brand sm:w-5' : 'w-1.5 bg-white/60 sm:w-2'}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
