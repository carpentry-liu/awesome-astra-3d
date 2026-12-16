// Public addresses and pagination shared by the app, generators and media checks.
export const SITE_URL = 'https://carpentry-liu.github.io/awesome-astra-3d/';
export const ENGLISH_HOME = 'en/';
export const REPOSITORY_URL =
  'https://github.com/carpentry-liu/awesome-astra-3d';
export const METRICS_NOTICE_URL = `${REPOSITORY_URL}/blob/main/docs/maintenance.md#analytics`;
export const METRICS_NOTICE = {
  zh: '访问与 Star 点击统计说明',
  en: 'Page views and Star clicks',
};
export const GUIDE_URLS = {
  zh: `${REPOSITORY_URL}/blob/main/docs/guide.md`,
  en: `${REPOSITORY_URL}/blob/main/docs/en/guide.md`,
};
export const CONTRIBUTING_URL = `${REPOSITORY_URL}/blob/main/.github/CONTRIBUTING.md`;
export const PAGE_SIZE = 36;
export const CASE_GROUPS = /** @type {const} */ ([
  'astra',
  'fable',
  'gif',
  'reference',
]);
export const FABLE_RELEASE_URL =
  'https://www.anthropic.com/claude-fable-and-mythos-5-2';

export function assertCaseId(id) {
  if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(id))
    throw new Error(`Unsafe case ID: ${id}`);
}
