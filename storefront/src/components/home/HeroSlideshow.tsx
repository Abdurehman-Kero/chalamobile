import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { useT, type Key } from '../../i18n';
import { SHOP_PHONE } from '../../lib/config';
import { Icon, type IconName } from '../ui/Icon';

/**
 * The home banner: one headline over a slideshow of real product photos.
 *
 * Photos are free-licence images from Unsplash (see public/hero/README.md), saved in three widths
 * so a phone downloads the 800px file and a wide screen the 1920px one. To change a photo, drop the
 * three files in public/hero and edit its entry here.
 *
 * Phone layout: text on top, the photo underneath, fading into the dark panel, so the product is
 * never behind the words. From `lg` up the photo moves to the right and fades in from the left.
 * `mobile` / `desktop` are CSS object-position values: where the product sits inside the crop.
 */
const SLIDES: { name: string; mobile: string; desktop: string; full?: boolean; widths?: number[] }[] = [
  // The shop's own banner picture: it fills the whole panel on a wide screen (`full`), no fade.
  { name: 'showroom', mobile: '100% 50%', desktop: '75% 50%', full: true, widths: [800, 1280, 1636] },
  { name: 'phones', mobile: '62% 50%', desktop: '8% 50%' },
  { name: 'laptops', mobile: '50% 55%', desktop: '50% 55%' },
  { name: 'accessories', mobile: '42% 50%', desktop: '50% 50%' },
  { name: 'earbuds', mobile: '50% 50%', desktop: '50% 50%' },
];
const WIDTHS = [800, 1280, 1920];
const SLIDE_MS = 5500;
const SWIPE_PX = 40;

const TRUST: { icon: IconName; label: Key }[] = [
  { icon: 'shield', label: 'hero.confirmed' },
  { icon: 'truck', label: 'perk.delivery' },
  { icon: 'phone', label: 'perk.call' },
];

