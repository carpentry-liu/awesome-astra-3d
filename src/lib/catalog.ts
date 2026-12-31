import { CASE_GROUPS, RECENT_MODELS, REPOSITORY_URL } from './site.mjs';

export type EvidenceLevel = 'official' | 'author' | 'secondary' | 'reference';
export type ArchivedVideo = {
  label?: string;
  posterUrl?: string;
  playbackUrl: string;
  downloadUrl: string;
  durationSeconds: number;
  bytes: number;
  sha256: string;
  sourceUrl: string;
};
export type AnimatedGif = {
  url: string;
  frames: number;
  durationMs: number;
  width: number;
  height: number;
  bytes: number;
  sha256: string;
  checkedAt: string;
};
export type Case = {
  claudeCode?: 'creation' | 'comparison';
  promptLinkLabel?: Record<Locale, string>;
  id: string;
  title: string;
  titleEn: string | null;
  group: (typeof CASE_GROUPS)[number];
  category: string;
  platform: string;
  platforms: string[];
  author: string | null;
  sourceUrl: string;
  sourceDate: string | null;
  secondaryPublishedAt: string | null;
  observedAt: string;
  addedAt: string;
  modelLabel: string;
  evidenceLevel: EvidenceLevel;
  evidenceStatus: string;
  evidenceNote: string;
  sourceAccess: string;
  summary: string;
  outputType: string[];
  promptAvailability: string;
  promptExcerpt: string | null;
  promptSummary: string | null;
  promptUrl: string | null;
  imageUrl: string | null;
  imageKind: string;
  imageCaption: string;
  demoUrl: string | null;
  demoUrlEn?: string;
  demoViews?: {
    primary: string;
    referenceUrl: string;
    alternates: { label: string; url: string; imageUrl: string }[];
  };
  demoPair?: {
    primary: string;
    secondary: string;
    url: string;
    imageUrl?: string;
    imageCaption?: string;
  };
  videoUrl: string | null;
  repositoryUrl: string | null;
  evidenceUrls: string[];
  licenseNotes: string;
  outcome: string;
  archivedVideos?: ArchivedVideo[];
  animatedGif?: AnimatedGif;
};
// Only fields needed by cards/search. Source evidence and full video manifests
// are loaded from the per-case JSON after a visitor opens a detail.
export type CaseIndex = Pick<
  Case,
  | 'id'
  | 'claudeCode'
  | 'title'
  | 'titleEn'
  | 'group'
  | 'category'
  | 'platform'
  | 'platforms'
  | 'author'
  | 'sourceUrl'
  | 'addedAt'
  | 'observedAt'
  | 'modelLabel'
  | 'evidenceLevel'
  | 'summary'
  | 'outputType'
  | 'imageUrl'
  | 'imageKind'
  | 'imageCaption'
  | 'demoUrl'
  | 'demoUrlEn'
  | 'demoPair'
  | 'repositoryUrl'
  | 'outcome'
> & {
  issueNumber?: number;
  fullPromptUrl?: string;
  archivedVideos?: Pick<ArchivedVideo, 'durationSeconds'>[];
  animatedGif?: Pick<AnimatedGif, 'url'>;
};
export type Locale = 'zh' | 'en';
export function readLocale(search: string): Locale {
  return new URLSearchParams(search).get('lang') === 'en' ? 'en' : 'zh';
}
export function writeLocale(search: string, locale: Locale): string {
  const params = new URLSearchParams(search);
  if (locale === 'en') params.set('lang', 'en');
  else params.delete('lang');
  return params.size ? '?' + params.toString() : '';
}
export function caseHref(id: string, locale: Locale = 'zh'): string {
  return `./${locale === 'en' ? 'en/' : ''}cases/${encodeURIComponent(id)}/`;
}
export function demoHref(
  item: Pick<Case, 'demoUrl' | 'demoUrlEn'>,
  locale: Locale,
): string | null {
  return locale === 'en' && item.demoUrlEn ? item.demoUrlEn : item.demoUrl;
}
export function collectionHref(
  resource = 'all',
  order = 'curated',
  search = '',
  group: BrowseGroup | 'about' = 'astra',
): string {
  return `./${writeCatalogSearch(search, { group, resource, order })}#collection`;
}
// Full records describe many kinds of evidence. Only expose confirmed original
// tasks in the prompt filter, keeping summaries and process links in the detail.
export function fullPromptUrl(item: Case | CaseIndex) {
  if (!('promptAvailability' in item)) return item.fullPromptUrl;
  const status = item.promptAvailability;
  return status === 'full' || status === 'full-linked' || status?.startsWith('full-prompt-')
    ? item.promptUrl ?? undefined
    : undefined;
}

