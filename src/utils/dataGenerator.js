import { faker } from '@faker-js/faker';

const FALLBACK_CONFIG = {
  institutions: [
    {
      id: 'westbrook-uni',
      name: 'Westbrook University',
      abbr: 'WBU',
      city: 'Madison',
      state: 'WI',
      zip: '53706',
      address: '1420 Westbrook Pkwy, Madison, WI 53706',
      domain: 'westbrook.edu',
      logoUrl: '/assets/logos/westbrook.svg',
      backgroundImageUrl: null,
      accentColor: '#1d4ed8',
      secondaryColor: '#0ea5e9',
      cardSubtitle: 'STUDENT IDENTIFICATION CARD',
      facultyCardSubtitle: 'FACULTY & STAFF ID CARD',
      cardNotice:
        'This card is the property of Westbrook University and must be surrendered upon request. If found, please return to the Campus Card Office.',
      facultyCardNotice:
        'This identification card is the property of Westbrook University. Faculty members must carry this badge on campus. If found, return to Human Resources.',
      emergencyContact: 'Campus Safety: (608) 555-0140 | Card Office: (608) 555-0192',
      facultyEmergencyContact: 'Campus Safety: (608) 555-0140 | HR Office: (608) 555-0188',
      officials: {
        dean: 'Dr. Eleanor Vance, PhD',
        registrar: 'Marcus Sterling',
        hr: 'Patricia Alvarez',
        principal: 'Dr. Arthur Pendelton',
        provost: 'Dr. Hannah Cho',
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

const formatDate = (date) =>
  date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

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
 * Build complete student data + optional card design patch from configurable JSON.
 */
export const generateStudentFromConfig = (rawConfig, options = {}) => {
  const config = normalizeConfig(rawConfig);
  const inst = pickRandom(config.institutions, options.excludeInstitutionName, (x) => x.name) || FALLBACK_CONFIG.institutions[0];
  const studentRecord = pickRandom(config.students, options.excludeStudentName, (x) => x.studentName);

  // Match program by student's majorPrefix or name, otherwise pick random program
  const programObj =
    config.programs.find(
      (p) =>
        (studentRecord?.majorPrefix && p.prefix === studentRecord.majorPrefix) ||
        (studentRecord?.major && p.name === studentRecord.major)
    ) ||
    pickRandom(config.programs) ||
    FALLBACK_CONFIG.programs[0];

  const statementDateObj = faker.date.past({ years: 0.4 });
  const dueDateObj = new Date(statementDateObj);
  dueDateObj.setDate(dueDateObj.getDate() + 21);
  const issueDateObj = faker.date.recent({ days: 5 });

  const admissionDateObj = new Date();
  admissionDateObj.setFullYear(admissionDateObj.getFullYear() - faker.number.int({ min: 1, max: 2 }));
  admissionDateObj.setMonth(7);
  admissionDateObj.setDate(18);

  const cardIssueObj = new Date(admissionDateObj);
  cardIssueObj.setDate(cardIssueObj.getDate() + 14);
  const cardValidObj = new Date(cardIssueObj);
  cardValidObj.setFullYear(cardValidObj.getFullYear() + 4);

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

  const baseTuition = Number(inst.tuition?.base) || faker.number.int({ min: 9400, max: 9800 });
  const diffTuition = Number(programObj.differentialTuition) || 950;
  const fees = {
    studentService: 340,
    computerService: 210,
    library: 150,
    medical: 95,
    other: 680,
    intlOps: 75,
    insurance: 1650,
    ...(inst.tuition?.fees || {}),
  };
  const totalFees = Object.values(fees).reduce((a, b) => a + Number(b || 0), 0) + diffTuition;
  const totalCharges = baseTuition + totalFees;

  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const streetAddress = studentRecord?.address || faker.location.streetAddress();
  const fullStudentAddress = streetAddress.includes(',')
    ? `${streetAddress}, ${inst.city || 'Madison'}, ${inst.state || 'WI'} ${inst.zip || ''}`.trim()
    : `${streetAddress}, ${inst.city || 'Madison'}, ${inst.state || 'WI'} ${inst.zip || ''}`.trim();

  const formData = {
    institutionId: inst.id,
    universityName: inst.name,
    universityAbbr: inst.abbr || 'UNI',
    universityLogo: inst.logoUrl || '/university-logo.png',
    universityLogoFallback: inst.fallbackLogoUrl || null,
    universityAddress:
      inst.address || `${faker.number.int({ min: 100, max: 9999 })} University Blvd, ${inst.city || 'Madison'}, ${inst.state || 'WI'} ${inst.zip || '53706'}`,
    studentName: studentRecord?.studentName || `${firstName} ${lastName}`,
    studentID: studentRecord?.studentID || `${faker.string.numeric(6)}-${faker.string.numeric(4)}`,
    passportNumber: studentRecord?.passportNumber || faker.string.alphanumeric(9).toUpperCase(),
    address: studentRecord?.fullAddress || fullStudentAddress,
    term: studentRecord?.term || 'Fall 2025',
    nextTerm: studentRecord?.nextTerm || 'Spring 2026',
    major: studentRecord?.major || programObj.name,
    program: studentRecord?.program || programObj.program,
    college: studentRecord?.college || programObj.college,
    statementDate: studentRecord?.statementDate || formatDate(statementDateObj),
    dueDate: studentRecord?.dueDate || formatDate(dueDateObj),
    issueDate: studentRecord?.issueDate || formatDate(issueDateObj),
    admissionDate: studentRecord?.admissionDate || formatDate(admissionDateObj),
    officials: {
      dean: inst.officials?.dean || `${faker.person.lastName()}, ${faker.person.firstName()} (PhD)`,
      registrar: inst.officials?.registrar || `${faker.person.lastName()}, ${faker.person.firstName()}`,
      hr: inst.officials?.hr || `${faker.person.firstName()} ${faker.person.lastName()}`,
      principal: inst.officials?.principal || `Dr. ${faker.person.firstName()} ${faker.person.lastName()}`,
      provost: inst.officials?.provost || `Dr. ${faker.person.firstName()} ${faker.person.lastName()}`,
    },
    tuition: {
      base: baseTuition.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
      differential: diffTuition.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
      fees,
      total: totalCharges.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
    },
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
    // Student ID Card specific
    cardSubtitle: studentRecord?.cardSubtitle || inst.cardSubtitle || 'STUDENT IDENTIFICATION CARD',
    cardIssueDate: studentRecord?.cardIssueDate || formatDate(cardIssueObj),
    cardValidDate: studentRecord?.cardValidDate || formatDate(cardValidObj),
    cardNotice:
      studentRecord?.cardNotice ||
      inst.cardNotice ||
      `This card is the property of ${inst.name} and must be returned upon request.`,
    cardColor: inst.accentColor || '#1d4ed8',
    academicYear: studentRecord?.academicYear || 'Class of 2028',
    bloodGroup: studentRecord?.bloodGroup || 'O+',
    emergencyContact: studentRecord?.emergencyContact || inst.emergencyContact || 'Campus Safety: (555) 123-4567',
    studentPhoto: studentRecord?.photoUrl || null,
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
 * Build complete faculty/teacher data + optional card design patch from configurable JSON.
 */
export const generateTeacherFromConfig = (rawConfig, options = {}) => {
  const config = normalizeConfig(rawConfig);
  const inst = pickRandom(config.institutions, options.excludeInstitutionName, (x) => x.name) || FALLBACK_CONFIG.institutions[0];
  const facultyRecord = pickRandom(config.faculty, options.excludeTeacherName, (x) => x.teacherFullName);

  const firstName = facultyRecord?.teacherFirstName || faker.person.firstName();
  const lastName = facultyRecord?.teacherLastName || faker.person.lastName();
  const title = facultyRecord?.teacherTitle || faker.helpers.arrayElement(['Dr.', 'Prof.', 'Mr.', 'Ms.']);
  const fullName = facultyRecord?.teacherFullName || `${title} ${firstName} ${lastName}`;

  const hireDateObj = faker.date.past({ years: 5 });
  const idIssueObj = new Date(hireDateObj);
  idIssueObj.setDate(idIssueObj.getDate() + 30);
  const idValidObj = new Date(idIssueObj);
  idValidObj.setFullYear(idValidObj.getFullYear() + 4);
  const certDateObj = new Date(hireDateObj);
  certDateObj.setMonth(certDateObj.getMonth() - 12);
  const payStartObj = faker.date.recent({ days: 25 });
  const payEndObj = new Date(payStartObj);
  payEndObj.setDate(payEndObj.getDate() + 14);

  const baseSalary = Number(facultyRecord?.baseSalary) || faker.number.int({ min: 72000, max: 118000 });
  const domain = inst.domain || `${inst.name.toLowerCase().replace(/[^a-z0-9]+/g, '')}.edu`;
  const streetAddress = facultyRecord?.address || faker.location.streetAddress();
  const fullAddress = `${streetAddress}, ${inst.city || 'Madison'}, ${inst.state || 'WI'} ${inst.zip || ''}`.trim();

  const formData = {
    institutionId: inst.id,
    universityName: inst.name,
    universityCity: inst.city || 'Madison',
    universityState: inst.state || 'WI',
    universityAbbr: inst.abbr || 'UNI',
    universityLogo: inst.logoUrl || '/university-logo.png',
    universityLogoFallback: inst.fallbackLogoUrl || null,
    universityAddress:
      inst.address || `${faker.number.int({ min: 100, max: 9999 })} University Dr, ${inst.city || 'Madison'}, ${inst.state || 'WI'}`,
    teacherTitle: title,
    teacherName: `${lastName}, ${firstName}`,
    teacherFirstName: firstName,
    teacherLastName: lastName,
    teacherFullName: fullName,
    employeeID: facultyRecord?.employeeID || `${inst.abbr || 'FAC'}-${faker.string.numeric(6)}`,
    address: facultyRecord?.fullAddress || fullAddress,
    office: facultyRecord?.office || `Academic Hall, Room ${faker.number.int({ min: 101, max: 420 })}`,
    phone: facultyRecord?.phone || `(555) ${faker.string.numeric(3)}-${faker.string.numeric(4)}`,
    email: facultyRecord?.email || `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`,
    department: facultyRecord?.department || 'Computer Science',
    college: facultyRecord?.college || 'College of Engineering and Science',
    position: facultyRecord?.position || 'Associate Professor',
    subjects:
      Array.isArray(facultyRecord?.subjects) && facultyRecord.subjects.length > 0
        ? facultyRecord.subjects
        : ['Foundations of Computer Science', 'Software Engineering', 'Systems Design'],
    hireDate: facultyRecord?.hireDate || formatDate(hireDateObj),
    certificationDate: facultyRecord?.certificationDate || formatDate(certDateObj),
    payPeriodStart: facultyRecord?.payPeriodStart || formatDate(payStartObj),
    payPeriodEnd: facultyRecord?.payPeriodEnd || formatDate(payEndObj),
    idIssueDate: facultyRecord?.idIssueDate || formatDate(idIssueObj),
    idValidDate: facultyRecord?.idValidDate || formatDate(idValidObj),
    idCardSubtitle: facultyRecord?.idCardSubtitle || inst.facultyCardSubtitle || 'FACULTY & STAFF ID CARD',
    cardNotice:
      facultyRecord?.cardNotice ||
      inst.facultyCardNotice ||
      `This identification card is the property of ${inst.name} and must be returned upon request.`,
    idColor: inst.accentColor || '#b91c1c',
    academicYear: facultyRecord?.academicYear || 'Main Campus',
    bloodGroup: facultyRecord?.bloodGroup || 'O+',
    emergencyContact:
      facultyRecord?.emergencyContact || inst.facultyEmergencyContact || 'Campus Safety: (555) 123-4567 | HR: (555) 123-4500',
    baseSalary,
    salaryFormatted: baseSalary.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
    officials: {
      dean: inst.officials?.dean || `Dr. ${faker.person.firstName()} ${faker.person.lastName()}`,
      hr: inst.officials?.hr || `${faker.person.firstName()} ${faker.person.lastName()}`,
      principal: inst.officials?.principal || `Dr. ${faker.person.firstName()} ${faker.person.lastName()}`,
      provost: inst.officials?.provost || `Dr. ${faker.person.firstName()} ${faker.person.lastName()}`,
      registrar: inst.officials?.registrar || `${faker.person.firstName()} ${faker.person.lastName()}`,
    },
    teacherPhoto: facultyRecord?.photoUrl || null,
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

// Synchronous helpers kept for initial state before async JSON fetch finishes
export const generateRandomData = (config) => generateStudentFromConfig(config || FALLBACK_CONFIG).formData;
export const generateTeacherData = (config) => generateTeacherFromConfig(config || FALLBACK_CONFIG).formData;
