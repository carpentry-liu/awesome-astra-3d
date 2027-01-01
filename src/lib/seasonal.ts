// The catalog is dated in Shanghai even for visitors in other time zones.
export const newYear = {
  slug: 'new-year-2027',
  start: Date.parse('2027-01-01T00:00:00+08:00'),
  end: Date.parse('2027-01-04T00:00:00+08:00'),
};

export function isNewYear(now: number) {
  return now >= newYear.start && now < newYear.end;
}