export function hasHandsOnMaterials(item: Case | CaseIndex) {
  return Boolean(item.demoUrl && item.repositoryUrl && fullPromptUrl(item));
}

export const RESOURCES = ['all', 'source', 'demo', 'video', 'prompt', 'hands-on'] as const;
export const SORT_ORDERS = ['curated', 'newest'] as const;
export type Filters = {
  query?: string;
  group?: string;
  category?: string;
  platform?: string;
  resource?: string;
  order?: string;
};
// Browser filters overlap. Primary groups remain mutually exclusive.
export const ASTRA_VERSIONS = {
  astra63: { label: 'GPT-6.3 Astra', pattern: /\bGPT-6\.3\s+Astra\b/i },
  astra62: { label: 'GPT-6.2 Astra', pattern: /\bGPT-6\.2\s+Astra\b/i },
  astra6: {
    label: 'GPT-6 Astra',
    pattern:
      /\b(?:(?:Chat)?GPT-6(?:\s*\/\s*|[- ])Astra|(?:GPT|OpenAI) Astra[- ]6(?!\.\d))\b/i,
  },
};
type AstraVersion = keyof typeof ASTRA_VERSIONS;
export function isAstraVersion(group: string): group is AstraVersion {
  return Object.hasOwn(ASTRA_VERSIONS, group);
}

export const MODEL_GROUPS = [
  'astra',
  ...RECENT_MODELS.map(({ key }) => key),
  ...(Object.keys(ASTRA_VERSIONS) as AstraVersion[]),
  'fable',
  'gif',
] as const;
export const BROWSE_GROUPS = [
  ...MODEL_GROUPS,
  'claude-code',
  'reference',
] as const;
export type BrowseGroup = (typeof BROWSE_GROUPS)[number];

export function matchesGroup(item: CaseIndex, group: string) {
  if (group === 'claude-code') {
    return item.claudeCode === 'creation' || item.claudeCode === 'comparison';
  }
  if (item.group === 'gif' || item.group === 'reference') return item.group === group;
  if (isAstraVersion(group)) return ASTRA_VERSIONS[group].pattern.test(item.modelLabel);
  const model = RECENT_MODELS.find(({ key }) => key === group);
  if (model) return model.pattern.test(item.modelLabel);
  return item.group === group;
}

// An accepted submission or follow-up can be the source itself or a supporting
// link. Only keep its number on cards, not the entire list of source URLs.
const issuePrefix = REPOSITORY_URL + '/issues/';

