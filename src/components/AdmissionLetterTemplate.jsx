import React, { forwardRef } from 'react';
import SmartImage from './SmartImage';
import SampleWatermark from './SampleWatermark';
import { formatCalendarDate, formatYearMonth } from '../utils/dateUtils';

const AdmissionLetterTemplate = forwardRef(({ data }, ref) => {
  const dateFmt = data.dateFormat || 'long';
  const admissionDateText = formatCalendarDate(data.admissionDate || data.issueDate, dateFmt);
  const commencementText = formatYearMonth(data.commencementMonth) || 'August 2026';

  return (
    <div
      ref={ref}
      style={{
        fontFamily: "'Times New Roman', Times, serif",
        lineHeight: 1.8,
        padding: '62px 50px 50px',
        color: '#333',
        backgroundColor: 'white',
        width: '800px',
        minHeight: '1000px',
        boxSizing: 'border-box',
        position: 'relative',
      }}
    >
      <SampleWatermark />

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <SmartImage
          src={data.universityLogo}
          fallbackSrc={data.universityLogoFallback || null}
          fallbackElement={
            <div
              style={{
                width: '80px',
                height: '80px',
                margin: '0 auto 15px',
                backgroundColor: '#1a365d',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '14px',
                lineHeight: 1.2,
              }}
            >
              {data.universityAbbr || 'SMP'}
              <br />
              DEMO
            </div>
          }
          alt="Logo"
          style={{
            width: '80px',
            height: '80px',
            margin: '0 auto 15px',
            objectFit: 'contain',
            display: 'block',
          }}
        />
        <h1
          style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#1a365d',
            margin: '0',
            textTransform: 'uppercase',
            letterSpacing: '2px',
          }}
        >
          {data.universityName}
        </h1>
        <div style={{ fontSize: '16px', color: '#666', marginTop: '5px', fontStyle: 'italic' }}>
          Office of Admissions (Sample Fixture)
        </div>
      </div>

      <div
        style={{
          textAlign: 'center',
          margin: '32px 0',
          borderTop: '2px solid #eee',
          borderBottom: '2px solid #eee',
          padding: '18px 0',
        }}
      >
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1a365d', margin: 0, letterSpacing: '1px' }}>
          SAMPLE LETTER OF ADMISSION
        </h2>
      </div>

      {/* Body */}
      <div style={{ fontSize: '16px', textAlign: 'justify', marginBottom: '36px' }}>
        <p style={{ marginBottom: '18px' }}>
          <strong>Date:</strong> {admissionDateText}
        </p>
        <p style={{ marginBottom: '18px' }}>
          <strong>Dear {data.studentName},</strong>
        </p>
        <p style={{ marginBottom: '18px', textIndent: '2em' }}>
          We are pleased to inform you that you have been admitted to <strong>{data.universityName}</strong> for the{' '}
          <strong>{data.term}</strong> semester. The Admissions Committee reviewed your sample application profile for
          this test fixture.
        </p>

        <div style={{ backgroundColor: '#f8f9fa', padding: '22px', margin: '26px 0', borderLeft: '4px solid #1a365d' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              <tr>
                <td style={{ padding: '7px 0', fontWeight: 'bold', width: '160px', color: '#555' }}>Student ID:</td>
                <td>{data.studentID}</td>
              </tr>
              <tr>
                <td style={{ padding: '7px 0', fontWeight: 'bold', color: '#555' }}>Reference / ID No:</td>
                <td>{data.passportNumber}</td>
              </tr>
              <tr>
                <td style={{ padding: '7px 0', fontWeight: 'bold', color: '#555' }}>Program:</td>
                <td>{data.program}</td>
              </tr>
              <tr>
                <td style={{ padding: '7px 0', fontWeight: 'bold', color: '#555' }}>Major:</td>
                <td>{data.major}</td>
              </tr>
              <tr>
                <td style={{ padding: '7px 0', fontWeight: 'bold', color: '#555' }}>College:</td>
                <td>{data.college}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p style={{ marginBottom: '18px', textIndent: '2em' }}>
          Your program is expected to commence in <strong>{commencementText}</strong>. Please follow the onboarding
          checklist provided by the Student Affairs Office prior to the start of classes.
        </p>

        {data.customLetterNote && (
          <p style={{ marginBottom: '18px', textIndent: '2em' }}>{data.customLetterNote}</p>
        )}

        <p style={{ marginBottom: '18px' }}>
          This mock letter is generated using synthetic placeholder data for UI and upload-flow testing only.
        </p>
      </div>

      {/* Footer / Signature */}
      <div style={{ marginTop: '64px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ borderBottom: '1px solid #000', width: '210px', height: '36px', marginBottom: '10px' }} />
          <div style={{ fontWeight: 'bold' }}>{data.officials ? data.officials.dean : 'Dean Name (Sample)'}</div>
          <div style={{ fontSize: '14px', color: '#666' }}>Dean of Admissions (Sample)</div>
        </div>

        <div
          style={{
            width: '124px',
            height: '124px',
            border: '4px dashed #bf2d2d',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#bf2d2d',
            fontWeight: 'bold',
            fontSize: '12px',
            transform: 'rotate(-15deg)',
            opacity: 0.8,
            textAlign: 'center',
            lineHeight: 1.3,
          }}
        >
          SAMPLE
          <br />
          TEST FIXTURE
        </div>
      </div>
    </div>
  );
});

AdmissionLetterTemplate.displayName = 'AdmissionLetterTemplate';

export default AdmissionLetterTemplate;
