'use client';

import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';
import { BookOpen, Code2, Info, Layers3, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  ASTRA_VERSIONS,
  MODEL_GROUPS,
  isAstraVersion,
  collectionHref,
  type BrowseGroup,
  type CaseIndex,
  type Locale,
} from '@/lib/catalog';
import { messages } from '@/lib/i18n';
import { FABLE_RELEASE_URL, RECENT_MODELS } from '@/lib/site.mjs';

type Props = {
  locale: Locale;
  group: string;
  groups: Record<string, CaseIndex[]>;
  search: string;
  query: string;
  onQuery: (query: string) => void;
  onExplore: (event: MouseEvent<HTMLAnchorElement>) => void;
};

// Keep arrow-key navigation while allowing native links and opening a new tab.
function focusLink(event: KeyboardEvent<HTMLAnchorElement>) {
  if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  const nav = event.currentTarget.closest('nav');
  if (!nav) return;
  const links = Array.from(nav.querySelectorAll('a'));
  const index = links.indexOf(event.currentTarget);
  event.preventDefault();
  const direction = event.key === 'ArrowLeft' ? -1 : 1;
  links[(index + direction + links.length) % links.length].focus();
}

export function CollectionNav({
  locale,
  group,
  groups,
  search,
  query,
  onQuery,
  onExplore,
}: Props) {
  const t = messages[locale];
  const model = RECENT_MODELS.find(({ key }) => key === group);
  const models = {
    ada: t.ada,
    opus56: t.opus56,
    sonnet56: t.sonnet56,
    astra: t.astraSeries,
    fable: 'Claude Fable 5.2',
    gif: 'GPT-Image-2.6',
  };
  function navLink(view: BrowseGroup | 'about', label: ReactNode) {
    return (
      <a
        key={view}
        href={collectionHref('all', 'curated', search, view)}
        aria-current={group === view ? 'page' : undefined}
        onClick={onExplore}
        onKeyDown={focusLink}
      >
        {label}
        {view !== 'about' && <small>{groups[view].length}</small>}
      </a>
    );
  }

  return (
    <>
      <div className="collection-head">
        <h2>
          <Layers3 size={20} />
          {t.collectionTitle}
        </h2>
        <nav className="collection-links" aria-label={t.related}>
          {navLink(
            'claude-code',
            <>
              <Code2 size={16} />
              <span>{t.tools}</span> Claude Code
            </>,
          )}
          {navLink(
            'reference',
            <>
              <BookOpen size={15} />
              {t.reference}
            </>,
          )}
          {navLink(
            'about',
            <>
              <Info size={15} />
              {t.about}
            </>,
          )}
        </nav>
        <label className="search" htmlFor="case-search">
          <Search size={18} />
          <Input
            id="case-search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchLabel}
            disabled={group === 'about'}
          />
        </label>
      </div>
      <nav className="model-nav" aria-label={t.models}>
        <span>{t.models}</span>
        {MODEL_GROUPS.map((view) =>
          navLink(
            view,
            isAstraVersion(view) ? ASTRA_VERSIONS[view].label : models[view],
          ),
        )}
      </nav>
      {locale === 'en' && (
        <p className="source-language-note">{t.sourceLanguage}</p>
      )}
      {group === 'claude-code' && (
        <p className="reference-notice">{t.claudeNotice}</p>
      )}
      {group === 'reference' && (
        <p className="reference-notice">{t.referenceNotice}</p>
      )}
      {model && (
        <p className="reference-notice">
          {model.key === 'ada' ? t.adaNotice : t.claude56Notice}{' '}
          <a href={model.url} target="_blank" rel="noreferrer">
            {model.key === 'ada' ? 'OpenAI Voyager' : t.fableDocs} ↗
          </a>
        </p>
      )}
      {group === 'fable' && (
        <p className="reference-notice">
          {t.fableNotice}{' '}
          <a href={FABLE_RELEASE_URL} target="_blank" rel="noreferrer">
            {t.fableDocs} ↗
          </a>
        </p>
      )}
      {group === 'gif' && (
        <p className="reference-notice">
          {t.gifNotice}{' '}
          <a
            href="https://developers.openai.com/api/docs/guides/image-generation#generate-animated-gif-output"
            target="_blank"
            rel="noreferrer"
          >
            {t.gifDocs} ↗
          </a>
        </p>
      )}
    </>
  );
}
