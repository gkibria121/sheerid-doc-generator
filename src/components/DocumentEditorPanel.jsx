import React, { useId } from 'react';
import { Button, Divider } from '@heroui/react';
import {
  DATE_FORMAT_OPTIONS,
  addCalendarDays,
  addCalendarYears,
  buildFacultyDatePreset,
  buildSemesterDatePreset,
  formatCalendarDate,
  formatYearMonth,
  getTodayIso,
  toIsoDateString,
  toIsoYearMonthString,
} from '../utils/dateUtils';
import { buildTuitionSummary } from '../utils/dataGenerator';
import { CURRENCY_OPTIONS, formatMoney } from '../utils/currency';

const inputClasses =
  'w-full h-9 px-2.5 rounded-lg border border-divider bg-content2/40 text-xs text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-1';

const CalendarDateField = ({
  label,
  name,
  value,
  dateFormat,
  helperText,
  quickActionLabel,
  onQuickAction,
  onChange,
}) => {
  const id = useId();
  const helpId = `${id}-help`;
  const isoVal = toIsoDateString(value);
  const formattedPreview = formatCalendarDate(value, dateFormat || 'us');

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[11px] font-semibold text-foreground/85">
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          {formattedPreview && (
            <span className="text-[10px] font-mono text-foreground/55">{formattedPreview}</span>
          )}
          {quickActionLabel && onQuickAction && (
            <button
              type="button"
              onClick={onQuickAction}
              className="px-1.5 py-0.5 rounded bg-primary/15 hover:bg-primary/25 text-primary text-[10px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              {quickActionLabel}
            </button>
          )}
        </div>
      </div>
      <input
        id={id}
        type="date"
        name={name}
        value={isoVal}
        onChange={(e) => onChange(name, e.target.value)}
        aria-describedby={helperText ? helpId : undefined}
        className={`${inputClasses} font-mono`}
      />
      {helperText && (
        <span id={helpId} className="text-[10px] text-foreground/55">
          {helperText}
        </span>
      )}
    </div>
  );
};

const YearMonthField = ({ label, name, value, helperText, onChange }) => {
  const id = useId();
  const helpId = `${id}-help`;
  const isoVal = toIsoYearMonthString(value);
  const formattedPreview = formatYearMonth(value);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[11px] font-semibold text-foreground/85">
          {label}
        </label>
        {formattedPreview && (
          <span className="text-[10px] font-mono text-foreground/55">{formattedPreview}</span>
        )}
      </div>
      <input
        id={id}
        type="month"
        name={name}
        value={isoVal}
        onChange={(e) => onChange(name, e.target.value)}
        aria-describedby={helperText ? helpId : undefined}
        className={`${inputClasses} font-mono`}
      />
      {helperText && (
        <span id={helpId} className="text-[10px] text-foreground/55">
          {helperText}
        </span>
      )}
    </div>
  );
};

const TextField = ({
  label,
  name,
  value,
  onChange,
  helperText,
  placeholder,
  isIdentifier = false,
  inputMode,
}) => {
  const id = useId();
  const helpId = `${id}-help`;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[11px] font-semibold text-foreground/85">
        {label}
      </label>
      <input
        id={id}
        type="text"
        name={name}
        value={value ?? ''}
        placeholder={placeholder}
        inputMode={inputMode}
        autoCorrect={isIdentifier ? 'off' : undefined}
        autoCapitalize={isIdentifier ? 'none' : undefined}
        spellCheck={isIdentifier ? false : undefined}
        aria-describedby={helperText ? helpId : undefined}
        onChange={(e) => onChange(name, e.target.value)}
        className={`${inputClasses} ${isIdentifier ? 'font-mono' : ''}`}
      />
      {helperText && (
        <span id={helpId} className="text-[10px] text-foreground/55">
          {helperText}
        </span>
      )}
    </div>
  );
};

