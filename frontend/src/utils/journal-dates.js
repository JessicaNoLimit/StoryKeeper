function pad(value) {
  return String(value).padStart(2, '0');
}

export function isDiaryDateString(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function getTodayDateValue() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

export function formatDiaryDateLabel(dateString, locale = 'es-ES') {
  if (!isDiaryDateString(dateString)) {
    return dateString;
  }

  const date = new Date(`${dateString}T12:00:00Z`);
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatDiaryDateShort(dateString, locale = 'es-ES') {
  if (!isDiaryDateString(dateString)) {
    return dateString;
  }

  const date = new Date(`${dateString}T12:00:00Z`);
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(date);
}

export function formatDiaryTime(timestamp, locale = 'es-ES') {
  if (!timestamp) {
    return '';
  }

  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDiaryMonthLabel(year, month, locale = 'es-ES') {
  const date = new Date(Date.UTC(year, month - 1, 1));
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function buildMonthGrid(year, month, activityDays = []) {
  const activityMap = new Map(
    activityDays.map((day) => [day.date, day.entries_count]),
  );
  const firstDay = new Date(Date.UTC(year, month - 1, 1));
  const firstWeekday = firstDay.getUTCDay();
  const startOffset = (firstWeekday + 6) % 7;
  const gridStart = new Date(Date.UTC(year, month - 1, 1 - startOffset));

  return Array.from({ length: 42 }, (_, index) => {
    const current = new Date(gridStart);
    current.setUTCDate(gridStart.getUTCDate() + index);

    const cellYear = current.getUTCFullYear();
    const cellMonth = current.getUTCMonth() + 1;
    const cellDay = current.getUTCDate();
    const dateValue = `${cellYear}-${pad(cellMonth)}-${pad(cellDay)}`;

    return {
      date: dateValue,
      day: cellDay,
      isCurrentMonth: cellMonth === month,
      hasEntries: activityMap.has(dateValue),
      entriesCount: activityMap.get(dateValue) ?? 0,
    };
  });
}