export function HeroSlideshow({ total }: { total: number }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(() => document.hidden);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback((to: number) => setIndex(((to % SLIDES.length) + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Advance on a timer, always. Changing `index` (by hand or by the timer) restarts it, so a visitor
  // who just tapped an arrow gets a full interval to look. It stops only while the tab is hidden or
  // while someone is moving through the banner with the keyboard. (For people who ask their device
  // for less motion the global stylesheet makes the change instant instead of a fade.)
  useEffect(() => {
    if (focused || hidden) return;
    const timer = window.setTimeout(() => setIndex(i => (i + 1) % SLIDES.length), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [index, focused, hidden]);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent<HTMLElement>) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(e.clientY - start.y)) go(index + (dx < 0 ? 1 : -1));
  };

  const words = t('home.title').split(' ');
  const lastWord = words.pop();

  const arrow = 'absolute z-10 grid place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/65 h-9 w-9 lg:h-11 lg:w-11';

  return (
    <section
      className="mx-auto w-full max-w-7xl px-4 pt-1 sm:px-6 sm:pt-2 lg:px-8"
      role="region" aria-roledescription="carousel" aria-label={t('hero.slides')}
    >
      <div
        className="relative isolate min-h-[38rem] touch-pan-y select-none overflow-hidden rounded-2xl bg-night text-white sm:min-h-[41rem] sm:rounded-3xl lg:h-[31rem] lg:min-h-0 xl:h-[34rem]"
        onFocus={e => setFocused(e.target.matches(':focus-visible'))}
        onBlur={() => setFocused(false)}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { swipe.current = null; }}
      >
        {/* The photos. Stacked and cross-faded; only the current one is opaque. Each slide is a soft,
            blurred copy of its own photo (so the area behind the text takes the photo's colours, never
            black) with the sharp photo on top, melting into it. */}
        {SLIDES.map((slide, i) => {
          const widths = slide.widths ?? WIDTHS;
          const backdropOnWide = slide.full ? 'lg:hidden' : '';
          return (
            <div
              key={slide.name}
              className={`absolute inset-0 -z-10 transition-opacity duration-700 ease-in-out ${i === index ? 'opacity-100' : 'opacity-0'}`}
            >
              <img
                src={`/hero/${slide.name}-${widths[0]}.webp`} alt="" aria-hidden="true" draggable={false}
                loading={i === 0 ? 'eager' : 'lazy'} decoding="async"
                className={`absolute inset-0 h-full w-full scale-125 object-cover blur-3xl ${backdropOnWide}`}
              />
              <div className={`absolute inset-0 bg-black/30 ${backdropOnWide}`} />
              <div className={`hero-photo absolute inset-x-0 bottom-0 h-[44%] sm:h-[46%] ${slide.full ? 'hero-photo-full lg:inset-0 lg:h-full' : 'lg:inset-y-0 lg:left-[42%] lg:h-full'}`}>
                <img
                  src={`/hero/${slide.name}-${widths[1]}.webp`}
                  srcSet={widths.map(w => `/hero/${slide.name}-${w}.webp ${w}w`).join(', ')}
                  sizes={slide.full ? '(min-width: 1280px) 1216px, 100vw' : '(min-width: 1024px) 65vw, 100vw'}
                  alt="" aria-hidden="true" draggable={false}
                  loading={i === 0 ? 'eager' : 'lazy'} decoding="async" fetchPriority={i === 0 ? 'high' : 'low'}
                  style={{ '--pos-m': slide.mobile, '--pos-d': slide.desktop } as CSSProperties}
                  className="h-full w-full object-cover [object-position:var(--pos-m)] lg:[object-position:var(--pos-d)]"
                />
              </div>
            </div>
          );
        })}

        <div className="relative flex h-full flex-col px-5 pb-6 pt-6 sm:px-10 sm:pt-10 lg:justify-center lg:pl-[6.5rem] lg:pr-14 lg:pb-16 lg:pt-8">
          <div className="max-w-xl lg:max-w-[38rem]">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm sm:text-sm">
              <Icon name="store" size={15} className="text-brand" /> {t('home.productsInShop', { n: total })}
            </p>
            <h1 className="mt-4 text-[2.1rem] font-extrabold [text-shadow:0_2px_16px_rgb(0_0_0/0.5)] leading-[1.08] tracking-tight sm:text-5xl lg:mt-6 lg:text-[3.1rem] xl:text-[3.6rem]">
              {words.join(' ')}{' '}
              <span className="relative inline-block text-brand">
                {lastWord}
                <svg className="absolute -bottom-2 left-0 h-2 w-full" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M1 6.500C25 2 60 1.500 99 5" fill="none" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-4 max-w-md [text-shadow:0_1px_10px_rgb(0_0_0/0.5)] text-[15px] leading-snug text-white/85 sm:text-lg sm:leading-relaxed lg:mt-5">
              {t('home.sub')}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3">
              <Link to="/shop" className="inline-flex min-h-12 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-brand px-5 text-base font-semibold text-on-brand transition-colors hover:bg-brand-hover sm:px-7">
                {t('home.shopNow')} <Icon name="chevronRight" size={18} />
              </Link>
              <a href={`tel:${SHOP_PHONE}`}
                className="inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/60 bg-black/10 px-5 text-base font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15 sm:px-7">
                <Icon name="phone" size={19} /> {t('home.callToOrder')}
              </a>
            </div>
          </div>

          <ul className="hidden items-center gap-5 [text-shadow:0_1px_8px_rgb(0_0_0/0.6)] lg:absolute lg:flex lg:bottom-9 lg:left-[6.5rem]">
            {TRUST.map((item, i) => (
              <li key={item.label} className={`flex items-center gap-2.5 text-sm font-semibold text-white/95 ${i > 0 ? 'border-l border-white/30 pl-5' : ''}`}>
                <Icon name={item.icon} size={22} className="shrink-0" /> {t(item.label)}
              </li>
            ))}
          </ul>
        </div>

        <button type="button" onClick={() => go(index - 1)} aria-label={t('hero.prev')} className={`${arrow} bottom-[17%] left-3 sm:bottom-[18%] lg:bottom-auto lg:left-4 lg:top-1/2 lg:-translate-y-1/2`}>
          <Icon name="chevronLeft" size={20} />
        </button>
        <button type="button" onClick={() => go(index + 1)} aria-label={t('hero.next')} className={`${arrow} bottom-[17%] right-3 sm:bottom-[18%] lg:bottom-auto lg:right-4 lg:top-1/2 lg:-translate-y-1/2`}>
          <Icon name="chevronRight" size={20} />
        </button>

        <div className="absolute inset-x-0 bottom-1 z-10 flex justify-center" role="group">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.name} type="button" onClick={() => go(i)}
              aria-label={t('hero.goTo', { n: i + 1 })} aria-current={i === index}
              className="grid h-8 w-6 place-items-center"
            >
              <span className={`block h-2 rounded-full transition-all duration-300 ${i === index ? 'w-5 bg-brand' : 'w-2 bg-white/70'}`} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
