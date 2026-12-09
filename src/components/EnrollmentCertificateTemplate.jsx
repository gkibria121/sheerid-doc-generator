import React, { forwardRef } from 'react';
import SmartImage from './SmartImage';
import SampleWatermark from './SampleWatermark';
import { formatCalendarDate, formatYearMonth } from '../utils/dateUtils';

const EnrollmentCertificateTemplate = forwardRef(({ data }, ref) => {
  const dateFmt = data.dateFormat || 'long';
  const issueDateText = formatCalendarDate(data.issueDate, dateFmt);
  const graduationText = formatYearMonth(data.anticipatedGraduation) || 'May 2030';
  const academicStanding = data.academicStanding || 'Good Standing';
  const enrollmentStatus = data.enrollmentStatus || 'full-time';

  return (
    <div
      ref={ref}
      style={{
        fontFamily: 'Arial, sans-serif',
        lineHeight: 1.6,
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
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          marginBottom: '36px',
          borderBottom: '2px solid #333',
          paddingBottom: '20px',
        }}
      >
        <SmartImage
          src={data.universityLogo}
          fallbackSrc={data.universityLogoFallback || null}
          fallbackElement={
            <div
              style={{
                width: '70px',
                height: '70px',
                marginRight: '20px',
                backgroundColor: '#333',
                borderRadius: '5px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
              }}
            >
              LOGO
            </div>
          }
          alt="Logo"
          style={{
            width: '70px',
            height: '70px',
            marginRight: '20px',
            objectFit: 'contain',
            display: 'block',
          }}
        />
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0', color: '#333' }}>{data.universityName}</h1>
          <div style={{ fontSize: '14px', color: '#666' }}>Office of the University Registrar (Sample Fixture)</div>
          <div style={{ fontSize: '12px', color: '#888' }}>
            {data.universityAddress || '1420 Sample Pkwy, Mapleton, WI 53000'}
          </div>
        </div>
      </div>

      <div style={{ textAlign: 'center', margin: '42px 0' }}>
        <h2
          style={{
            fontSize: '22px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            textDecoration: 'underline',
            letterSpacing: '1px',
          }}
        >
          Sample Certificate of Enrollment
        </h2>
      </div>

      <div style={{ fontSize: '14px', textAlign: 'right', marginBottom: '36px' }}>
        <strong>Date Issued:</strong> {issueDateText}
      </div>

      {/* Body */}
      <div style={{ fontSize: '16px', lineHeight: '2', textAlign: 'justify', marginBottom: '52px' }}>
        <p style={{ marginBottom: '26px' }}>To Whom It May Concern:</p>

        <p>
          This sample certificate indicates that <strong>{data.studentName}</strong> (Student ID:{' '}
          <strong>{data.studentID}</strong>) is listed as a <strong>{enrollmentStatus}</strong> student in this test
          record for {data.universityName}.
        </p>

        <p>
          The student profile is assigned to a <strong>{data.program}</strong> in <strong>{data.major}</strong> within{' '}
          {data.college}, registered for the <strong>{data.term}</strong> academic term
          {data.currentAcademicYear ? (
            <>
              {' '}of the <strong>{data.currentAcademicYear}</strong> academic year
            </>
          ) : null}
          .
        </p>

        <p>
          <strong>Anticipated Graduation Date:</strong> {graduationText}
          <br />
          <strong>Academic Standing:</strong> {academicStanding}
        </p>

        {data.customLetterNote && <p style={{ marginTop: '20px' }}>{data.customLetterNote}</p>}

        <p style={{ marginTop: '26px', fontSize: '14px', color: '#555' }}>
          Synthetic test fixture generated for UI and upload-flow testing only. Not an official institutional record.
        </p>
      </div>

      {/* Footer */}
      <div style={{ marginTop: '64px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ borderBottom: '1px solid #333', width: '250px', marginBottom: '10px' }} />
          <div style={{ fontWeight: 'bold' }}>{data.officials ? data.officials.registrar : 'Registrar (Sample)'}</div>
          <div style={{ fontSize: '14px', color: '#666' }}>University Registrar (Sample)</div>
        </div>

        <div style={{ textAlign: 'right', fontSize: '12px', color: '#888', maxWidth: '220px' }}>
          <em>Sample test document — fictional institution data with no official validity.</em>
        </div>
      </div>
    </div>
  );
});

EnrollmentCertificateTemplate.displayName = 'EnrollmentCertificateTemplate';

export default EnrollmentCertificateTemplate;
