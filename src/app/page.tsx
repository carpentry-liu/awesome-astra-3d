/* oxlint-disable next/no-img-element -- Source media stays on original hosts; no image proxy or transformations. */
'use client';
import {
  useEffect,
  useCallback,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  Box,
  ArrowUpRight,
  Search,
  ArrowRight,
  Code2,
  Layers3,
  ExternalLink,
  Play,
  Pause,
  FileJson,
  FileText,
  Link2,
  SlidersHorizontal,
  RotateCcw,
  Star,
  Languages,
} from 'lucide-react';
import { CollectionNav } from './collection-nav';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  filterCases,
  fullPromptUrl,
  BROWSE_GROUPS,
  DEFAULT_FILTERS,
  catalogFacets,
  type Filters,
  readCatalogSearch,
  writeCatalogSearch,
  readLocale,
  writeLocale,
  caseHref,
  demoHref,
  type Case,
  type CaseIndex,
  type Locale,
} from '@/lib/catalog';
import { messages, categoryLabel, evidenceLabel, workTitle } from '@/lib/i18n';
import { readerStatus } from '@/lib/case-copy';
import { registerCatalogTool } from '@/lib/webmcp';
import casesData from '../../data/catalog-index.json';
import { VideoPlayer, videoTime } from '@/components/video-player';
import { GifPlayer, useGifPlayback } from '@/components/gif-player';
import { Editorial, Welcome } from './welcome';
import { navigateToSection, plainActivation } from '@/lib/section-navigation';
import {
  CONTRIBUTING_URL,
  ENGLISH_HOME,
  METRICS_NOTICE,
  METRICS_NOTICE_URL,
  GUIDE_URLS,
  PAGE_SIZE as pageSize,
  REPOSITORY_URL as github,
} from '@/lib/site.mjs';

