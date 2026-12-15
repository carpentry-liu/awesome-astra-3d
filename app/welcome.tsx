/* oxlint-disable next/no-img-element -- Original creator media is displayed with attribution. */
'use client';
import { useMemo, useState, type MouseEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Play,
  Layers3,
  Star,
  Box,
  Gamepad2,
  Building2,
  Workflow,
} from 'lucide-react';
import {
  caseHref,
  latestAstraWorks,
  type BrowseGroup,
  type CaseIndex,
  type Locale,
} from '@/src/catalog';
import { messages, workTitle } from '@/src/i18n';
import { collectionHref, navigateToSection } from '@/src/section-navigation';

import { videoTime } from '@/src/video-player';
import { REPOSITORY_URL as github } from '@/src/site.mjs';
const spotlights = [
  {
    id: 'fatasia-within-gallery',
    name: ['走进十八景的三维画馆', 'Explore eighteen 3D worlds'],
    label: 'THREE.JS · WORLD',
    note: [
      '樱谷、清明与星月夜 · 在线游览',
      'Sakura, painted cities & night skies',
    ],
  },
  {
    id: 'derek-opencitymaker',
    name: ['把世界地标拼成三维 2048', 'Build a city, one merge at a time'],
    label: 'THREE.JS · GAME',
    note: [
      '12 座城市 · 可旋转的建筑拼图',
      'Twelve cities · Playable landmark puzzle',
    ],
  },
  {
    id: 'kosti-shenzhen-night-market',
    name: ['走进雨后的深圳夜市', 'Explore Shenzhen after the rain'],
    label: 'BLENDER · THREE.JS',
    note: [
      'Blender 成果 · Three.js 在线场景',
      'Blender render · Three.js scene',
    ],
  },
  {
    id: 'pratikgx-embryo-explorer',
    name: ['拆开看十六阶段三维示意', 'Explore sixteen stages in 3D'],
    label: 'THREE.JS · EDUCATION',
    note: ['可缩放、拆分的教育示意', 'Zoomable, explodable educational model'],
  },
  {
    id: 'bambssquad-jetis-digital-twin',
    name: ['从厂区图纸，走进三维空间', 'From factory plans to a 3D space'],
    label: 'DWG · DIGITAL TWIN',
    note: [
      '可漫游工厂 · 原生 SketchUp 导出流程',
      'Walkable factory · Native SketchUp export workflow',
    ],
  },
  {
    id: 'az9713-refined-animations',
    name: ['把二十秒，讲成一个故事', 'Tell a story in twenty seconds'],
    label: 'THREE.JS / TSL · ANIMATION',
    note: [
      '五个程序场景 · 源码与制作讲解',
      'Five procedural scenes · Code & process',
    ],
  },
];

type WorkProps = {
  locale: Locale;
  onOpen: (event: MouseEvent<HTMLAnchorElement>, item: CaseIndex) => void;
};

const shortcuts = ['astra63', 'claude-code', 'fable', 'gif'] as const;

