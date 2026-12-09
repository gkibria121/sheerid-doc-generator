import React, { forwardRef } from 'react';
import SmartImage from './SmartImage';
import SampleWatermark from './SampleWatermark';
import { formatCalendarDate } from '../utils/dateUtils';

const DetailRow = ({ label, value, mono = false, emphasize = false }) => (
  <tr>
    <td
      style={{
        padding: '9px 14px',
        borderBottom: '1px solid #e2e8f0',
        width: '38%',
        color: '#475569',
        fontWeight: 600,
        fontSize: '13px',
        verticalAlign: 'top',
      }}
    >
      {label}
    </td>
    <td
      style={{
        padding: '9px 14px',
        borderBottom: '1px solid #e2e8f0',
        color: '#0f172a',
        fontSize: emphasize ? '15px' : '13px',
        fontWeight: emphasize ? 700 : 400,
        fontFamily: mono ? 'Courier New, monospace' : 'inherit',
        verticalAlign: 'top',
      }}
    >
      {value || '—'}
    </td>
  </tr>
);

const ProofOfEnrollmentTemplate = forwardRef(({ data }, ref) => {
  const dateFmt = data.dateFormat || 'long';
  const issueDateText = formatCalendarDate(data.issueDate, dateFmt) || '—';
  const validThroughText = formatCalendarDate(data.cardValidDate, dateFmt) || '—';
  const academicYear = data.currentAcademicYear || '—';
  const term = data.term || '—';
  const enrollmentStatus = data.enrollmentStatus || 'full-time';
  const academicStanding = data.academicStanding || 'Good Standing';
  const institutionLabel = [data.universityName, data.universityAbbr ? `(${data.universityAbbr})` : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={ref}
      style={{
        fontFamily: 'Arial, sans-serif',
        lineHeight: 1.6,
        padding: '62px 50px 50px',
        color: '#1e293b',
        backgroundColor: 'white',
        width: '800px',
        minHeight: '1000px',
        boxSizing: 'border-box',
        position: 'relative',
      }}
    >
      <SampleWatermark />

      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          marginBottom: '26px',
          borderBottom: '3px solid #0f172a',
          paddingBottom: '20px',
        }}
      >
        <SmartImage
          src={data.universityLogo}
          fallbackSrc={data.universityLogoFallback || null}
          fallbackElement={
            <div
              style={{
                width: '76px',
                height: '76px',
                flexShrink: 0,
                backgroundColor: '#0f172a',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 800,
                fontSize: '18px',
                letterSpacing: '1px',
              }}
            >
              {data.universityAbbr || 'SMP'}
            </div>
          }
          alt="Institution logo"
          style={{
            width: '76px',
            height: '76px',
            flexShrink: 0,
            objectFit: 'contain',
            display: 'block',
          }}
        />
        <div style={{ minWidth: 0 }}>
          <h1 style={{ fontSize: '24px', fontWeight: 800, margin: 0, color: '#0f172a', lineHeight: 1.2 }}>
            {data.universityName || 'Sample University'}
          </h1>
          <div style={{ fontSize: '13px', color: '#475569', marginTop: '2px' }}>
            {data.universityAbbr ? `${data.universityAbbr} · ` : ''}
            Office of the University Registrar (Sample Fixture)
          </div>
          <div style={{ fontSize: '11px', color: '#64748b' }}>
            {data.universityAddress || '1420 Sample Pkwy, Mapleton, WI 53000'}
          </div>
        </div>
      </div>

      {/* Title */}
      <div style={{ textAlign: 'center', margin: '30px 0 26px' }}>
        <h2
          style={{
            fontSize: '22px',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
            margin: 0,
            color: '#0f172a',
          }}
        >
          Proof of Enrollment
        </h2>
        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px' }}>
          Current enrolment verification summary · Sample fixture
        </div>
      </div>

      {/* Verification details table */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          border: '1px solid #cbd5e1',
          borderRadius: '8px',
          overflow: 'hidden',
          marginBottom: '28px',
          backgroundColor: '#f8fafc',
        }}
      >
        <tbody>
          <DetailRow label="Full Name" value={data.studentName} emphasize />
          <DetailRow label="Student ID" value={data.studentID} mono />
          <DetailRow label="Institution" value={institutionLabel} />
          <DetailRow label="Current Academic Year" value={academicYear} mono />
          <DetailRow label="Current Term" value={term} />
          <DetailRow label="Enrollment Status" value={enrollmentStatus} />
          <DetailRow label="Academic Standing" value={academicStanding} />
          <DetailRow label="Date Issued" value={issueDateText} />
          <DetailRow label="Valid Through (Expiry)" value={validThroughText} />
        </tbody>
      </table>

      {/* Body */}
      <div style={{ fontSize: '14px', lineHeight: 1.9, textAlign: 'justify', marginBottom: '30px' }}>
        <p style={{ marginTop: 0, marginBottom: '16px' }}>To Whom It May Concern:</p>
        <p style={{ marginTop: 0, marginBottom: '16px' }}>
          This sample fixture certifies that <strong>{data.studentName || 'Sample Student'}</strong> (Student ID:{' '}
          <strong>{data.studentID || 'TEST-000-0000'}</strong>) is recorded as a{' '}
          <strong>{enrollmentStatus}</strong> student at <strong>{data.universityName || 'Sample University'}</strong>{' '}
          for the <strong>{academicYear}</strong> academic year, <strong>{term}</strong> term.
        </p>
        <p style={{ marginTop: 0, marginBottom: '16px' }}>
          The record is assigned to a <strong>{data.program || 'Sample Program'}</strong> in{' '}
          <strong>{data.major || 'Sample Major'}</strong> within {data.college || 'Sample College'} and is
          expected to graduate in {data.anticipatedGraduation ? String(data.anticipatedGraduation).replace('-', '/') : 'May 2030'}.
        </p>

        {data.customLetterNote && <p style={{ marginTop: '16px' }}>{data.customLetterNote}</p>}

        <p style={{ marginTop: '18px', fontSize: '12px', color: '#64748b' }}>
          Synthetic test fixture generated for UI and upload-flow testing only. Not an official institutional
          record and not valid for real identity verification.
        </p>
      </div>

      {/* Footer */}
      <div
        style={{
          marginTop: '40px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '24px',
        }}
      >
        <div>
          <div style={{ borderBottom: '1px solid #0f172a', width: '250px', marginBottom: '8px' }} />
          <div style={{ fontWeight: 700, fontSize: '13px' }}>
            {data.officials?.registrar || 'Marcus Sterling (Sample)'}
          </div>
          <div style={{ fontSize: '12px', color: '#64748b' }}>University Registrar (Sample)</div>
        </div>
        <div style={{ textAlign: 'right', fontSize: '11px', color: '#64748b', maxWidth: '240px' }}>
          Issued {issueDateText}
          <br />
          Valid through {validThroughText}
        </div>
      </div>
    </div>
  );
});

ProofOfEnrollmentTemplate.displayName = 'ProofOfEnrollmentTemplate';

export default ProofOfEnrollmentTemplate;
