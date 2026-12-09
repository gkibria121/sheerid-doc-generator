const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTH_INDEX_BY_NAME = MONTH_NAMES.reduce((acc, name, idx) => {
  acc[name.toLowerCase()] = idx + 1;
  acc[name.slice(0, 3).toLowerCase()] = idx + 1;
  return acc;
}, {});

export const DATE_FORMAT_OPTIONS = [
  { id: 'us', label: 'MM/DD/YYYY', example: '12/09/2026' },
  { id: 'long', label: 'Month D, YYYY', example: 'December 9, 2026' },
  { id: 'iso', label: 'YYYY-MM-DD', example: '2026-12-09' },
];

const pad2 = (n) => String(n).padStart(2, '0');
const pad4 = (n) => String(n).padStart(4, '0');

const getTemporal = () => (typeof globalThis !== 'undefined' ? globalThis.Temporal : undefined);

/**
 * Return today's location-agnostic calendar date as YYYY-MM-DD.
 */
export const getTodayIso = () => {
  const T = getTemporal();
  if (T?.Now?.plainDateISO) {
    return T.Now.plainDateISO().toString();
  }
  const now = new Date();
  return `${pad4(now.getFullYear())}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
};

/**
 * Parse YYYY-MM-DD, MM/DD/YYYY, or "Month D, YYYY" into a Temporal.PlainDate (or plain { year, month, day }).
 * Never passes an ISO string into `new Date(...)`, avoiding UTC-to-local timezone drift.
 */
export const parsePlainDate = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let year;
  let month;
  let day;

  // YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed);
  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  }

  // MM/DD/YYYY
  if (year === undefined) {
    const usMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
    if (usMatch) {
      month = Number(usMatch[1]);
      day = Number(usMatch[2]);
      year = Number(usMatch[3]);
    }
  }

  // Month D, YYYY (e.g., "December 9, 2026" or "Dec 9, 2026")
  if (year === undefined) {
    const longMatch = /^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})$/.exec(trimmed);
    if (longMatch) {
      const parsedMonth = MONTH_INDEX_BY_NAME[longMatch[1].toLowerCase()];
      if (parsedMonth) {
        month = parsedMonth;
        day = Number(longMatch[2]);
        year = Number(longMatch[3]);
      }
    }
  }

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return null;
  }

  const T = getTemporal();
  if (T?.PlainDate) {
    try {
      return T.PlainDate.from({ year, month, day, calendar: 'iso8601' }, { overflow: 'reject' });
    } catch {
      return null;
    }
  }

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
};

/**
 * Convert a stored date string into YYYY-MM-DD for <input type="date">.
 */
export const toIsoDateString = (raw) => {
  const pd = parsePlainDate(raw);
  if (!pd) return '';
  return `${pad4(pd.year)}-${pad2(pd.month)}-${pad2(pd.day)}`;
};

/**
 * Format a calendar date string without timezone conversion.
 */
export const formatCalendarDate = (raw, formatStyle = 'us') => {
  if (!raw) return '';
  const pd = parsePlainDate(raw);
  if (!pd) return String(raw);

  if (formatStyle === 'iso') {
    return `${pad4(pd.year)}-${pad2(pd.month)}-${pad2(pd.day)}`;
  }
  if (formatStyle === 'long') {
    return `${MONTH_NAMES[pd.month - 1]} ${pd.day}, ${pd.year}`;
  }
  return `${pad2(pd.month)}/${pad2(pd.day)}/${pad4(pd.year)}`;
};

/**
 * Add (or subtract) calendar days using Temporal.PlainDate without UTC drift.
 */
export const addCalendarDays = (raw, days) => {
  const pd = parsePlainDate(raw) || parsePlainDate(getTodayIso());
  if (!pd) return getTodayIso();
  const T = getTemporal();
  if (T?.PlainDate && typeof pd.add === 'function') {
    return pd.add({ days }, { overflow: 'constrain' }).toString();
  }
  const d = new Date(Date.UTC(pd.year, pd.month - 1, pd.day + days));
  return `${pad4(d.getUTCFullYear())}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
};

/**
 * Add (or subtract) calendar years using Temporal.PlainDate with overflow: 'constrain'.
 */
