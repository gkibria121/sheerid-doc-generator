import { faker } from '@faker-js/faker';
import {
  addCalendarDays,
  addCalendarYears,
  buildFacultyDatePreset,
  buildSemesterDatePreset,
  deriveAcademicYearRange,
  getTodayIso,
  toIsoDateString,
  toIsoYearMonthString,
} from './dateUtils.js';

const FALLBACK_CONFIG = {
  institutions: [
    {
      id: 'westbrook-uni',
      name: 'Westbrook University (Sample)',
      abbr: 'WBU',
      city: 'Mapleton',
      state: 'WI',
      zip: '53000',
      address: '1420 Westbrook Pkwy, Mapleton, WI 53000 (Fictional Test Address)',
      domain: 'westbrook.example.edu',
      logoUrl: '/assets/logos/westbrook.svg',
      backgroundImageUrl: null,
      accentColor: '#1d4ed8',
      secondaryColor: '#0ea5e9',
      cardSubtitle: 'SAMPLE STUDENT TEST CARD',
      facultyCardSubtitle: 'SAMPLE FACULTY TEST CARD',
      cardNotice:
        'SAMPLE TEST FIXTURE — Fictional institution card for UI/layout testing only. Not a valid identification credential.',
      facultyCardNotice:
        'SAMPLE TEST FIXTURE — Fictional faculty card for UI/layout testing only. Not a valid identification credential.',
      emergencyContact: 'Test Safety Desk: (555) 014-0140 | Card Office: (555) 014-0192',
      facultyEmergencyContact: 'Test Safety Desk: (555) 014-0140 | HR Desk: (555) 014-0188',
      hrPhone: '(555) 014-0188',
      payrollPhone: '(555) 014-0189',
      officials: {
        dean: 'Dr. Eleanor Vance (Sample)',
        registrar: 'Marcus Sterling (Sample)',
        hr: 'Patricia Alvarez (Sample)',
        principal: 'Dr. Arthur Pendelton (Sample)',
        provost: 'Dr. Hannah Cho (Sample)',
      },
      tuition: {
        base: 9650,
        fees: {
          studentService: 340,
          computerService: 210,
          library: 150,
          medical: 95,
          other: 680,
          intlOps: 75,
          insurance: 1650,
        },
      },
    },
  ],
  students: [],
  faculty: [],
  programs: [
    {
      prefix: 'CS',
      name: 'Computer Science',
      college: 'College of Science and Engineering',
      program: 'Bachelor of Science',
      differentialTuition: 975,
      courses: [
        { code: 'CS 1428', name: 'Foundations of Computer Science I', hours: 4, days: 'Mon, Wed, Fri', time: '09:00 AM - 09:50 AM', location: 'ENG 204', instructor: 'Keller, D.' },
        { code: 'CS 2308', name: 'Foundations of Computer Science II', hours: 3, days: 'Tue, Thu', time: '11:00 AM - 12:15 PM', location: 'ENG 310', instructor: 'Keller, D.' },
        { code: 'CS 3358', name: 'Data Structures & Algorithms', hours: 3, days: 'Mon, Wed, Fri', time: '01:00 PM - 01:50 PM', location: 'SCI 118', instructor: 'Patel, R.' },
        { code: 'MATH 2471', name: 'Calculus I', hours: 4, days: 'Mon, Wed, Fri', time: '10:00 AM - 10:50 AM', location: 'MATH 105', instructor: 'Vargas, R.' },
      ],
    },
  ],
  commonCourses: [
    { code: 'ENG 1310', name: 'College Writing I', hours: 3, days: 'Mon, Wed, Fri', time: '08:00 AM - 08:50 AM', location: 'HUM 104', instructor: 'Albright, H.' },
    { code: 'HIST 1310', name: 'Modern World History', hours: 3, days: 'Mon, Wed, Fri', time: '11:00 AM - 11:50 AM', location: 'HUM 210', instructor: 'Dawson, G.' },
    { code: 'COMM 1310', name: 'Fundamentals of Communication', hours: 3, days: 'Tue, Thu', time: '01:00 PM - 02:15 PM', location: 'LIB 106', instructor: 'Foster, D.' },
  ],
};

