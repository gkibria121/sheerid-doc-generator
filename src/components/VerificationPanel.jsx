import React from 'react';
import { Button, Divider } from '@heroui/react';
import {
  addCalendarYears,
  buildSemesterDatePreset,
  deriveAcademicYearRange,
  formatCalendarDate,
  getTodayIso,
  toIsoDateString,
} from '../utils/dateUtils';
import { evaluateStudentVerification, ISSUE_DATE_WINDOW_DAYS } from '../utils/verificationChecklist';

const inputClasses =
  'w-full h-9 px-2.5 rounded-lg border border-divider bg-content2/40 text-xs text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-1';

const Field = ({ label, helperText, children }) => (
  <div className="flex flex-col gap-1">
    <span className="text-[11px] font-semibold text-foreground/85">{label}</span>
    {children}
    {helperText && <span className="text-[10px] text-foreground/55">{helperText}</span>}
  </div>
);

const DateField = ({ label, name, value, dateFormat, helperText, onChange }) => {
  const preview = formatCalendarDate(value, dateFormat || 'us');
  return (
    <Field label={label} helperText={helperText}>
      <input
        type="date"
        name={name}
        value={toIsoDateString(value)}
        onChange={(e) => onChange(name, e.target.value)}
        className={`${inputClasses} font-mono`}
      />
      {preview && <span className="text-[10px] font-mono text-foreground/55">{preview}</span>}
    </Field>
  );
};