function LatestWork({
  item,
  locale,
  onOpen,
  lead,
}: WorkProps & {
  item: CaseIndex;
  lead: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const t = messages[locale];
  const title = workTitle(item, locale);
  const video = item.archivedVideos?.[0];
  const original = !video && item.platform === 'Bilibili';
  return (
    <article className="latest-work">
      <a
        className="latest-art"
        href={caseHref(item.id, locale)}
        onClick={(event) => onOpen(event, item)}
        aria-label={`${t.openArchive}: ${title}`}
      >
        {item.imageUrl && !failed ? (
          <img
            src={item.imageUrl}
            referrerPolicy="no-referrer"
            fetchPriority={lead ? 'high' : 'auto'}
            alt={item.imageCaption}
            onError={() => setFailed(true)}
          />
        ) : (
          <span className="spotlight-fallback">
            <Layers3 size={32} />
            {t.imageFailed}
          </span>
        )}
        <div className="latest-caption">
          <span>{item.author ?? t.unknownAuthor}</span>
          <h2>{title}</h2>
        </div>
        <span className="latest-open">
          <ArrowUpRight size={21} />
        </span>
      </a>
      {video ? (
        <a
          className="latest-format"
          href={`${caseHref(item.id, locale)}#videos`}
          aria-label={`${t.video}: ${title}`}
        >
          <Play size={13} fill="currentColor" />{' '}
          {videoTime(video.durationSeconds)}
        </a>
      ) : (
        original && (
          <a
            className="latest-format"
            href={item.sourceUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`${t.original}: ${title}`}
          >
            {item.platform}
            <ArrowUpRight size={13} />
          </a>
        )
      )}
    </article>
  );
}

export function Welcome({
  groups,
  locale,
  search,
  onOpen,
  onExplore,
}: WorkProps & {
  groups: Record<string, CaseIndex[]>;
  search: string;
  onExplore: (resource: string, order?: string, group?: BrowseGroup) => void;
}) {
  const t = messages[locale];
  const latest = useMemo(() => latestAstraWorks(groups.astra63), [groups]);
  const astra = groups.astra;
  const resources = useMemo(
    () => [
      { value: 'all', count: astra.length, label: t.astra, icon: Layers3 },
      {
        value: 'source',
        count: astra.filter((c) => c.repositoryUrl).length,
        label: t.source,
        icon: Code2,
      },
      {
        value: 'demo',
        count: astra.filter((c) => c.demoUrl).length,
        label: t.demo,
        icon: ArrowUpRight,
      },
      {
        value: 'video',
        count: astra.reduce((n, c) => n + (c.archivedVideos?.length ?? 0), 0),
        label: t.video,
        icon: Play,
      },
    ],
    [astra, t],
  );
  return (
    <section className="welcome" aria-labelledby="welcome-title">
      <div className="welcome-intro">
        <div>
          <p className="eyebrow">
            <span className="live-dot" />
            {t.latestWork}
            {latest[0] && (
              <time dateTime={latest[0].addedAt}>
                {latest[0].addedAt.replaceAll('-', '.')}
              </time>
            )}
          </p>
          <h1 id="welcome-title">
            GPT-6.3 <span>Astra</span>
          </h1>
        </div>
        <nav className="discovery-links" aria-label={t.byTool}>
          {shortcuts.map((group) => (
            <a
              key={group}
              href={collectionHref('all', 'newest', search, group)}
              onClick={(event) => {
                if (navigateToSection(event, 'collection'))
                  onExplore('all', 'newest', group);
              }}
            >
              {group === 'astra63' ? 'GPT-6.3' : t[group]}
              <span>{groups[group].length}</span>
              <ArrowUpRight size={15} />
            </a>
          ))}
        </nav>
      </div>
      {!!latest.length && (
        <div className="latest-grid">
          {latest.map((item, index) => (
            <LatestWork
              key={item.id}
              item={item}
              lead={index === 0}
              onOpen={onOpen}
              locale={locale}
            />
          ))}
        </div>
      )}
      <nav className="resource-paths" aria-label={t.allMaterials}>
        {resources.map(({ value, count, label, icon: Icon }) => (
          <a
            key={value}
            href={collectionHref(value, 'curated', search)}
            onClick={(event) => {
              if (navigateToSection(event, 'collection')) onExplore(value);
            }}
          >
            <Icon size={19} />
            <strong>{count}</strong>
            <span>{label}</span>
            <ArrowUpRight size={16} />
          </a>
        ))}
      </nav>
    </section>
  );
}

export function Editorial({
  astra,
  locale,
  onOpen,
}: WorkProps & { astra: CaseIndex[] }) {
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const t = messages[locale];
  const languageIndex = locale === 'en' ? 1 : 0;
  const starts = [
    {
      anchor: 'blender',
      icon: Box,
      title: t.blenderTitle,
      materials: t.blenderNote,
      step: t.blenderStep,
    },
    {
      anchor: 'web',
      icon: Code2,
      title: t.webTitle,
      materials: t.webNote,
      step: t.webStep,
    },
    {
      anchor: 'game',
      icon: Gamepad2,
      title: t.gameTitle,
      materials: t.gameNote,
      step: t.gameStep,
    },
  ];
  const topics = [
    {
      slug: 'blender',
      icon: Box,
      title: t.topicBlender,
      note: t.topicBlenderNote,
    },
    {
      slug: 'browser-games',
      icon: Gamepad2,
      title: t.topicGames,
      note: t.topicGamesNote,
    },
    {
      slug: 'architecture',
      icon: Building2,
      title: t.topicArchitecture,
      note: t.topicArchitectureNote,
    },
    {
      slug: 'exploded',
      icon: Workflow,
      title: t.topicExploded,
      note: t.topicExplodedNote,
    },
  ];
  return (
    <>
      <section
        className="editorial"
        id="featured"
        aria-labelledby="picks-heading"
      >
        <h2 className="featured-heading" id="picks-heading">
          {t.picks} <span className="featured-divider">/</span> SIX STARTING
          POINTS
        </h2>
        <div className="featured-grid">
          {spotlights.map((entry) => {
            const item = astra.find((c) => c.id === entry.id);
            if (!item) return null;
            const href = caseHref(item.id, locale);
            const primaryHref = item.demoUrl ?? href;
            const demoLink = Boolean(item.demoUrl);
            return (
              <article className="featured-work" key={entry.id}>
                <a
                  href={primaryHref}
                  className="featured-art"
                  target={demoLink ? '_blank' : undefined}
                  rel={demoLink ? 'noreferrer' : undefined}
                  onClick={
                    demoLink ? undefined : (event) => onOpen(event, item)
                  }
                  aria-label={`${demoLink ? t.openDemo : t.openArchive}: ${workTitle(item, locale)}`}
                >
                  {item.imageUrl && !failedImages.includes(item.id) ? (
                    <img
                      src={item.imageUrl}
                      alt={item.imageCaption}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((ids) => [...ids, item.id])
                      }
                    />
                  ) : (
                    <div className="spotlight-fallback">
                      <Layers3 size={40} />
                      <span>{demoLink ? t.openDemo : t.openArchive}</span>
                    </div>
                  )}
                  <span className="featured-label">{entry.label}</span>
                  <span className="featured-arrow">
                    <ArrowUpRight size={22} />
                  </span>
                </a>
                <div className="featured-caption">
                  <h2>
                    <a
                      href={primaryHref}
                      target={demoLink ? '_blank' : undefined}
                      rel={demoLink ? 'noreferrer' : undefined}
                      onClick={
                        demoLink ? undefined : (event) => onOpen(event, item)
                      }
                    >
                      {entry.name[languageIndex]}
                    </a>
                  </h2>
                  <p>{entry.note[languageIndex]}</p>
                  <div className="featured-credit">
                    <span>
                      {item.author} · {t.preview}
                    </span>
                    <div className="featured-links">
                      {item.demoUrl && (
                        <a
                          href={item.demoUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${t.openDemo}: ${workTitle(item, locale)}`}
                        >
                          {t.openDemo} <ArrowUpRight size={14} />
                        </a>
                      )}
                      <a
                        href={href}
                        onClick={(event) => onOpen(event, item)}
                        aria-label={`${t.openArchive}: ${workTitle(item, locale)}`}
                      >
                        {t.openArchive} <ArrowRight size={14} />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <section className="starter-paths" aria-labelledby="starter-title">
        <div className="path-heading">
          <h2 id="starter-title">{t.startTitle}</h2>
          <p>{t.startNote}</p>
        </div>
        <div className="starter-grid">
          {starts.map(
            ({ anchor, icon: Icon, title, materials, step }, index) => (
              <a
                className="starter-card"
                key={anchor}
                href={`${github}/blob/main/START_HERE${locale === 'en' ? '.en' : ''}.md#${anchor}`}
                target="_blank"
                rel="noreferrer"
              >
                <span className="path-number">
                  0{index + 1}
                  <Icon size={22} />
                </span>
                <h3>{title}</h3>
                <p className="path-materials">{materials}</p>
                <p className="path-step">{step}</p>
                <span className="path-action">
                  {t.firstStep}
                  <ArrowUpRight size={16} />
                </span>
              </a>
            ),
          )}
        </div>
        <p className="materials-disclaimer">{t.materialNote}</p>
      </section>
      <section className="topic-paths" aria-labelledby="topics-title">
        <div className="path-heading">
          <h2 id="topics-title">{t.topics}</h2>
          <p>{t.topicsNote}</p>
        </div>
        <div className="topic-grid">
          {topics.map(({ slug, icon: Icon, title, note }) => (
            <a
              key={slug}
              href={`./${locale === 'en' ? 'en/' : ''}topics/${slug}/`}
            >
              <Icon size={22} />
              <span>
                <strong>{title}</strong>
                <small>{note}</small>
              </span>
              <ArrowUpRight size={18} />
            </a>
          ))}
        </div>
      </section>
      <aside className="star-invitation">
        <div>
          <strong>{t.starTitle}</strong>
          <p>{t.starNote}</p>
        </div>
        <a href={github} target="_blank" rel="noreferrer">
          <Star size={18} />
          {t.star}
          <ArrowUpRight size={16} />
        </a>
      </aside>
    </>
  );
}
