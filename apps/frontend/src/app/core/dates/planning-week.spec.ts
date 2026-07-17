/// <reference types="jasmine" />

import { buildPlanningWeek, currentWeekStart, weekStartForDate } from './planning-week';

describe('planning week utilities', () => {
  it('returns Monday for dates throughout the week', () => {
    expect(weekStartForDate('2026-07-13')).toBe('2026-07-13');
    expect(weekStartForDate('2026-07-17')).toBe('2026-07-13');
    expect(weekStartForDate('2026-07-19')).toBe('2026-07-13');
  });

  it('uses the current local week', () => {
    expect(currentWeekStart(new Date(2026, 6, 17, 12))).toBe('2026-07-13');
  });

  it('builds the Monday-to-Saturday planning window across month boundaries', () => {
    expect(buildPlanningWeek('2026-08-31')).toEqual([
      { name: 'Monday', date: '2026-08-31' },
      { name: 'Tuesday', date: '2026-09-01' },
      { name: 'Wednesday', date: '2026-09-02' },
      { name: 'Thursday', date: '2026-09-03' },
      { name: 'Friday', date: '2026-09-04' },
      { name: 'Saturday', date: '2026-09-05' }
    ]);
  });

  it('rejects invalid dates', () => {
    expect(weekStartForDate('')).toBe('');
    expect(weekStartForDate('2026-02-30')).toBe('');
    expect(buildPlanningWeek('invalid')).toEqual([]);
  });
});