const allCases = casesData as CaseIndex[];
const casesById = new Map(allCases.map((item) => [item.id, item]));
const groupCases = Object.fromEntries(
  BROWSE_GROUPS.map((group) => [
    group,
    filterCases(allCases, { group }),
  ]),
);
const latestAdded = allCases.reduce(
  (latest, c) => (c.addedAt > latest ? c.addedAt : latest),
  '',
);
const imageKinds: Record<string, [string, string]> = {
  'gif-frame': ['GIF 动图', 'GIF animation'],
  illustration: ['模型示意图', 'Illustration'],
  comparison: ['对照媒体', 'Comparison'],
  'concept-art': ['概念图', 'Concept art'],
  'generated-cover': ['生成封面', 'Generated cover'],
  'edited-screenshot': ['编辑截图', 'Edited screenshot'],
  'initial-output': ['初始版本', 'Initial output'],
  'final-output': ['完成版本', 'Final output'],
  render: ['场景渲染', 'Scene render'],
  'gameplay-screenshot': ['实机截图', 'Gameplay screenshot'],
  'source-video-still': ['原片截帧', 'Video still'],
  'source-media': ['来源媒体', 'Source media'],
  'author-screenshot': ['作者作品图', 'Creator screenshot'],
  'author-render': ['作者渲染图', 'Creator render'],
  'demo-screenshot': ['演示实拍', 'Live demo screenshot'],
  'author-comparison': ['作者对照图', 'Creator comparison'],
  'video-poster': ['视频封面', 'Video poster'],
  'editorial-cover': ['分享卡片', 'Editorial cover'],
};
function Preview({
  item,
  locale,
  priority = false,
  animate = false,
}: {
  item: CaseIndex;
  locale: Locale;
  priority?: boolean;
  animate?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [animationFailed, setAnimationFailed] = useState(false);
  const animation = animate && !animationFailed ? item.animatedGif?.url : null;
  const t = messages[locale];
  return item.imageUrl && !failed ? (
    <>
      <img
        key={animation || item.imageUrl}
        src={animation || item.imageUrl}
        data-image-kind={item.imageKind}
        alt={workTitle(item, locale)}
        loading={priority ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={() => (animation ? setAnimationFailed(true) : setFailed(true))}
      />
      {animationFailed && (
        <output className="gif-preview-note">{t.gifPreviewFailed}</output>
      )}
    </>
  ) : (
    <div className="media-note">
      <span>{item.platform.toUpperCase()}</span>
      <Play size={28} />
      <p>{failed ? t.imageFailed : t.imageSource}</p>
      <small>{t.imageContext}</small>
    </div>
  );
}
function OutLink({
  href,
  children,
  className = '',
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      className={className}
      href={href}
      target="_blank"
      rel="noreferrer"
      data-atlas-star={href === github || undefined}
    >
      {children}
    </a>
  );
}
function validDetail(value: unknown, id: string): value is Case {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<Case>;
  return (
    item.id === id &&
    typeof item.title === 'string' &&
    typeof item.summary === 'string' &&
    typeof item.sourceUrl === 'string' &&
    Array.isArray(item.evidenceUrls) &&
    Array.isArray(item.outputType)
  );
}

export default function Home() {
  const [gifPlaying, setGifPlaying] = useGifPlayback();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const { query, group, category, platform, resource, order } = filters;
  function updateFilters(changes: Filters) {
    setFilters((current) => ({ ...current, ...changes }));
  }
  const [locale, setLocale] = useState<Locale>('zh'),
    [urlReady, setUrlReady] = useState(false);
  const [currentSearch, setCurrentSearch] = useState(''),
    [pageHash, setPageHash] = useState('');
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied' | 'failed'>(
    'idle',
  );
  const [sharedFilters, setSharedFilters] = useState('');
  const filterSignature = JSON.stringify(filters);
  const activeSearch = writeLocale(
    writeCatalogSearch(currentSearch, filters),
    locale,
  );
  const [pagination, setPagination] = useState({
    signature: '',
    count: pageSize,
  });
  const visibleCount =
    pagination.signature === filterSignature ? pagination.count : pageSize;
  const [selectedId, setSelectedId] = useState<string | null>(null),
    [selected, setSelected] = useState<Case | null>(null);
  const [detailError, setDetailError] = useState(false),
    [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>(
      'idle',
    );
  const detailCache = useRef(new Map<string, Case>());
  const selectCase = useCallback((id: string | null) => {
    setSelectedId(id);
    setSelected(id ? (detailCache.current.get(id) ?? null) : null);
    setDetailError(false);
    setCopyStatus('idle');
  }, []);
  const t = messages[locale];
  const selectedIndex = selectedId ? casesById.get(selectedId) : undefined;
  const selectedDemo = selected && demoHref(selected, locale);
  const selectedPrompt = selected && fullPromptUrl(selected);
  const { categories, platforms, positions } = useMemo(
    () => catalogFacets(groupCases[group] ?? []),
    [group],
  );
  const cases = useMemo(
    () => filterCases(groupCases[filters.group] ?? [], filters),
    [filters],
  );

  useEffect(() => {
    const sync = () => {
      setFilters(readCatalogSearch(window.location.search));
      setLocale(readLocale(window.location.search));
      setCurrentSearch(window.location.search);
      setPageHash(window.location.hash);
      setUrlReady(true);
    };
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  useEffect(() => {
    if (!urlReady) return;
    history.replaceState(
      history.state,
      '',
      window.location.pathname + activeSearch + window.location.hash,
    );
    document.documentElement.lang = locale === 'en' ? 'en' : 'zh-CN';
  }, [activeSearch, locale, urlReady]);
  useEffect(() => {
    const sync = () => {
      const id = new URLSearchParams(window.location.hash.slice(1)).get('case');
      selectCase(id && casesById.has(id) ? id : null);
      setPageHash(window.location.hash);
    };
    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, [selectCase]);
  useEffect(() => registerCatalogTool(allCases), []);
  useEffect(() => {
    if (!selectedId || detailCache.current.has(selectedId)) return;
    const lifecycle = new AbortController();
    void fetch(`./case-data/${encodeURIComponent(selectedId)}.json`, {
      signal: lifecycle.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Case response unavailable');
        const value: unknown = await response.json();
        if (!validDetail(value, selectedId))
          throw new Error('Case response mismatch');
        if (lifecycle.signal.aborted) return;
        detailCache.current.set(selectedId, value);
        setSelected(value);
      })
      .catch(() => {
        if (!lifecycle.signal.aborted) setDetailError(true);
      });
    return () => lifecycle.abort();
  }, [selectedId]);

  function openCase(event: MouseEvent<HTMLAnchorElement>, item: CaseIndex) {
    if (!plainActivation(event)) return;
    event.preventDefault();
    selectCase(item.id);
    const hash = `#case=${encodeURIComponent(item.id)}`;
    history.replaceState(
      history.state,
      '',
      window.location.pathname + window.location.search + hash,
    );
    setPageHash(hash);
  }
  function closeCase() {
    selectCase(null);
    history.replaceState(
      history.state,
      '',
      window.location.pathname + window.location.search,
    );
    setPageHash('');
  }
  function sectionLink(
    event: MouseEvent<HTMLAnchorElement>,
    section: 'top' | 'collection',
  ) {
    if (navigateToSection(event, section)) setPageHash(`#${section}`);
  }
  async function copyCase() {
    if (!selectedId) return;
    try {
      await navigator.clipboard.writeText(
        new URL(caseHref(selectedId, locale), window.location.href).href,
      );
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
  }
  async function copyCollection() {
    setSharedFilters(activeSearch);
    try {
      const url = new URL(window.location.href);
      url.search = activeSearch;
      url.hash = 'collection';
      await navigator.clipboard.writeText(url.href);
      setShareStatus('copied');
    } catch {
      setShareStatus('failed');
    }
  }
  // Read the actual destination so clicking and opening in a new tab agree.
  function openCollection(event: MouseEvent<HTMLAnchorElement>) {
    if (!plainActivation(event)) return;
    const target = readCatalogSearch(event.currentTarget.search);
    if (event.currentTarget.closest('#collection')) {
      event.preventDefault();
      window.history.replaceState(history.state, '', event.currentTarget.href);
    } else {
      navigateToSection(event, 'collection');
    }
    setFilters(target);
    setPageHash('#collection');
  }
  const resourceOptions = {
    all: t.allMaterials,
    'hands-on': t.handsOn,
    source: t.sourceFilter,
    demo: t.demo,
    prompt: t.originalPrompt,
    video: t.video,
  };
  const grid = (
    <div className="catalog-layout">
      <aside className="catalog-sidebar" aria-label={t.searchLabel}>
        <h3>
          <Layers3 size={15} />
          {t.types}
        </h3>
        <div className="filter-row" aria-label={t.types}>
          {categories.map(([c, count]) => (
            <button
              key={c}
              className={category === c ? 'filter active' : 'filter'}
              onClick={() => updateFilters({ category: c })}
              aria-pressed={category === c}
            >
              {categoryLabel(c, locale)}
              <span>{count}</span>
            </button>
          ))}
        </div>
        <h3>
          <SlidersHorizontal size={15} />
          {t.origins}
        </h3>
        <div className="platforms" aria-label={t.origins}>
          {platforms.map((p) => (
            <button
              aria-pressed={platform === p}
              className={platform === p ? 'selected' : ''}
              onClick={() => updateFilters({ platform: p })}
              key={p}
            >
              {p === '全部' ? t.all : p}
            </button>
          ))}
        </div>
        <p className="sidebar-note">{t.sidebarNote}</p>
      </aside>
      <div className="catalog-results">
        <div className="material-row">
          <div className="material-filters" aria-label={t.allMaterials}>
            {Object.entries(resourceOptions).map(([value, label]) => (
              <button
                key={value}
                aria-pressed={resource === value}
                className={resource === value ? 'material active' : 'material'}
                onClick={() => updateFilters({ resource: value })}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="collection-tools">
            {group === 'gif' && (
              <button
                aria-pressed={gifPlaying}
                onClick={() => setGifPlaying(!gifPlaying)}
              >
                {gifPlaying ? <Pause size={14} /> : <Play size={14} />}
                {gifPlaying ? t.gifStopAll : t.gifPlayAll}
              </button>
            )}
            <button
              aria-pressed={order === 'newest'}
              onClick={() =>
                updateFilters({
                  order: order === 'newest' ? 'curated' : 'newest',
                })
              }
            >
              {order === 'newest' ? t.newestFirst : t.newest}
            </button>
            <button onClick={copyCollection}>
              <Link2 size={14} />
              {sharedFilters === activeSearch && shareStatus !== 'idle'
                ? shareStatus === 'copied'
                  ? t.filtersCopied
                  : t.shareFailure
                : t.shareFilters}
            </button>
          </div>
        </div>
        {resource === 'hands-on' && (
          <p className="resource-note">
            {t.handsOnNote}{' '}
            <a href={`./${locale === 'en' ? 'en/' : ''}topics/hands-on/`}>
              {t.handsOnGuide} ↗
            </a>
          </p>
        )}
        {resource === 'prompt' && <p className="resource-note">{t.promptNote}</p>}
        {resource === 'demo' && <p className="resource-note">{t.demoNote}</p>}
        <div className="result-bar">
          <span aria-live="polite">
            <strong>{cases.length}</strong> {t.results} <i>/</i>{' '}
            {group === 'gif'
              ? t.gifGrade
              : group === 'reference'
                ? t.referenceGrade
                : t.sourceGrade}
          </span>
        </div>
        {cases.length ? (
          <>
            <div className="case-grid">
              {cases.slice(0, visibleCount).map((item, i) => {
                const href = caseHref(item.id, locale);
                const demo = demoHref(item, locale);
                return (
                  <article className="case-card" key={item.id}>
                    <a
                      className="case-image"
                      href={href}
                      onClick={(event) => openCase(event, item)}
                      aria-label={`${t.openArchive}: ${workTitle(item, locale)}`}
                    >
                      <Preview
                        item={item}
                        locale={locale}
                        priority={pageHash === '#collection' && i < 3}
                        animate={gifPlaying && !selectedId}
                      />
                      <span className="image-index">
                        {String(positions.get(item.id)).padStart(2, '0')} /{' '}
                        {categoryLabel(item.category, locale)}
                      </span>
                      <span className="image-open">
                        <ArrowUpRight size={22} />
                      </span>
                      {item.archivedVideos?.length ? (
                        <span className="image-kind video-badge">
                          <Play size={12} />
                          {t.video} ·{' '}
                          {videoTime(item.archivedVideos[0].durationSeconds)}
                        </span>
                      ) : (
                        item.imageUrl && (
                          <span className="image-kind">
                            {item.imageKind === 'video-poster'
                              ? t.staticImage
                              : (imageKinds[item.imageKind]?.[
                                  locale === 'en' ? 1 : 0
                                ] ??
                                (locale === 'en'
                                  ? 'Source media'
                                  : '来源媒体'))}
                          </span>
                        )
                      )}
                    </a>
                    <div className="card-content">
                      <p className="case-meta">
                        <span>{item.platform}</span>
                        {item.issueNumber && (
                          <OutLink
                            className="issue-link"
                            href={`${github}/issues/${item.issueNumber}`}
                          >
                            Issue #{item.issueNumber}
                          </OutLink>
                        )}
                        <span className={`evidence ${item.evidenceLevel}`}>
                          {evidenceLabel(item.evidenceLevel, locale)}
                        </span>
                        {item.addedAt === latestAdded && (
                          <span className="new-case">{t.newCase}</span>
                        )}
                        {item.outcome === 'failure' && (
                          <span className="failure">{t.failure}</span>
                        )}
                      </p>
                      <h3>
                        <a
                          href={href}
                          onClick={(event) => openCase(event, item)}
                        >
                          {workTitle(item, locale)}
                        </a>
                      </h3>
                      <p className="case-summary">{item.summary}</p>
                      <div className="tags">
                        {item.claudeCode && (
                          <span className="tool-tag">
                            Claude Code ·{' '}
                            {item.claudeCode === 'comparison'
                              ? t.comparedWith
                              : t.madeWith}
                          </span>
                        )}
                        {item.outputType
                          .slice(0, item.claudeCode ? 1 : 2)
                          .map((tag) => (
                            <span key={tag}>{tag}</span>
                          ))}
                      </div>
                      <div className="card-resources">
                        {item.repositoryUrl && (
                          <OutLink href={item.repositoryUrl}>
                            <Code2 size={14} />
                            {t.source}
                          </OutLink>
                        )}
                        {demo && (
                          <OutLink href={demo}>
                            <ArrowUpRight size={14} />
                            {item.demoPair?.primary ?? t.openDemo}
                          </OutLink>
                        )}
                        {item.demoPair && (
                          <OutLink href={item.demoPair.url}>
                            <ArrowUpRight size={14} />
                            {item.demoPair.secondary}
                          </OutLink>
                        )}
                        {item.fullPromptUrl && (
                          <OutLink href={item.fullPromptUrl}>
                            <FileText size={14} />
                            {t.originalPrompt}
                          </OutLink>
                        )}
                      </div>
                      <div className="card-bottom">
                        <span>{item.author ?? t.unknownAuthor}</span>
                        <a
                          href={href}
                          onClick={(event) => openCase(event, item)}
                        >
                          {t.openArchive}
                          <ArrowRight size={15} />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="catalog-pagination">
              <p aria-live="polite">
                {t.showing} {Math.min(visibleCount, cases.length)} /{' '}
                {cases.length}
              </p>
              {visibleCount < cases.length && (
                <button
                  onClick={() =>
                    setPagination({
                      signature: filterSignature,
                      count: visibleCount + pageSize,
                    })
                  }
                >
                  {t.loadMore}
                  <ArrowRight size={16} />
                </button>
              )}
              <a href={`./${locale === 'en' ? 'en/' : ''}browse/`}>
                {t.crawlCatalog}
                <ArrowUpRight size={14} />
              </a>
            </div>
          </>
        ) : (
          <div className="empty">
            <Search size={30} />
            <h3>{t.emptyTitle}</h3>
            <p>{t.emptyNote}</p>
            <button
              onClick={() => setFilters({ ...DEFAULT_FILTERS, group, order })}
            >
              <RotateCcw size={15} />
              {t.clear}
            </button>
          </div>
        )}
      </div>
    </div>
  );
  return (
    <main id="top" tabIndex={-1}>
      <a
        className="skip-link"
        href="#collection"
        onClick={(event) => sectionLink(event, 'collection')}
      >
        {t.skip}
      </a>
      <header className="masthead">
        <a
          className="brand"
          href="#top"
          aria-label={t.home}
          onClick={(event) => sectionLink(event, 'top')}
        >
          <span className="brand-mark">
            <Box size={23} />
          </span>
          <span>
            ASTRA<span className="brand-light"> / 3D ATLAS</span>
          </span>
        </a>
        <nav>
          <a
            href="#collection"
            onClick={(event) => sectionLink(event, 'collection')}
          >
            {t.explore}
          </a>
          <a className="picks-link" href="#featured">
            {t.picks}
          </a>
          <OutLink className="starter-link" href={GUIDE_URLS[locale]}>
            {t.starter}
          </OutLink>
          <OutLink
            className="nav-contribute"
            href={`${github}/issues/new?template=case.yml`}
          >
            {t.contribute}
          </OutLink>
          <a
            className="language-switch"
            href={`./${writeLocale(activeSearch, locale === 'en' ? 'zh' : 'en')}${pageHash}`}
            lang={locale === 'en' ? 'zh-CN' : 'en'}
            onClick={(event) => {
              if (plainActivation(event)) {
                event.preventDefault();
                setLocale(locale === 'en' ? 'zh' : 'en');
              }
            }}
          >
            <Languages size={16} />
            {locale === 'en' ? '中文' : 'English'}
          </a>
          <OutLink className="nav-star" href={github}>
            <Star size={16} />
            {t.star}
            <ArrowUpRight size={14} />
          </OutLink>
        </nav>
      </header>
      <Welcome
        records={allCases}
        groups={groupCases}
        locale={locale}
        search={activeSearch}
        onOpen={openCase}
        onExplore={openCollection}
      />
      <section id="collection" className="collection" tabIndex={-1}>
        <CollectionNav
          locale={locale}
          group={group}
          groups={groupCases}
          search={activeSearch}
          onExplore={openCollection}
          query={query}
          onQuery={(query) => updateFilters({ query })}
        />
        {group === 'about' ? (
          <section className="about">
            <div>
              <p className="eyebrow">HOW WE CURATE</p>
              <h2>{t.aboutTitle}</h2>
              <p>{t.aboutIntro}</p>
              <h3>{t.evidenceTitle}</h3>
              <dl className="evidence-guide">
                <dt>{evidenceLabel('official', locale)}</dt>
                <dd>{t.officialNote}</dd>
                <dt>{evidenceLabel('author', locale)}</dt>
                <dd>{t.authorNote}</dd>
                <dt>{evidenceLabel('secondary', locale)}</dt>
                <dd>{t.secondaryNote}</dd>
                <dt>{evidenceLabel('reference', locale)}</dt>
                <dd>{t.referenceNote}</dd>
              </dl>
              <h3>{t.mediaTitle}</h3>
              <p>{t.mediaNote}</p>
            </div>
            <div>
              <h3>
                {t.coverage} · {latestAdded.replaceAll('-', '.')}
              </h3>
              <ul className="coverage">
                <li>
                  <b>OpenAI / GitHub</b>
                  <span>{t.coverageOpenAI}</span>
                </li>
                <li>
                  <b>X / Twitter</b>
                  <span>{t.coverageX}</span>
                </li>
                <li>
                  <b>Reddit / YouTube / Personal sites</b>
                  <span>{t.coveragePersonal}</span>
                </li>
                <li>
                  <b>Bilibili / Chinese & Japanese media</b>
                  <span>{t.coverageRegional}</span>
                </li>
              </ul>
              <h3>{t.referencesContribute}</h3>
              <OutLink
                className="reference-link"
                href="https://github.com/freestylefly/awesome-gpt-image-2"
              >
                freestylefly / awesome-gpt-image-2
                <ArrowUpRight size={16} />
              </OutLink>
              <OutLink
                className="reference-link"
                href="https://github.com/wuyoscar/GPT-Image2-Skill"
              >
                wuyoscar / GPT-Image2-Skill
                <ArrowUpRight size={16} />
              </OutLink>
              <p>{t.contributionNote}</p>
              <div className="about-actions">
                <OutLink href={`${github}/issues/new?template=case.yml`}>
                  {t.submit}
                  <ArrowUpRight size={16} />
                </OutLink>
                <a href="./cases.json" download>
                  <FileJson size={16} />
                  {t.downloadJson}
                </a>
              </div>
            </div>
          </section>
        ) : (
          grid
        )}
      </section>
      <Editorial astra={groupCases.astra} locale={locale} onOpen={openCase} />
      <footer>
        <span>ASTRA / 3D ATLAS</span>
        <p>
          {t.footerNote}{' '}
          <OutLink href={METRICS_NOTICE_URL}>{METRICS_NOTICE[locale]}</OutLink>
        </p>
        <div className="footer-links">
          <a href={`./${ENGLISH_HOME}`} lang="en">
            English 3D projects
          </a>
          <OutLink href={CONTRIBUTING_URL}>
            {t.contributionGuide}
            <ArrowUpRight size={14} />
          </OutLink>
          <a href="./cases.json" download>
            {t.openIndex}
            <ArrowUpRight size={14} />
          </a>
        </div>
      </footer>
      <Dialog
        open={!!selectedId}
        onOpenChange={(open) => {
          if (!open) closeCase();
        }}
      >
        <DialogContent className="case-dialog">
          {selectedId && (!selected || selected.id !== selectedId) && (
            <div className="detail-loading">
              <DialogTitle className="detail-title">
                {selectedIndex
                  ? workTitle(selectedIndex, locale)
                  : t.openArchive}
              </DialogTitle>
              <DialogDescription aria-live="polite">
                {detailError ? t.detailFailure : t.loadingDetail}
              </DialogDescription>
              <a className="text-link" href={caseHref(selectedId, locale)}>
                {t.staticPage}
                <ArrowUpRight size={16} />
              </a>
            </div>
          )}
          {selected && selected.id === selectedId && (
            <>
              <div className="detail-head">
                <p className="case-meta">
                  {categoryLabel(selected.category, locale)} ·{' '}
                  {evidenceLabel(selected.evidenceLevel, locale)}
                </p>
                <DialogTitle className="detail-title">
                  {workTitle(selected, locale)}
                </DialogTitle>
                <DialogDescription className="detail-description">
                  {selected.summary}
                </DialogDescription>
              </div>
              {locale === 'en' && (
                <p className="source-language-note">{t.sourceLanguage}</p>
              )}
              <div className="detail-media-wrapper">
                {selected.animatedGif ? (
                  <GifPlayer
                    key={selected.id}
                    gif={selected.animatedGif}
                    poster={selected.imageUrl}
                    title={workTitle(selected, locale)}
                    locale={locale}
                  />
                ) : selected.archivedVideos?.length ? (
                  selected.archivedVideos.map((video) => (
                    <VideoPlayer
                      key={video.playbackUrl}
                      video={video}
                      locale={locale}
                      title={video.label ?? selected.title}
                      poster={video.posterUrl ?? selected.imageUrl}
                    />
                  ))
                ) : (
                  <div className="detail-media">
                    <Preview
                      key={selected.id}
                      item={selected}
                      locale={locale}
                      priority
                    />
                  </div>
                )}
              </div>
              <p className="caption">{selected.imageCaption}</p>
              <div className="detail-actions">
                <OutLink href={selected.sourceUrl}>
                  {t.original}
                  <ExternalLink size={16} />
                </OutLink>
                {selected.animatedGif && (
                  <OutLink href={selected.animatedGif.url}>
                    {t.gifOriginal}
                    <ExternalLink size={16} />
                  </OutLink>
                )}
                {selectedDemo && (
                  <OutLink href={selectedDemo}>
                    {selected.demoPair?.primary ?? selected.demoViews?.primary ?? t.openWork}
                    <Play size={16} />
                  </OutLink>
                )}
                {selected.demoPair && (
                  <OutLink href={selected.demoPair.url}>
                    {selected.demoPair.secondary}
                    <Play size={16} />
                  </OutLink>
                )}
                {selected.demoViews?.alternates.map((view) => (
                  <OutLink key={view.url} href={view.url}>
                    {view.label}
                    <Play size={16} />
                  </OutLink>
                ))}
                {selected.repositoryUrl && (
                  <OutLink href={selected.repositoryUrl}>
                    {t.source}
                    <Code2 size={16} />
                  </OutLink>
                )}
                {selectedPrompt && (
                  <OutLink href={selectedPrompt}>
                    {t.originalPrompt}
                    <FileText size={16} />
                  </OutLink>
                )}
                {selected.demoPair && (
                  <a href={`./${locale === 'en' ? 'en/' : ''}topics/model-comparison/`}>
                    {t.compareWorks}
                    <ArrowUpRight size={16} />
                  </a>
                )}
                <button onClick={copyCase}>
                  <Link2 size={16} />
                  {copyStatus === 'copied'
                    ? t.copied
                    : copyStatus === 'failed'
                      ? t.copyFailure
                      : t.copyCase}
                </button>
                <a href={caseHref(selected.id, locale)}>
                  {t.staticPage}
                  <ArrowUpRight size={16} />
                </a>
              </div>
              <OutLink className="detail-save" href={github}>
                <Star size={16} aria-hidden="true" />
                {t.saveGallery}
                <ArrowUpRight size={14} aria-hidden="true" />
              </OutLink>
              <dl className="facts">
                <div>
                  <dt>{t.author}</dt>
                  <dd>{selected.author ?? t.unknown}</dd>
                </div>
                <div>
                  <dt>{t.model}</dt>
                  <dd>{selected.modelLabel}</dd>
                </div>
                <div>
                  <dt>{t.sourceDate}</dt>
                  <dd>{selected.sourceDate ?? t.noDate}</dd>
                </div>
                <div>
                  <dt>{t.checked}</dt>
                  <dd>{selected.observedAt}</dd>
                </div>
                <div>
                  <dt>{t.outputs}</dt>
                  <dd>{selected.outputType.join(' · ')}</dd>
                </div>
              </dl>
              <div className="detail-section">
                <h3>{t.evidence}</h3>
                <p>{selected.evidenceNote}</p>
                <p className="subtle">{selected.sourceAccess}</p>
                {selected.secondaryPublishedAt && (
                  <p className="subtle">
                    {t.secondaryDate}: {selected.secondaryPublishedAt} ·{' '}
                    {t.notSourceDate}
                  </p>
                )}
                {selected.evidenceUrls.length > 0 && (
                  <div className="supporting">
                    {selected.evidenceUrls.map((url, i) => (
                      <OutLink href={url} key={url}>
                        {t.supporting} {i + 1} · {new URL(url).hostname}
                        <ArrowUpRight size={13} />
                      </OutLink>
                    ))}
                  </div>
                )}
              </div>
              <div className="detail-section">
                <h3>{t.outcome}</h3>
                <p>{readerStatus('outcome', selected.outcome, locale)}</p>
              </div>
              <div className="detail-section">
                <h3>{t.prompt}</h3>
                {selected.promptExcerpt ? (
                  <blockquote>
                    {selected.promptExcerpt}
                    <small>{t.excerpt}</small>
                  </blockquote>
                ) : (
                  <p>
                    {selected.promptSummary ??
                      (selected.promptUrl ? t.promptLinked : t.noPrompt)}
                  </p>
                )}
                {selected.promptExcerpt && selected.promptSummary && (
                  <p>{selected.promptSummary}</p>
                )}
                {selected.promptUrl && (
                  <OutLink className="text-link" href={selected.promptUrl}>
                    {selected.promptLinkLabel?.[locale] ?? t.promptSource}
                    <ArrowUpRight size={15} />
                  </OutLink>
                )}
              </div>
              <p className="rights">{selected.licenseNotes}</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