const StatusBadge = ({ pass }) => (
  <span
    className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wide border ${
      pass
        ? 'bg-success/15 text-success border-success/30'
        : 'bg-warning/15 text-warning border-warning/30'
    }`}
  >
    {pass ? 'Pass' : 'Missing'}
  </span>
);

const RequirementCard = ({ check, children }) => (
  <div
    className={`rounded-lg border p-2.5 flex flex-col gap-1.5 ${
      check.pass ? 'border-success/30 bg-success/10' : 'border-warning/40 bg-warning/10'
    }`}
  >
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <div className="text-[11px] font-bold text-foreground">{check.title}</div>
        <div className="text-[10px] text-foreground/60 leading-snug">{check.requirement}</div>
      </div>
      <StatusBadge pass={check.pass} />
    </div>
    <div className="text-[10px] font-mono text-foreground/75 truncate">{check.value}</div>
    {children}
  </div>
);

const VerificationPanel = ({
  formData,
  userMode,
  onPatchFormData,
  onShowToast,
  onLogoUpload,
  onClearLogo,
  onSwitchCanvas,
}) => {
  const dateFormat = formData.dateFormat || 'us';
  const result = evaluateStudentVerification(formData);

  const setField = (field, value) => {
    onPatchFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleTermChange = (_name, value) => {
    onPatchFormData((prev) => ({
      ...prev,
      term: value,
      currentAcademicYear: deriveAcademicYearRange(value, getTodayIso()),
    }));
  };

  const handleMakeReady = () => {
    const today = getTodayIso();
    const preset = buildSemesterDatePreset(today);
    onPatchFormData((prev) => {
      const existingTerm = (prev.term || '').trim();
      const existingYear = Number(/(\d{4})/.exec(existingTerm)?.[1] || 0);
      const todayYear = Number(today.slice(0, 4));
      const nextTerm =
        /(fall|spring|summer|autumn)/i.test(existingTerm) &&
        (existingYear === todayYear || existingYear === todayYear + 1)
          ? existingTerm
          : preset.term;

      return {
        ...prev,
        studentName: (prev.studentName || '').trim() || 'Sample Student',
        universityName: (prev.universityName || '').trim() || 'Westbrook University (Sample)',
        universityAbbr: (prev.universityAbbr || '').trim() || 'WBU',
        term: nextTerm,
        currentAcademicYear: deriveAcademicYearRange(nextTerm, today),
        issueDate: today,
        cardValidDate: addCalendarYears(today, 4),
        enrollmentStatus: (prev.enrollmentStatus || '').trim() || 'full-time',
      };
    });
    onShowToast?.('Applied current enrolment proof fields');
  };

  const handleIssueToday = () => {
    setField('issueDate', getTodayIso());
    onShowToast?.('Issue date set to today');
  };

  const handleExtendExpiry = () => {
    setField('cardValidDate', addCalendarYears(getTodayIso(), 1));
    onShowToast?.('Expiry extended one year from today');
  };

  if (userMode !== 'student') {
    return (
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-bold text-primary">Verification Readiness</h3>
        <div className="rounded-lg border border-divider bg-content2/40 p-3 text-[11px] text-foreground/70 leading-relaxed">
          The student verification checklist (full name, institution, proof of current enrolment) applies to
          <strong className="text-foreground"> Student mode</strong>. Switch the role toggle to Student to
          review and configure those fields.
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-primary">Verification Readiness</h3>
        <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-danger/15 text-danger border border-danger/30">
          Sample Mode
        </span>
      </div>
      <p className="text-[11px] text-foreground/65 leading-snug -mt-2">
        Checks that the fixture contains every data point a student verification flow expects. Output stays
        watermarked as a synthetic test document.
      </p>

      {/* Summary */}
      <div
        className={`rounded-xl border p-3 flex flex-col gap-2 ${
          result.isReady ? 'border-success/40 bg-success/10' : 'border-warning/50 bg-warning/10'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-extrabold text-foreground">
            {result.isReady ? 'All required details present' : 'Required details missing'}
          </div>
          <span className="text-[11px] font-mono font-bold text-foreground/75">
            {result.passedCount}/{result.totalCount}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <Button
            size="sm"
            variant="flat"
            color={result.isReady ? 'success' : 'warning'}
            className="text-[11px] h-8 font-semibold"
            onClick={handleMakeReady}
          >
            Make Ready
          </Button>
          <Button
            size="sm"
            variant="flat"
            color="primary"
            className="text-[11px] h-8 font-semibold"
            onClick={() => onSwitchCanvas?.('extra')}
          >
            Preview Proof
          </Button>
        </div>
      </div>

      {/* Requirement checklist */}
      <fieldset className="flex flex-col gap-2">
        <legend className="text-[11px] font-bold uppercase tracking-wider text-foreground/70 mb-1">
          Requirement Checklist
        </legend>

        <RequirementCard check={result.checks.name} />
        <RequirementCard check={result.checks.institution} />

        <RequirementCard check={result.checks.enrollment}>
          <div className="flex flex-col gap-1 mt-0.5">
            {result.checks.enrollment.options.map((option) => (
              <div
                key={option.id}
                className="flex items-start gap-1.5 rounded-md border border-divider/70 bg-content1/60 px-2 py-1"
              >
                <span
                  className={`mt-0.5 w-3.5 h-3.5 shrink-0 rounded-full flex items-center justify-center text-[9px] font-black ${
                    option.pass ? 'bg-success text-white' : 'bg-foreground/15 text-foreground/50'
                  }`}
                  aria-hidden="true"
                >
                  {option.pass ? '✓' : '—'}
                </span>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-foreground/85 leading-tight">
                    {option.label}
                  </div>
                  <div className="text-[10px] text-foreground/55 leading-tight">{option.hint}</div>
                </div>
              </div>
            ))}
          </div>
        </RequirementCard>
      </fieldset>

      <Divider />

      {/* Configurable fields */}
      <fieldset className="flex flex-col gap-3">
        <legend className="text-[11px] font-bold uppercase tracking-wider text-foreground/70 mb-1">
          Required Field Configuration
        </legend>

        <Field
          label="Full legal name"
          helperText="Printed on every document; must match institution records."
        >
          <input
            type="text"
            name="studentName"
            value={formData.studentName || ''}
            placeholder="e.g. Alex Sample"
            onChange={(e) => setField('studentName', e.target.value)}
            className={inputClasses}
          />
        </Field>

        <Field label="Institution name" helperText="Full academic institution name.">
          <input
            type="text"
            name="universityName"
            value={formData.universityName || ''}
            placeholder="e.g. Westbrook University"
            onChange={(e) => setField('universityName', e.target.value)}
            className={inputClasses}
          />
        </Field>

        <div className="grid grid-cols-2 gap-2">
          <Field label="Institution abbreviation">
            <input
              type="text"
              name="universityAbbr"
              value={formData.universityAbbr || ''}
              placeholder="e.g. WBU"
              onChange={(e) => setField('universityAbbr', e.target.value)}
              className={`${inputClasses} font-mono`}
            />
          </Field>
          <Field label="Institution logo">
            <div className="flex gap-1">
              <Button
                as="label"
                size="sm"
                variant="flat"
                className="flex-1 cursor-pointer text-[11px] h-9 min-w-0"
              >
                Upload
                <input type="file" accept="image/*" onChange={onLogoUpload} className="hidden" />
              </Button>
              {formData.universityLogo && (
                <Button
                  isIconOnly
                  size="sm"
                  variant="light"
                  color="danger"
                  onClick={onClearLogo}
                  aria-label="Clear institution logo"
                  className="h-9"
                >
                  ✕
                </Button>
              )}
            </div>
          </Field>
        </div>

        <Field label="Logo URL or path">
          <input
            type="text"
            name="universityLogo"
            value={
              formData.universityLogo && !formData.universityLogo.startsWith('data:')
                ? formData.universityLogo
                : ''
            }
            placeholder="/assets/logos/westbrook.svg"
            onChange={(e) => setField('universityLogo', e.target.value)}
            className={`${inputClasses} font-mono`}
          />
        </Field>

        <div className="grid grid-cols-2 gap-2">
          <Field label="Current academic year" helperText="e.g. 2026–2027">
            <input
              type="text"
              name="currentAcademicYear"
              value={formData.currentAcademicYear || ''}
              placeholder="2026–2027"
              onChange={(e) => setField('currentAcademicYear', e.target.value)}
              className={`${inputClasses} font-mono`}
            />
          </Field>
          <Field label="Current term" helperText="e.g. Fall 2026">
            <input
              type="text"
              name="term"
              value={formData.term || ''}
              placeholder="Fall 2026"
              onChange={(e) => handleTermChange('term', e.target.value)}
              className={inputClasses}
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <DateField
            label="Issue date"
            name="issueDate"
            value={formData.issueDate}
            dateFormat={dateFormat}
            helperText={`Must be within ${ISSUE_DATE_WINDOW_DAYS} days`}
            onChange={setField}
          />
          <DateField
            label="Expiry / valid until"
            name="cardValidDate"
            value={formData.cardValidDate}
            dateFormat={dateFormat}
            helperText="Must not have passed"
            onChange={setField}
          />
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <Button size="sm" variant="flat" color="primary" className="text-[11px] h-8" onClick={handleIssueToday}>
            Issue Today
          </Button>
          <Button
            size="sm"
            variant="flat"
            color="secondary"
            className="text-[11px] h-8"
            onClick={handleExtendExpiry}
          >
            Valid +1 Year
          </Button>
        </div>
      </fieldset>

      <div className="rounded-lg border border-divider bg-content2/40 p-2.5 text-[10px] text-foreground/60 leading-snug">
        The <strong className="text-foreground/80">Proof of Enrollment</strong> document renders the name,
        institution name/logo, academic year, term, issue date, and expiry date together. Open the
        <em> Letters &amp; Certificates</em> canvas to preview it.
      </div>
    </div>
  );
};

export default VerificationPanel;
