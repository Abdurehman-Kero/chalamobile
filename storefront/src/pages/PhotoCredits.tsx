import { useT } from '../i18n';
import { PHOTO_CREDITS } from '../lib/photoCredits';
import { Seo } from '../components/ui/Seo';

/** Who took the product photos and under which free licence. Required by those licences. */
export default function PhotoCredits() {
  const t = useT();
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Seo title={t('credits.title')} />
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('credits.title')}</h1>
      <p className="mt-2 text-muted">{t('credits.intro')}</p>
      <ul className="mt-6 divide-y divide-line rounded-2xl border border-line">
        {PHOTO_CREDITS.map(c => (
          <li key={c.file} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="min-w-0">
              <p className="font-semibold">{c.products.join(', ')}</p>
              <p className="text-sm text-muted">{t('credits.by', { name: c.author })}</p>
            </div>
            <p className="shrink-0 text-sm">
              <a className="text-link underline-offset-2 hover:underline" href={c.licenseUrl} target="_blank" rel="noopener noreferrer">{c.license}</a>
              {' · '}
              <a className="text-link underline-offset-2 hover:underline" href={c.page} target="_blank" rel="noopener noreferrer">{t('credits.source')}</a>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