const formatCurrencyUsd = (amount) =>
  Number(amount || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

export const buildTuitionSummary = (baseAmount, differentialAmount, feesInput = {}) => {
  const baseNum = Math.max(0, Number(baseAmount) || 0);
  const diffNum = Math.max(0, Number(differentialAmount) || 0);
  const fees = {
    studentService: 340,
    computerService: 210,
    library: 150,
    medical: 95,
    other: 680,
    intlOps: 75,
    insurance: 1650,
    ...feesInput,
  };
  const totalFees = Object.values(fees).reduce((acc, v) => acc + Math.max(0, Number(v) || 0), 0) + diffNum;
  const totalNum = baseNum + totalFees;

  return {
    baseAmount: baseNum,
    differentialAmount: diffNum,
    base: formatCurrencyUsd(baseNum),
    differential: formatCurrencyUsd(diffNum),
    fees,
    totalAmount: totalNum,
    total: formatCurrencyUsd(totalNum),
  };
};

const pickRandom = (arr, excludeValue, getKey = (x) => x) => {
  if (!Array.isArray(arr) || arr.length === 0) return null;
  if (arr.length === 1) return arr[0];
  const filtered = excludeValue ? arr.filter((item) => getKey(item) !== excludeValue) : arr;
  const pool = filtered.length > 0 ? filtered : arr;
  return pool[Math.floor(Math.random() * pool.length)];
};

const shuffleAndTake = (arr, count) => {
  const copy = [...(arr || [])];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
};

const gradeToPoints = (grade) => {
  if (grade === 'A') return 4;
  if (grade === 'B') return 3;
  if (grade === 'C') return 2;
  if (grade === 'D') return 1;
  return 0;
};

const buildGradedCourses = (majorCourses, commonCourses) => {
  const majorPick = shuffleAndTake(majorCourses, Math.min(3, majorCourses.length));
  const commonPick = shuffleAndTake(commonCourses, Math.max(1, 5 - majorPick.length));
  const combined = [...majorPick, ...commonPick];
  const gradePool = ['A', 'A', 'A', 'A', 'B', 'B'];

  return combined.map((c) => {
    const hoursNum = Number(c.hours) || 3;
    const grade = c.grade || gradePool[Math.floor(Math.random() * gradePool.length)];
    const qp = hoursNum * gradeToPoints(grade);
    return {
      code: c.code,
      name: c.name,
      days: c.days || 'Mon, Wed, Fri',
      time: c.time || '10:00 AM - 10:50 AM',
      location: c.location || 'MAIN 201',
      instructor: c.instructor || 'Faculty Staff',
      grade,
      qualityPoints: qp.toFixed(2),
      hours: hoursNum.toFixed(2),
    };
  });
};

const calculateTermStats = (courses) => {
  const attempted = courses.reduce((acc, c) => acc + parseFloat(c.hours || 0), 0);
  const earned = attempted;
  const qualityPoints = courses.reduce((acc, c) => acc + parseFloat(c.qualityPoints || 0), 0);
  const gpa = attempted > 0 ? (qualityPoints / attempted).toFixed(2) : '4.00';
  return { attempted, earned, qualityPoints, gpa };
};

/**
 * Fetch configurable JSON from /sample-data.json (cache-busted so edits reload live).
 */
export const loadSampleDataConfig = async () => {
  try {
    const res = await fetch(`/sample-data.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = await res.json();
    return normalizeConfig(parsed);
  } catch (err) {
    console.warn('Could not load /sample-data.json, using fallback sample config:', err);
    return FALLBACK_CONFIG;
  }
};

/**
 * Validate and normalize user-provided or fetched JSON config.
 */
export const normalizeConfig = (raw) => {
  if (!raw || typeof raw !== 'object') return FALLBACK_CONFIG;
  return {
    institutions:
      Array.isArray(raw.institutions) && raw.institutions.length > 0
        ? raw.institutions
        : FALLBACK_CONFIG.institutions,
    students: Array.isArray(raw.students) ? raw.students : [],
    faculty: Array.isArray(raw.faculty) ? raw.faculty : [],
    programs:
      Array.isArray(raw.programs) && raw.programs.length > 0
        ? raw.programs
        : FALLBACK_CONFIG.programs,
    commonCourses:
      Array.isArray(raw.commonCourses) && raw.commonCourses.length > 0
        ? raw.commonCourses
        : FALLBACK_CONFIG.commonCourses,
  };
};

/**
 * Build complete student fixture data + optional card design patch from configurable JSON.
 */
export const generateStudentFromConfig = (rawConfig, options = {}) => {
  const config = normalizeConfig(rawConfig);
  const inst = pickRandom(config.institutions, options.excludeInstitutionName, (x) => x.name) || FALLBACK_CONFIG.institutions[0];
  const studentRecord = pickRandom(config.students, options.excludeStudentName, (x) => x.studentName);

  const programObj =
    config.programs.find(
      (p) =>
        (studentRecord?.majorPrefix && p.prefix === studentRecord.majorPrefix) ||
        (studentRecord?.major && p.name === studentRecord.major)
    ) ||
    pickRandom(config.programs) ||
    FALLBACK_CONFIG.programs[0];

  const today = getTodayIso();
  const semesterDefaults = buildSemesterDatePreset(today);

  const statementDate = toIsoDateString(studentRecord?.statementDate) || semesterDefaults.statementDate;
  const dueDate = toIsoDateString(studentRecord?.dueDate) || addCalendarDays(statementDate, 21);
  const issueDate = toIsoDateString(studentRecord?.issueDate) || semesterDefaults.issueDate;
  const admissionDate = toIsoDateString(studentRecord?.admissionDate) || semesterDefaults.admissionDate;
  const cardIssueDate = toIsoDateString(studentRecord?.cardIssueDate) || semesterDefaults.cardIssueDate;
  const cardValidDate = toIsoDateString(studentRecord?.cardValidDate) || addCalendarYears(cardIssueDate, 4);
  const commencementMonth =
    toIsoYearMonthString(studentRecord?.commencementMonth) || semesterDefaults.commencementMonth;
  const anticipatedGraduation =
    toIsoYearMonthString(studentRecord?.anticipatedGraduation) || semesterDefaults.anticipatedGraduation;
  const term = studentRecord?.term || semesterDefaults.term;
  const currentAcademicYear =
    studentRecord?.currentAcademicYear || deriveAcademicYearRange(term, today);

  const currentCourses = Array.isArray(studentRecord?.courses?.current)
    ? studentRecord.courses.current
    : buildGradedCourses(programObj.courses || [], config.commonCourses || []);
  const nextCourses = Array.isArray(studentRecord?.courses?.next)
    ? studentRecord.courses.next
    : buildGradedCourses(programObj.courses || [], config.commonCourses || []);

  const currentStats = calculateTermStats(currentCourses);
  const nextStats = calculateTermStats(nextCourses);
  const prevHours = faker.number.int({ min: 15, max: 45 });
  const prevPoints = prevHours * faker.number.float({ min: 3.3, max: 3.95 });
  const cumAttempted = prevHours + currentStats.attempted + nextStats.attempted;
  const cumPoints = prevPoints + currentStats.qualityPoints + nextStats.qualityPoints;
  const cumGpa = cumAttempted > 0 ? (cumPoints / cumAttempted).toFixed(2) : '3.85';

  const baseTuition = Number(inst.tuition?.base) || 9650;
  const diffTuition = Number(programObj.differentialTuition) || 950;
  const tuition = buildTuitionSummary(baseTuition, diffTuition, inst.tuition?.fees || {});

  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const streetAddress = studentRecord?.address || '101 Placeholder Lane';
  const fullStudentAddress = `${streetAddress}, ${inst.city || 'Mapleton'}, ${inst.state || 'WI'} ${inst.zip || '53000'}`.trim();

  const formData = {
    institutionId: inst.id,
    universityName: inst.name,
    universityAbbr: inst.abbr || 'SMP',
    universityDomain: inst.domain || 'sample.example.edu',
    universityLogo: inst.logoUrl || '/assets/logos/westbrook.svg',
    universityLogoFallback: inst.fallbackLogoUrl || null,
    universityAddress:
      inst.address || `1420 Sample Pkwy, ${inst.city || 'Mapleton'}, ${inst.state || 'WI'} ${inst.zip || '53000'}`,
    studentName: studentRecord?.studentName || `${firstName} ${lastName} (Sample)`,
    studentID: studentRecord?.studentID || `TEST-${faker.string.numeric(3)}-${faker.string.numeric(4)}`,
    passportNumber: studentRecord?.passportNumber || `SAMPLE-${faker.string.alphanumeric(5).toUpperCase()}`,
    address: studentRecord?.fullAddress || fullStudentAddress,
    dateFormat: 'us',
    currency: studentRecord?.currency || 'USD',
    term,
    currentAcademicYear,
    nextTerm: studentRecord?.nextTerm || semesterDefaults.nextTerm,
    major: studentRecord?.major || programObj.name,
    program: studentRecord?.program || programObj.program,
    college: studentRecord?.college || programObj.college,
    academicStanding: studentRecord?.academicStanding || 'Good Standing',
    enrollmentStatus: studentRecord?.enrollmentStatus || 'full-time',
    customLetterNote: studentRecord?.customLetterNote || '',
    statementDate,
    dueDate,
    issueDate,
    admissionDate,
    commencementMonth,
    anticipatedGraduation,
    officials: {
      dean: inst.officials?.dean || 'Dr. Eleanor Vance (Sample)',
      registrar: inst.officials?.registrar || 'Marcus Sterling (Sample)',
      hr: inst.officials?.hr || 'Patricia Alvarez (Sample)',
      principal: inst.officials?.principal || 'Dr. Arthur Pendelton (Sample)',
      provost: inst.officials?.provost || 'Dr. Hannah Cho (Sample)',
    },
    tuition,
    courses: {
      current: currentCourses,
      next: nextCourses,
    },
    stats: {
      current: currentStats,
      next: nextStats,
      cumulative: {
        attempted: cumAttempted.toFixed(2),
        earned: cumAttempted.toFixed(2),
        qualityPoints: cumPoints.toFixed(2),
        gpa: cumGpa,
      },
    },
    cardSubtitle: studentRecord?.cardSubtitle || inst.cardSubtitle || 'SAMPLE STUDENT TEST CARD',
    cardIssueDate,
    cardValidDate,
    cardNotice:
      studentRecord?.cardNotice ||
      inst.cardNotice ||
      'SAMPLE TEST FIXTURE — Fictional institution card for UI/layout testing only.',
    cardColor: inst.accentColor || '#1d4ed8',
    academicYear: studentRecord?.academicYear || semesterDefaults.academicYear,
    bloodGroup: studentRecord?.bloodGroup || 'O+',
    emergencyContact:
      studentRecord?.emergencyContact || inst.emergencyContact || 'Test Safety Desk: (555) 014-0140',
    studentPhoto: studentRecord?.photoUrl || '/assets/avatars/student-1.svg',
    studentPhotoFallback: studentRecord?.fallbackPhotoUrl || null,
  };

  const designPatch = {
    accentColor: inst.accentColor || '#1d4ed8',
    secondaryColor: inst.secondaryColor || '#0ea5e9',
    ...(inst.backgroundImageUrl
      ? { bgType: 'image', bgImage: inst.backgroundImageUrl }
      : {}),
  };

  return { formData, designPatch };
};

/**
 * Build complete faculty/teacher fixture data + optional card design patch from configurable JSON.
 */
export const generateTeacherFromConfig = (rawConfig, options = {}) => {
  const config = normalizeConfig(rawConfig);
  const inst = pickRandom(config.institutions, options.excludeInstitutionName, (x) => x.name) || FALLBACK_CONFIG.institutions[0];
  const facultyRecord = pickRandom(config.faculty, options.excludeTeacherName, (x) => x.teacherFullName);

  const firstName = facultyRecord?.teacherFirstName || faker.person.firstName();
  const lastName = facultyRecord?.teacherLastName || faker.person.lastName();
  const title = facultyRecord?.teacherTitle || faker.helpers.arrayElement(['Dr.', 'Prof.']);
  const fullName = facultyRecord?.teacherFullName || `${title} ${firstName} ${lastName} (Sample)`;

  const today = getTodayIso();
  const facultyDefaults = buildFacultyDatePreset(today);

  const letterDate = toIsoDateString(facultyRecord?.letterDate) || facultyDefaults.letterDate;
  const hireDate = toIsoDateString(facultyRecord?.hireDate) || facultyDefaults.hireDate;
  const certificationDate = toIsoDateString(facultyRecord?.certificationDate) || facultyDefaults.certificationDate;
  const payPeriodStart = toIsoDateString(facultyRecord?.payPeriodStart) || facultyDefaults.payPeriodStart;
  const payPeriodEnd = toIsoDateString(facultyRecord?.payPeriodEnd) || facultyDefaults.payPeriodEnd;
  const idIssueDate = toIsoDateString(facultyRecord?.idIssueDate) || facultyDefaults.idIssueDate;
  const idValidDate = toIsoDateString(facultyRecord?.idValidDate) || facultyDefaults.idValidDate;

  const baseSalary = Number(facultyRecord?.baseSalary) || 84000;
  const domain = inst.domain || 'sample.example.edu';
  const streetAddress = facultyRecord?.address || '404 Test Faculty Court';
  const fullAddress = `${streetAddress}, ${inst.city || 'Mapleton'}, ${inst.state || 'WI'} ${inst.zip || '53000'}`.trim();
  const employeeID = facultyRecord?.employeeID || `FAC-TEST-${faker.string.numeric(4)}`;
  const letterYear = letterDate.slice(0, 4);

  const formData = {
    institutionId: inst.id,
    universityName: inst.name,
    universityCity: inst.city || 'Mapleton',
    universityState: inst.state || 'WI',
    universityAbbr: inst.abbr || 'SMP',
    universityDomain: domain,
    universityLogo: inst.logoUrl || '/assets/logos/westbrook.svg',
    universityLogoFallback: inst.fallbackLogoUrl || null,
    universityAddress:
      inst.address || `1420 Sample Pkwy, ${inst.city || 'Mapleton'}, ${inst.state || 'WI'} ${inst.zip || '53000'}`,
    hrPhone: inst.hrPhone || '(555) 010-4500',
    payrollPhone: inst.payrollPhone || '(555) 010-4600',
    hrEmail: `hr@${domain}`,
    teacherTitle: title,
    teacherName: `${lastName}, ${firstName}`,
    teacherFirstName: firstName,
    teacherLastName: lastName,
    teacherFullName: fullName,
    employeeID,
    employmentRefNo:
      facultyRecord?.employmentRefNo || `HR-SAMPLE-${letterYear}-${faker.string.numeric(4)}`,
    certificateNo:
      facultyRecord?.certificateNo || `TC-${employeeID}-${letterYear}`,
    employmentStatus: facultyRecord?.employmentStatus || 'Full-time Faculty Member',
    customLetterNote: facultyRecord?.customLetterNote || '',
    address: facultyRecord?.fullAddress || fullAddress,
    office: facultyRecord?.office || 'Sample Hall, Room 210',
    phone: facultyRecord?.phone || `(555) 010-${faker.string.numeric(4)}`,
    email: facultyRecord?.email || `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`,
    department: facultyRecord?.department || 'Computer Science',
    college: facultyRecord?.college || 'College of Science and Engineering',
    position: facultyRecord?.position || 'Associate Professor',
    subjects:
      Array.isArray(facultyRecord?.subjects) && facultyRecord.subjects.length > 0
        ? facultyRecord.subjects
        : ['Foundations of Computer Science', 'Software Engineering', 'UI Testing'],
    dateFormat: 'us',
    currency: facultyRecord?.currency || 'USD',
    letterDate,
    hireDate,
    certificationDate,
    payPeriodStart,
    payPeriodEnd,
    idIssueDate,
    idValidDate,
    idCardSubtitle: facultyRecord?.idCardSubtitle || inst.facultyCardSubtitle || 'SAMPLE FACULTY TEST CARD',
    cardNotice:
      facultyRecord?.cardNotice ||
      inst.facultyCardNotice ||
      'SAMPLE TEST FIXTURE — Fictional faculty card for UI/layout testing only.',
    idColor: inst.accentColor || '#b91c1c',
    academicYear: facultyRecord?.academicYear || 'Main Campus (Sample)',
    bloodGroup: facultyRecord?.bloodGroup || 'O+',
    emergencyContact:
      facultyRecord?.emergencyContact ||
      inst.facultyEmergencyContact ||
      'Test Safety Desk: (555) 014-0140 | HR Desk: (555) 014-0188',
    baseSalary,
    salaryFormatted: formatCurrencyUsd(baseSalary),
    officials: {
      dean: inst.officials?.dean || 'Dr. Eleanor Vance (Sample)',
      hr: inst.officials?.hr || 'Patricia Alvarez (Sample)',
      principal: inst.officials?.principal || 'Dr. Arthur Pendelton (Sample)',
      provost: inst.officials?.provost || 'Dr. Hannah Cho (Sample)',
      registrar: inst.officials?.registrar || 'Marcus Sterling (Sample)',
    },
    teacherPhoto: facultyRecord?.photoUrl || '/assets/avatars/faculty-1.svg',
    teacherPhotoFallback: facultyRecord?.fallbackPhotoUrl || null,
  };

  const designPatch = {
    accentColor: inst.accentColor || '#b91c1c',
    secondaryColor: inst.secondaryColor || '#f59e0b',
    ...(inst.backgroundImageUrl
      ? { bgType: 'image', bgImage: inst.backgroundImageUrl }
      : {}),
  };

  return { formData, designPatch };
};

export const generateRandomData = (config) => generateStudentFromConfig(config || FALLBACK_CONFIG).formData;
export const generateTeacherData = (config) => generateTeacherFromConfig(config || FALLBACK_CONFIG).formData;
