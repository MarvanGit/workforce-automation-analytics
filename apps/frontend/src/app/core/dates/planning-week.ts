export interface PlanningDay {
  name: string;
  date: string;
}

const PLANNING_DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
];

export function currentWeekStart(today = new Date()): string {
  return weekStartForDate(dateText(today));
}

export function weekStartForDate(value: string): string {
  const date = parseDate(value);

  if (date === null) {
    return '';
  }

  const dayOfWeek = date.getDay();
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  date.setDate(date.getDate() - daysSinceMonday);
  return dateText(date);
}

export function buildPlanningWeek(weekStart: string): PlanningDay[] {
  const monday = parseDate(weekStart);

  if (monday === null) {
    return [];
  }

  return PLANNING_DAY_NAMES.map((name, index) => {
    const date = new Date(monday);
    date.setDate(date.getDate() + index);
    return { name, date: dateText(date) };
  });
}

function parseDate(value: string): Date | null {
  const parts = value.split('-').map(Number);

  if (parts.length !== 3 || parts.some((part) => !Number.isInteger(part))) {
    return null;
  }

  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function dateText(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