const DocumentEditorPanel = ({
  formData,
  userMode,
  activeCanvas,
  onSwitchCanvas,
  onPatchFormData,
  onShowToast,
}) => {
  const formatRadioGroupName = useId();
  const noteTextareaId = useId();
  const dateFormat = formData.dateFormat || 'us';
  const currency = formData.currency || 'USD';

  const setField = (field, value) => {
    onPatchFormData((prev) => ({ ...prev, [field]: value }));
  };

  const setOfficial = (roleKey, value) => {
    onPatchFormData((prev) => ({
      ...prev,
      officials: {
        ...(prev.officials || {}),
        [roleKey]: value,
      },
    }));
  };

  const handleBaseTuitionChange = (_name, rawVal) => {
    const cleaned = rawVal.replace(/[^0-9.]/g, '');
    const numeric = cleaned === '' ? 0 : parseFloat(cleaned);
    if (Number.isNaN(numeric)) return;
    onPatchFormData((prev) => ({
      ...prev,
      tuition: buildTuitionSummary(
        numeric,
        prev.tuition?.differentialAmount ?? 975,
        prev.tuition?.fees || {}
      ),
    }));
  };

  const handleBaseSalaryChange = (_name, rawVal) => {
    const cleaned = rawVal.replace(/[^0-9.]/g, '');
    const numeric = cleaned === '' ? 0 : parseFloat(cleaned);
    if (Number.isNaN(numeric)) return;
    onPatchFormData((prev) => ({
      ...prev,
      baseSalary: numeric,
      salaryFormatted: formatMoney(numeric, prev.currency || 'USD'),
    }));
  };

  const handleSubjectsChange = (_name, rawVal) => {
    const items = rawVal
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onPatchFormData((prev) => ({
      ...prev,
      subjects: items.length > 0 ? items : ['Sample Subject'],
    }));
  };

  const handleSyncStudentToday = () => {
    const today = getTodayIso();
    onPatchFormData((prev) => ({
      ...prev,
      issueDate: today,
      statementDate: today,
      dueDate: addCalendarDays(today, 21),
      admissionDate: addCalendarDays(today, -30),
    }));
    onShowToast?.('Synced student document dates to today');
  };

  const handleApplySemesterPreset = () => {
    const preset = buildSemesterDatePreset(getTodayIso());
    onPatchFormData((prev) => ({
      ...prev,
      ...preset,
    }));
    onShowToast?.(`Applied ${preset.term} / ${preset.nextTerm} date preset`);
  };

  const handleSyncFacultyToday = () => {
    const today = getTodayIso();
    onPatchFormData((prev) => ({
      ...prev,
      letterDate: today,
      payPeriodStart: addCalendarDays(today, -14),
      payPeriodEnd: today,
    }));
    onShowToast?.('Synced faculty letter and pay period to today');
  };

  const handleApplyFacultyPreset = () => {
    const preset = buildFacultyDatePreset(getTodayIso());
    onPatchFormData((prev) => ({
      ...prev,
      ...preset,
    }));
    onShowToast?.('Applied faculty date preset');
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header & Canvas Jump */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-primary">
            {userMode === 'student' ? 'Academic Docs & Letters' : 'Faculty Docs & Letters'}
          </h3>
          <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-danger/15 text-danger border border-danger/30">
            Sample Mode
          </span>
        </div>
        <p className="text-[11px] text-foreground/65 leading-snug">
          Edit dates, terms, and details across all watermarked sample documents and letters.
        </p>

        {/* Quick canvas switcher shortcuts so user can inspect the docs they're editing */}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onSwitchCanvas?.('main')}
            className={`py-1.5 px-2 rounded-md border text-[11px] font-semibold transition-colors ${
              activeCanvas === 'main'
                ? 'border-primary bg-primary/15 text-primary'
                : 'border-divider bg-content2/40 text-foreground/75 hover:border-foreground/30'
            }`}
          >
            {userMode === 'student' ? 'View Academic Docs (3)' : 'View Faculty Docs (3)'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchCanvas?.(userMode === 'student' ? 'extra' : 'card')}
            className={`py-1.5 px-2 rounded-md border text-[11px] font-semibold transition-colors ${
              (userMode === 'student' && activeCanvas === 'extra') ||
              (userMode === 'teacher' && activeCanvas === 'card')
                ? 'border-primary bg-primary/15 text-primary'
                : 'border-divider bg-content2/40 text-foreground/75 hover:border-foreground/30'
            }`}
          >
            {userMode === 'student' ? 'View Letters (3)' : 'View Faculty ID'}
          </button>
        </div>
      </div>

      {/* Quick Date Presets */}
      <fieldset className="bg-content2/40 p-2.5 rounded-lg border border-divider flex flex-col gap-2">
        <legend className="text-[11px] font-bold uppercase tracking-wider text-foreground/70 px-1">
          Quick Date Presets
        </legend>
        {userMode === 'student' ? (
          <div className="grid grid-cols-2 gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="flat"
              color="primary"
              className="text-[11px] h-8"
              onClick={handleSyncStudentToday}
            >
              Sync to Today
            </Button>
            <Button
              type="button"
              size="sm"
              variant="flat"
              color="secondary"
              className="text-[11px] h-8"
              onClick={handleApplySemesterPreset}
            >
              Current Semester
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="flat"
              color="primary"
              className="text-[11px] h-8"
              onClick={handleSyncFacultyToday}
            >
              Sync to Today
            </Button>
            <Button
              type="button"
              size="sm"
              variant="flat"
              color="secondary"
              className="text-[11px] h-8"
              onClick={handleApplyFacultyPreset}
            >
              Full Date Preset
            </Button>
          </div>
        )}
      </fieldset>

      {/* Date Display Format (3 options -> visible radio buttons per forms guidance) */}
      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-[11px] font-bold uppercase tracking-wider text-foreground/70 mb-1">
          Date Display Format
        </legend>
        <div className="grid grid-cols-1 gap-1.5">
          {DATE_FORMAT_OPTIONS.map((opt) => {
            const radioId = `${formatRadioGroupName}-${opt.id}`;
            const checked = dateFormat === opt.id;
            return (
              <label
                key={opt.id}
                htmlFor={radioId}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border text-xs cursor-pointer transition-colors ${
                  checked
                    ? 'border-primary bg-primary/15 text-foreground'
                    : 'border-divider bg-content2/35 text-foreground/75 hover:border-foreground/30'
                }`}
              >
                <span className="flex items-center gap-2">
                  <input
                    id={radioId}
                    type="radio"
                    name={formatRadioGroupName}
                    value={opt.id}
                    checked={checked}
                    onChange={() => setField('dateFormat', opt.id)}
                    className="accent-primary"
                  />
                  <span className="font-semibold">{opt.label}</span>
                </span>
                <span className="text-[10px] font-mono text-foreground/55">{opt.example}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Document Currency */}
      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-[11px] font-bold uppercase tracking-wider text-foreground/70 mb-1">
          Document Currency
        </legend>
        <select
          value={formData.currency || 'USD'}
          onChange={(e) => setField('currency', e.target.value)}
          className={`${inputClasses} cursor-pointer`}
        >
          {CURRENCY_OPTIONS.map((currency) => (
            <option key={currency.code} value={currency.code}>
              {currency.label} ({currency.symbol})
            </option>
          ))}
        </select>
        <span className="text-[10px] text-foreground/55">
          Applies to tuition and salary documents. Converted with indicative sample rates; stored amounts stay in USD.
        </span>
      </fieldset>

      <Divider />

      {/* ================= STUDENT MODE FIELDS ================= */}
      {userMode === 'student' ? (
        <>
          <fieldset className="flex flex-col gap-3">
            <legend className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1">
              Document &amp; Letter Dates
            </legend>

            <CalendarDateField
              label="Document Issue Date"
              name="issueDate"
              value={formData.issueDate}
              dateFormat={dateFormat}
              helperText="Shown on Transcript, Course Schedule, and Enrollment Certificate."
              quickActionLabel="Today"
              onQuickAction={() => setField('issueDate', getTodayIso())}
              onChange={setField}
            />

            <CalendarDateField
              label="Tuition Statement Date"
              name="statementDate"
              value={formData.statementDate}
              dateFormat={dateFormat}
              helperText="Shown on Tuition Statement header & payment line."
              quickActionLabel="Today"
              onQuickAction={() => setField('statementDate', getTodayIso())}
              onChange={setField}
            />

            <CalendarDateField
              label="Payment Due Date"
              name="dueDate"
              value={formData.dueDate}
              dateFormat={dateFormat}
              helperText="Shown on Tuition Statement."
              quickActionLabel="+21d"
              onQuickAction={() => setField('dueDate', addCalendarDays(formData.statementDate || getTodayIso(), 21))}
              onChange={setField}
            />

            <CalendarDateField
              label="Admission Letter Date"
              name="admissionDate"
              value={formData.admissionDate}
              dateFormat={dateFormat}
              helperText="Date header on the Admission Letter."
              quickActionLabel="Today"
              onQuickAction={() => setField('admissionDate', getTodayIso())}
              onChange={setField}
            />

            <div className="grid grid-cols-2 gap-2">
              <YearMonthField
                label="Program Start"
                name="commencementMonth"
                value={formData.commencementMonth}
                helperText="Admission Letter"
                onChange={setField}
              />
              <YearMonthField
                label="Expected Grad"
                name="anticipatedGraduation"
                value={formData.anticipatedGraduation}
                helperText="Enrollment Cert"
                onChange={setField}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-divider/60">
              <CalendarDateField
                label="ID Issue Date"
                name="cardIssueDate"
                value={formData.cardIssueDate}
                dateFormat={dateFormat}
                onChange={setField}
              />
              <CalendarDateField
                label="ID Valid Until"
                name="cardValidDate"
                value={formData.cardValidDate}
                dateFormat={dateFormat}
                quickActionLabel="+4y"
                onQuickAction={() =>
                  setField('cardValidDate', addCalendarYears(formData.cardIssueDate || getTodayIso(), 4))
                }
                onChange={setField}
              />
            </div>
          </fieldset>

          <Divider />

          <fieldset className="flex flex-col gap-3">
            <legend className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1">
              Academic Terms &amp; Letter Fields
            </legend>

            <div className="grid grid-cols-2 gap-2">
              <TextField
                label="Current Term"
                name="term"
                value={formData.term}
                placeholder="e.g. Fall 2026"
                onChange={setField}
              />
              <TextField
                label="Next Term"
                name="nextTerm"
                value={formData.nextTerm}
                placeholder="e.g. Spring 2027"
                onChange={setField}
              />
            </div>

            <TextField
              label="Degree / Program"
              name="program"
              value={formData.program}
              placeholder="e.g. Bachelor of Science"
              onChange={setField}
            />

            <div className="grid grid-cols-2 gap-2">
              <TextField
                label="Academic Standing"
                name="academicStanding"
                value={formData.academicStanding}
                placeholder="Good Standing"
                onChange={setField}
              />
              <TextField
                label="Enrollment Status"
                name="enrollmentStatus"
                value={formData.enrollmentStatus}
                placeholder="full-time"
                onChange={setField}
              />
            </div>

            <TextField
              label="Reference / ID No (Admission Letter)"
              name="passportNumber"
              value={formData.passportNumber}
              isIdentifier
              onChange={setField}
            />

            <TextField
              label="Institution Address"
              name="universityAddress"
              value={formData.universityAddress}
              onChange={setField}
            />
          </fieldset>

          <Divider />

          <fieldset className="flex flex-col gap-3">
            <legend className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1">
              Signatories, Tuition &amp; Custom Note
            </legend>

            <TextField
              label="Dean of Admissions"
              name="dean"
              value={formData.officials?.dean || ''}
              onChange={(_name, val) => setOfficial('dean', val)}
            />

            <TextField
              label="University Registrar"
              name="registrar"
              value={formData.officials?.registrar || ''}
              onChange={(_name, val) => setOfficial('registrar', val)}
            />

            <TextField
              label="Base Tuition (USD)"
              name="baseTuition"
              value={String(formData.tuition?.baseAmount ?? 9650)}
              inputMode="decimal"
              helperText={`Recalculated total: ${formatMoney(formData.tuition?.totalAmount ?? 0, currency)}`}
              onChange={handleBaseTuitionChange}
            />

            <div className="flex flex-col gap-1">
              <label htmlFor={noteTextareaId} className="text-[11px] font-semibold text-foreground/85">
                Custom Note on Letters (Optional)
              </label>
              <textarea
                id={noteTextareaId}
                name="customLetterNote"
                rows={3}
                value={formData.customLetterNote || ''}
                placeholder="Optional extra paragraph displayed on Admission Letter & Enrollment Cert..."
                onChange={(e) => setField('customLetterNote', e.target.value)}
                className="w-full rounded-lg border border-divider bg-content2/40 px-2.5 py-2 text-xs text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              />
            </div>
          </fieldset>
        </>
      ) : (
        /* ================= FACULTY / STAFF MODE FIELDS ================= */
        <>
          <fieldset className="flex flex-col gap-3">
            <legend className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1">
              Faculty Document &amp; Letter Dates
            </legend>

            <CalendarDateField
              label="Employment Letter Date"
              name="letterDate"
              value={formData.letterDate}
              dateFormat={dateFormat}
              helperText="Date header on the Employment Letter."
              quickActionLabel="Today"
              onQuickAction={() => setField('letterDate', getTodayIso())}
              onChange={setField}
            />

            <CalendarDateField
              label="Date of Appointment / Hire Date"
              name="hireDate"
              value={formData.hireDate}
              dateFormat={dateFormat}
              helperText="Shown in Employment Letter details table."
              onChange={setField}
            />

            <CalendarDateField
              label="Certification Date"
              name="certificationDate"
              value={formData.certificationDate}
              dateFormat={dateFormat}
              helperText="Shown on Teaching Certificate."
              onChange={setField}
            />

            <div className="grid grid-cols-2 gap-2">
              <CalendarDateField
                label="Pay Period Start"
                name="payPeriodStart"
                value={formData.payPeriodStart}
                dateFormat={dateFormat}
                onChange={setField}
              />
              <CalendarDateField
                label="Pay Period End"
                name="payPeriodEnd"
                value={formData.payPeriodEnd}
                dateFormat={dateFormat}
                quickActionLabel="+14d"
                onQuickAction={() =>
                  setField('payPeriodEnd', addCalendarDays(formData.payPeriodStart || getTodayIso(), 14))
                }
                onChange={setField}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-divider/60">
              <CalendarDateField
                label="ID Issue Date"
                name="idIssueDate"
                value={formData.idIssueDate}
                dateFormat={dateFormat}
                onChange={setField}
              />
              <CalendarDateField
                label="ID Valid Until"
                name="idValidDate"
                value={formData.idValidDate}
                dateFormat={dateFormat}
                quickActionLabel="+4y"
                onQuickAction={() =>
                  setField('idValidDate', addCalendarYears(formData.idIssueDate || getTodayIso(), 4))
                }
                onChange={setField}
              />
            </div>
          </fieldset>

          <Divider />

          <fieldset className="flex flex-col gap-3">
            <legend className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1">
              Employment, Payroll &amp; Certificate Details
            </legend>

            <div className="grid grid-cols-2 gap-2">
              <TextField
                label="Employment Ref No"
                name="employmentRefNo"
                value={formData.employmentRefNo}
                isIdentifier
                onChange={setField}
              />
              <TextField
                label="Certificate Ref No"
                name="certificateNo"
                value={formData.certificateNo}
                isIdentifier
                onChange={setField}
              />
            </div>

            <TextField
              label="Employment Status"
              name="employmentStatus"
              value={formData.employmentStatus}
              onChange={setField}
            />

            <TextField
              label="College / School"
              name="college"
              value={formData.college}
              onChange={setField}
            />

            <TextField
              label="Annual Base Salary (USD)"
              name="baseSalary"
              value={String(formData.baseSalary ?? 84000)}
              inputMode="decimal"
              helperText={`Annual base: ${formatMoney(formData.baseSalary ?? 0, currency)} — updates gross, deductions, and net pay on Salary Statement.`}
              onChange={handleBaseSalaryChange}
            />

            <TextField
              label="Specializations (comma-separated)"
              name="subjects"
              value={Array.isArray(formData.subjects) ? formData.subjects.join(', ') : ''}
              helperText="Displayed on Teaching Certificate."
              onChange={handleSubjectsChange}
            />

            <TextField
              label="Institution Address"
              name="universityAddress"
              value={formData.universityAddress}
              onChange={setField}
            />
          </fieldset>

          <Divider />

          <fieldset className="flex flex-col gap-3">
            <legend className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1">
              Signatories &amp; Custom Note
            </legend>

            <TextField
              label="HR Director"
              name="hr"
              value={formData.officials?.hr || ''}
              onChange={(_name, val) => setOfficial('hr', val)}
            />

            <TextField
              label="Dean of Faculty"
              name="dean"
              value={formData.officials?.dean || ''}
              onChange={(_name, val) => setOfficial('dean', val)}
            />

            <TextField
              label="Principal / President"
              name="principal"
              value={formData.officials?.principal || ''}
              onChange={(_name, val) => setOfficial('principal', val)}
            />

            <div className="flex flex-col gap-1">
              <label htmlFor={noteTextareaId} className="text-[11px] font-semibold text-foreground/85">
                Custom Note on Employment Letter (Optional)
              </label>
              <textarea
                id={noteTextareaId}
                name="customLetterNote"
                rows={3}
                value={formData.customLetterNote || ''}
                placeholder="Optional extra paragraph displayed on Employment Letter..."
                onChange={(e) => setField('customLetterNote', e.target.value)}
                className="w-full rounded-lg border border-divider bg-content2/40 px-2.5 py-2 text-xs text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              />
            </div>
          </fieldset>
        </>
      )}
    </div>
  );
};

export default DocumentEditorPanel;
