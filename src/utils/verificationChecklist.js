import { getTodayIso, parsePlainDate } from './dateUtils.js';

export const ISSUE_DATE_WINDOW_DAYS = 90;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const hasText = (value) => typeof value === 'string' && value.trim().length > 0;

const toEpochDays = (plainDate) =>
  Math.floor(Date.UTC(plainDate.year, plainDate.month - 1, plainDate.day) / MS_PER_DAY);

/**
 * Difference in whole calendar days between two date strings (to - from).
 * Returns null when either value cannot be parsed.
 */
export const differenceInCalendarDays = (fromRaw, toRaw) => {
  const from = parsePlainDate(fromRaw);
  const to = parsePlainDate(toRaw);
  if (!from || !to) return null;
  return toEpochDays(to) - toEpochDays(from);
};

const parseYear = (value) => {
  const match = /(\d{4})/.exec(typeof value === 'string' ? value : '');
  return match ? Number(match[1]) : null;
};

const formatDays = (days) => `${days} day${Math.abs(days) === 1 ? '' : 's'}`;

/**
 * Evaluate whether the current fixture data satisfies the SheerID-style
 * student verification checklist:
 *   1. Full name as it appears on institution records.
 *   2. Full or abbreviated institution name, or a logo.
 *   3. Proof of current enrolment via ANY of:
 *        - a current academic year / current term date,
 *        - an issue date within the last 90 days,
 *        - an expiry date that has not passed.
 *
 * This only checks fixture completeness for upload-flow testing; it never
 * asserts that the output is a genuine institutional record.
 */
export const evaluateStudentVerification = (formData = {}, options = {}) => {
  const today = options.today || getTodayIso();
  const todayYear = Number(today.slice(0, 4));

  const studentName = (formData.studentName || '').trim();
  const institutionName = (formData.universityName || '').trim();
  const institutionAbbr = (formData.universityAbbr || '').trim();
  const institutionLogo = (formData.universityLogo || '').trim();

  const academicYear = (formData.currentAcademicYear || '').trim();
  const term = (formData.term || '').trim();
  const termYear = parseYear(term);
  const academicYearStart = parseYear(academicYear);
  const academicYearEnd = academicYearStart !== null ? academicYearStart + 1 : null;

  const academicYearIsCurrent =
    academicYearStart !== null &&
    todayYear >= academicYearStart &&
    todayYear <= (academicYearEnd ?? academicYearStart);
  const termIsCurrent =
    hasText(term) && (termYear === null || termYear === todayYear || termYear === todayYear + 1);

  const issueAgeDays = differenceInCalendarDays(formData.issueDate, today);
  const issueDateWithinWindow =
    issueAgeDays !== null && issueAgeDays >= 0 && issueAgeDays <= ISSUE_DATE_WINDOW_DAYS;

  const expiryDaysLeft = differenceInCalendarDays(today, formData.cardValidDate);
  const expiryIsValid = expiryDaysLeft !== null && expiryDaysLeft >= 0;

  const enrollmentOptions = [
    {
      id: 'academic',
      label: 'Current academic year or term date',
      pass: academicYearIsCurrent || termIsCurrent,
      detail: [academicYear || null, term || null].filter(Boolean).join(' · ') || 'Not set',
      hint: academicYearIsCurrent
        ? `Academic year ${academicYear} includes ${todayYear}`
        : termIsCurrent
          ? `Term ${term} is current or upcoming`
          : 'Set the current academic year or term',
    },
    {
      id: 'issue',
      label: `Issue date within the last ${ISSUE_DATE_WINDOW_DAYS} days`,
      pass: issueDateWithinWindow,
      detail: formData.issueDate || 'Not set',
      hint:
        issueAgeDays === null
          ? 'Set a valid issue date'
          : issueAgeDays < 0
            ? `Issue date is ${formatDays(Math.abs(issueAgeDays))} in the future`
            : `Issued ${formatDays(issueAgeDays)} ago`,
    },
    {
      id: 'expiry',
      label: 'Expiry date has not passed',
      pass: expiryIsValid,
      detail: formData.cardValidDate || 'Not set',
      hint:
        expiryDaysLeft === null
          ? 'Set a valid expiry date'
          : expiryDaysLeft >= 0
            ? `Valid for another ${formatDays(expiryDaysLeft)}`
            : `Expired ${formatDays(Math.abs(expiryDaysLeft))} ago`,
    },
  ];

  const enrollmentPass = enrollmentOptions.some((option) => option.pass);

  const checks = {
    name: {
      id: 'name',
      title: 'Full legal name',
      requirement: 'Full name exactly as it appears on institution records.',
      pass: hasText(studentName),
      value: studentName || 'Not set',
    },
    institution: {
      id: 'institution',
      title: 'Institution name or logo',
      requirement: 'Full or abbreviated academic institution name, or an institution logo.',
      pass: hasText(institutionName) || hasText(institutionAbbr) || hasText(institutionLogo),
      value:
        [institutionName || null, institutionAbbr ? `(${institutionAbbr})` : null]
          .filter(Boolean)
          .join(' ') || (institutionLogo ? 'Logo supplied' : 'Not set'),
    },
    enrollment: {
      id: 'enrollment',
      title: 'Proof of current enrolment',
      requirement: 'At least one current-enrolment signal must be present on the document.',
      pass: enrollmentPass,
      value: enrollmentOptions.find((option) => option.pass)?.label || 'No enrolment signal',
      options: enrollmentOptions,
    },
  };

  const requiredChecks = [checks.name, checks.institution, checks.enrollment];
  const passedCount = requiredChecks.filter((check) => check.pass).length;

  return {
    today,
    checks,
    requiredChecks,
    passedCount,
    totalCount: requiredChecks.length,
    isReady: passedCount === requiredChecks.length,
    enrollmentPass,
  };
};
