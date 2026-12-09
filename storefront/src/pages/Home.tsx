import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getHome } from '../api/shop';
import { errorMessage } from '../api/client';
import { categoryName, useT, type Key } from '../i18n';
import { SHOP_PHONE_DISPLAY } from '../lib/config';
import type { HomeData, Product } from '../types';
import { Icon, type IconName } from '../components/ui/Icon';
import { ErrorState, PageLoader } from '../components/ui/States';
import { Seo } from '../components/ui/Seo';
import { HeroSlideshow } from '../components/home/HeroSlideshow';
import { ProductImage } from '../components/product/ProductImage';
import { ProductCard } from '../components/product/ProductCard';
import { ProductExplorer } from '../components/product/ProductExplorer';
import { Rail } from '../components/product/Rail';

const pad = 'px-4 sm:px-6 lg:px-8';
const wrap = `mx-auto w-full max-w-7xl ${pad}`;

const PERKS: { icon: IconName; title: Key; text: Key }[] = [
  { icon: 'truck', title: 'perk.delivery', text: 'perk.deliveryText' },
  { icon: 'wallet', title: 'perk.pay', text: 'perk.payText' },
  { icon: 'wrench', title: 'perk.repairs', text: 'perk.repairsText' },
  { icon: 'phone', title: 'perk.call', text: 'perk.call' },
];

/** Phones: a swipeable row of small pills. Larger screens: a four-part strip. */
function Perks() {
  const t = useT();
  return (
    <section className={`${wrap} mt-3 sm:mt-6`} aria-label={t('perk.delivery')}>
      <ul className="rail flex gap-2 overflow-x-auto sm:hidden">
        {PERKS.map(p => (
          <li key={p.title} className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface py-1.5 pl-2 pr-3.5 text-[13px] font-semibold">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-soft text-brand-ink"><Icon name={p.icon} size={14} /></span>
            {t(p.title)}
          </li>
        ))}
      </ul>
      <ul className="hidden grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid md:grid-cols-4">
        {PERKS.map(p => (
          <li key={p.title} className="flex items-center gap-3 bg-surface px-4 py-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-ink"><Icon name={p.icon} size={19} /></span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold leading-tight">{t(p.title)}</span>
              <span className="mt-0.5 block text-xs leading-tight text-muted">{p.text === 'perk.call' ? SHOP_PHONE_DISPLAY : t(p.text)}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A swipeable row of round category icons, each with a photo from one of its products. */
function Categories({ data }: { data: HomeData }) {
  const t = useT();
  const all: Product[] = [data.hero, ...data.trending, ...data.featured, ...data.picks].filter((p): p is Product => !!p);
  const photoFor = (category: string) => all.find(p => p.category === category && p.image)?.image ?? null;
  if (data.categories.length === 0) return null;

  const item = 'group flex w-[72px] shrink-0 flex-col items-center gap-1.5 text-center sm:w-24 sm:gap-2';
  const label = 'line-clamp-2 text-[11px] font-semibold leading-tight sm:text-xs';
  return (
    <section className={`${wrap} mt-5 sm:mt-10`} aria-label={t('home.categoriesAria')}>
      <div className="rail overflow-x-auto pb-1">
        {/* mx-auto centres the row when it fits and lets it scroll from the left when it does not. */}
        <div className="mx-auto flex w-max gap-2 sm:gap-5">
          <Link to="/shop" className={item}>
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand-ink transition-transform group-hover:-translate-y-0.5 sm:h-20 sm:w-20">
              <Icon name="grid" size={24} />
            </span>
            <span className={label}>{t('home.viewAll')}</span>
          </Link>
          {data.categories.map(c => (
            <Link key={c.name} to={`/shop?category=${encodeURIComponent(c.name)}`} className={item}>
              <ProductImage
                src={photoFor(c.name)} alt="" width={160} sizes="80px"
                className="h-14 w-14 rounded-2xl border border-line transition-transform group-hover:-translate-y-0.5 sm:h-20 sm:w-20"
              />
              <span className={label}>{categoryName(t, c.name)}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function RepairBand() {
  const t = useT();
  return (
    <section className={`${wrap} mt-9 sm:mt-14`} aria-label={t('repair.title')}>
      <div className="flex flex-col gap-4 rounded-2xl bg-brand-soft p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:rounded-3xl sm:p-8">
        <div className="flex items-start gap-3 sm:gap-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface text-brand-ink sm:h-12 sm:w-12"><Icon name="wrench" size={22} /></span>
          <div>
            <h2 className="text-base font-bold tracking-tight sm:text-xl">{t('repair.title')}</h2>
            <p className="mt-1 max-w-xl text-[13px] leading-snug text-muted sm:text-base">{t('repair.text')}</p>
          </div>
        </div>
        <Link to="/contact" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-brand px-6 text-[15px] font-semibold text-on-brand transition-colors hover:bg-brand-hover sm:min-h-12 sm:text-base">
          {t('repair.button')}
        </Link>
      </div>
    </section>
  );
}

export default function Home() {
  const t = useT();
  const { data, isPending, isError, error, refetch } = useQuery({ queryKey: ['home'], queryFn: getHome, staleTime: 60_000 });

  return (
    <div className="pb-4">
      <Seo description={t('seo.home')} />
      {isPending ? (
        <PageLoader />
      ) : isError ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : (
        <>
          <HeroSlideshow total={data.total} />
          <Perks />
          <Categories data={data} />

          {data.trending.length > 0 && (
            <Rail title={t('home.trending')} subtitle={t('home.trendingSub')} seeAllTo="/shop?tab=top">
              {data.trending.map(p => <ProductCard key={p.id} product={p} showSold rail />)}
            </Rail>
          )}
          {data.featured.length > 0 && (
            <Rail title={t('home.featuredDevices')} subtitle={t('home.featuredSub')} seeAllTo="/shop?tab=featured">
              {data.featured.map(p => <ProductCard key={p.id} product={p} rail />)}
            </Rail>
          )}

          <RepairBand />

          {data.picks.length > 0 && (
            <Rail title={t('home.love')} subtitle={t('home.loveSub')}>
              {data.picks.map(p => <ProductCard key={p.id} product={p} rail />)}
            </Rail>
          )}

          <ProductExplorer title={t('home.explore')} subtitle={t('home.productsInShop', { n: data.total })} />
        </>
      )}
    </div>
  );
}