export const addCalendarYears = (raw, years) => {
  const pd = parsePlainDate(raw) || parsePlainDate(getTodayIso());
  if (!pd) return getTodayIso();
  const T = getTemporal();
  if (T?.PlainDate && typeof pd.add === 'function') {
    return pd.add({ years }, { overflow: 'constrain' }).toString();
  }
  const d = new Date(Date.UTC(pd.year + years, pd.month - 1, pd.day));
  return `${pad4(d.getUTCFullYear())}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
};

/**
 * Parse a partial year-month ("YYYY-MM" or "Month YYYY") into Temporal.PlainYearMonth.
 */
export const parsePlainYearMonth = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let year;
  let month;

  const isoMatch = /^(\d{4})-(\d{1,2})$/.exec(trimmed);
  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
  }

  if (year === undefined) {
    const textMatch = /^([A-Za-z]+)\.?\s+(\d{4})$/.exec(trimmed);
    if (textMatch) {
      const parsedMonth = MONTH_INDEX_BY_NAME[textMatch[1].toLowerCase()];
      if (parsedMonth) {
        month = parsedMonth;
        year = Number(textMatch[2]);
      }
    }
  }

  if (!Number.isInteger(year) || !Number.isInteger(month)) return null;

  const T = getTemporal();
  if (T?.PlainYearMonth) {
    try {
      return T.PlainYearMonth.from({ year, month, calendar: 'iso8601' }, { overflow: 'reject' });
    } catch {
      return null;
    }
  }
  if (month < 1 || month > 12) return null;
  return { year, month };
};

/**
 * Convert a stored year-month string into YYYY-MM for <input type="month">.
 */
export const toIsoYearMonthString = (raw) => {
  const pym = parsePlainYearMonth(raw);
  if (!pym) return '';
  return `${pad4(pym.year)}-${pad2(pym.month)}`;
};

/**
 * Format a partial year-month ("2026-08") as "August 2026".
 */
export const formatYearMonth = (raw) => {
  if (!raw) return '';
  const pym = parsePlainYearMonth(raw);
  if (!pym) return String(raw);
  return `${MONTH_NAMES[pym.month - 1]} ${pym.year}`;
};

const ACADEMIC_YEAR_SEPARATOR = '\u2013'; // en dash: 2026–2027

/**
 * Derive a human-readable current academic year range (e.g. "2026–2027") from a
 * term label such as "Fall 2026" or "Spring 2027". Falls back to the calendar
 * anchor month when the term has no parseable year.
 */
export const deriveAcademicYearRange = (term, anchorIso = getTodayIso()) => {
  const anchor = parsePlainDate(anchorIso) || parsePlainDate(getTodayIso());
  const anchorYear = anchor ? anchor.year : new Date().getFullYear();
  const termText = typeof term === 'string' ? term.trim() : '';
  const yearMatch = /(\d{4})/.exec(termText);

  let startYear;
  if (yearMatch) {
    const termYear = Number(yearMatch[1]);
    const isFallTerm = /fall|autumn/i.test(termText);
    startYear = isFallTerm ? termYear : termYear - 1;
  } else {
    // Academic years conventionally roll over in August.
    startYear = (anchor?.month ?? 8) >= 8 ? anchorYear : anchorYear - 1;
  }

  return `${pad4(startYear)}${ACADEMIC_YEAR_SEPARATOR}${pad4(startYear + 1)}`;
};

/**
 * Compute a coherent current academic semester date preset from a calendar anchor date.
 */
export const buildSemesterDatePreset = (anchorIso = getTodayIso()) => {
  const anchor = parsePlainDate(anchorIso) || parsePlainDate(getTodayIso());
  const y = anchor.year;
  const m = anchor.month;

  let term;
  let nextTerm;
  let startMonth;
  let gradYear;

  if (m >= 8) {
    term = `Fall ${y}`;
    nextTerm = `Spring ${y + 1}`;
    startMonth = `${pad4(y)}-08`;
    gradYear = y + 4;
  } else if (m <= 5) {
    term = `Spring ${y}`;
    nextTerm = `Fall ${y}`;
    startMonth = `${pad4(y)}-01`;
    gradYear = y + 3;
  } else {
    term = `Summer ${y}`;
    nextTerm = `Fall ${y}`;
    startMonth = `${pad4(y)}-06`;
    gradYear = y + 4;
  }

  const anchorStr = `${pad4(anchor.year)}-${pad2(anchor.month)}-${pad2(anchor.day)}`;
  return {
    term,
    nextTerm,
    currentAcademicYear: deriveAcademicYearRange(term, anchorStr),
    issueDate: anchorStr,
    statementDate: addCalendarDays(anchorStr, -7),
    dueDate: addCalendarDays(anchorStr, 14),
    admissionDate: addCalendarDays(anchorStr, -45),
    commencementMonth: startMonth,
    anticipatedGraduation: `${pad4(gradYear)}-05`,
    cardIssueDate: addCalendarDays(anchorStr, -30),
    cardValidDate: addCalendarYears(anchorStr, 4),
    academicYear: `Class of ${gradYear}`,
  };
};

/**
 * Compute a coherent faculty date preset anchored to a calendar date.
 */
export const buildFacultyDatePreset = (anchorIso = getTodayIso()) => {
  const anchor = parsePlainDate(anchorIso) || parsePlainDate(getTodayIso());
  const anchorStr = `${pad4(anchor.year)}-${pad2(anchor.month)}-${pad2(anchor.day)}`;
  return {
    letterDate: anchorStr,
    payPeriodStart: addCalendarDays(anchorStr, -14),
    payPeriodEnd: anchorStr,
    hireDate: addCalendarYears(anchorStr, -2),
    certificationDate: addCalendarYears(anchorStr, -3),
    idIssueDate: addCalendarYears(anchorStr, -1),
    idValidDate: addCalendarYears(anchorStr, 3),
  };
};