export function communityIssue(item: CaseIndex & { evidenceUrls?: string[] }) {
  if (!item.evidenceUrls) return item.issueNumber ?? 0;
  let latest = 0;
  for (const url of [item.sourceUrl, ...item.evidenceUrls]) {
    if (!url.startsWith(issuePrefix)) continue;
    const match = /^([1-9]\d*)\/?(?:[?#].*)?$/.exec(
      url.slice(issuePrefix.length),
    );
    if (match && Number.isSafeInteger(Number(match[1])))
      latest = Math.max(latest, Number(match[1]));
  }
  return latest;
}

// Stable ties retain the editor's order. Only the explicit date view lets a
// newer discovery precede a contribution from a previous day.
export function communityFirst(a: CaseIndex, b: CaseIndex) {
  return communityIssue(b) - communityIssue(a);
}

export function newestFirst(a: CaseIndex, b: CaseIndex) {
  return b.addedAt.localeCompare(a.addedAt) || communityFirst(a, b);
}

// Precompute counts and the original position of each card once per scope.
// Searching, changing languages and opening a detail don't alter these values.
export function catalogFacets(items: CaseIndex[]) {
  const categories = new Map<string, number>([['全部', items.length]]);
  const platforms = new Set(['全部']);
  const positions = new Map<string, number>();
  items.forEach((item, index) => {
    categories.set(item.category, (categories.get(item.category) ?? 0) + 1);
    platforms.add(item.platform);
    positions.set(item.id, index + 1);
  });
  return { categories: [...categories], platforms: [...platforms], positions };
}

export function filterCases<T extends CaseIndex>(
  cases: T[],
  {
    query = '',
    group = 'astra',
    category = '全部',
    platform = '全部',
    resource = 'all',
    order = 'curated',
  }: Filters = {},
): T[] {
  if (!RESOURCES.some((value) => value === resource)) return [];
  const toolQuery = /\bclaude\s+code\b/i;
  const needsClaudeCode = toolQuery.test(query);
  const words = query
    .replace(toolQuery, ' ')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  const result = cases.filter((c) => {
    if (
      !matchesGroup(c, group) ||
      (needsClaudeCode && !matchesGroup(c, 'claude-code'))
    )
      return false;
    if (category !== '全部' && c.category !== category) return false;
    if (platform !== '全部' && c.platform !== platform) return false;
    if (resource === 'hands-on' && !hasHandsOnMaterials(c)) return false;
    if (resource === 'prompt' && !fullPromptUrl(c)) return false;
    if (resource === 'source' && !c.repositoryUrl) return false;
    if (resource === 'demo' && !c.demoUrl) return false;
    if (resource === 'video' && !c.archivedVideos?.length) return false;
    if (!words.length) return true;
    const content = [
      c.title,
      c.titleEn,
      c.author,
      c.category,
      c.modelLabel,
      c.platform,
      ...c.platforms,
      ...c.outputType,
      c.summary,
    ]
      .join(' ')
      .toLowerCase();
    return words.every((w) => content.includes(w));
  });
  return result.sort(order === 'newest' ? newestFirst : communityFirst);
}

export function latestModelWorks(cases: CaseIndex[], limit = 3) {
  const works = cases
    .filter(
      (item) =>
        item.imageUrl &&
        item.outcome !== 'failure' &&
        ((item.group === 'astra' && matchesGroup(item, 'astra63')) ||
          RECENT_MODELS.some(({ key }) => key === item.group)),
    )
    .sort(newestFirst);
  // Keep the lead and its date current. Reserve one supporting slot when
  // the most recently added community work would otherwise fall behind.
  const firstIssue = works.findIndex((item) => communityIssue(item) > 0);
  if (firstIssue > 1) {
    const [submission] = works.splice(firstIssue, 1);
    works.splice(1, 0, submission);
  }
  // Prefer a mix of models within the latest batch, without promoting older work.
  const seen = new Set(works.slice(0, 1).map((item) => item.group));
  for (let i = 1; i < limit && i < works.length; i++) {
    if (!communityIssue(works[i]) && seen.has(works[i].group)) {
      const next = works.findIndex((item, j) =>
        j > i && item.addedAt === works[i].addedAt && !seen.has(item.group),
      );
      if (next !== -1) works.splice(i, 0, ...works.splice(next, 1));
    }
    seen.add(works[i].group);
  }
  return works.slice(0, limit);
}
const searchFields = {
  query: 'q',
  group: 'group',
  category: 'category',
  platform: 'platform',
  resource: 'resource',
  order: 'order',
} as const;
export const DEFAULT_FILTERS: Required<Filters> = {
  query: '',
  group: 'astra',
  category: '全部',
  platform: '全部',
  resource: 'all',
  order: 'curated',
};
export function readCatalogSearch(search: string): Required<Filters> {
  const params = new URLSearchParams(search),
    result = { ...DEFAULT_FILTERS };
  for (const [field, param] of Object.entries(searchFields)) {
    const value = params.get(param);
    if (value !== null) result[field as keyof Filters] = value.slice(0, 256);
  }
  if (
    result.group !== 'about' &&
    !BROWSE_GROUPS.some((group) => group === result.group)
  )
    result.group = 'astra';
  if (!RESOURCES.some((value) => value === result.resource))
    result.resource = 'all';
  if (!SORT_ORDERS.some((value) => value === result.order))
    result.order = 'curated';
  return result;
}
export function writeCatalogSearch(search: string, filters: Filters): string {
  const params = new URLSearchParams(search);
  for (const [field, param] of Object.entries(searchFields)) {
    const value =
      filters[field as keyof Filters] ??
      DEFAULT_FILTERS[field as keyof Filters];
    if (value === DEFAULT_FILTERS[field as keyof Filters]) params.delete(param);
    else params.set(param, value);
  }
  return params.size ? '?' + params.toString() : '';
}
export function validateSearch(input: unknown): Filters {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    throw new Error('Expected a search object');
  const obj = input as Record<string, unknown>;
  for (const [key, value] of Object.entries(obj)) {
    if (!Object.hasOwn(searchFields, key) || typeof value !== 'string')
      throw new Error('Unknown field or non-string value');
  }
  if (obj.group && !BROWSE_GROUPS.some((group) => group === obj.group))
    throw new Error('Unknown group');
  if (obj.resource && !RESOURCES.some((value) => value === obj.resource))
    throw new Error('Unknown resource');
  if (obj.order && !SORT_ORDERS.some((value) => value === obj.order))
    throw new Error('Unknown order');
  return obj as Filters;
}
