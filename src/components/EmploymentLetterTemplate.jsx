import React, { forwardRef } from 'react';
import SampleWatermark from './SampleWatermark';
import { formatCalendarDate } from '../utils/dateUtils';

const EmploymentLetterTemplate = forwardRef(({ data }, ref) => {
  const dateFmt = data.dateFormat || 'long';
  const letterDateText = formatCalendarDate(data.letterDate, dateFmt);
  const hireDateText = formatCalendarDate(data.hireDate, data.dateFormat || 'us');
  const hrPhone = data.hrPhone || '(555) 010-4500';
  const hrEmail =
    data.hrEmail || `hr@${data.universityDomain || 'sample.example.edu'}`;
  const employmentStatus = data.employmentStatus || 'Full-time Faculty Member';
  const refNo = data.employmentRefNo || `HR-SAMPLE-${data.employeeID || '001'}`;

  return (
    <div
      ref={ref}
      style={{
        width: '595px',
        minHeight: '842px',
        backgroundColor: '#ffffff',
        border: '1px solid #ffffff',
        padding: '0',
        margin: '0',
        fontFamily: 'Times New Roman, serif',
        color: '#000000',
        fontSize: '12px',
        lineHeight: '1.4',
        overflow: 'hidden',
        position: 'relative',
        boxSizing: 'border-box',
      }}
    >
      <SampleWatermark />

      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#ffffff',
          padding: '48px 50px 36px',
          boxSizing: 'border-box',
        }}
      >
        {/* Letterhead */}
        <div
          style={{
            textAlign: 'center',
            marginBottom: '20px',
            paddingBottom: '12px',
            borderBottom: '1px solid #000000',
          }}
        >
          <div
            style={{
              fontSize: '18px',
              fontWeight: 'bold',
              color: '#000000',
              marginBottom: '4px',
              textTransform: 'uppercase',
            }}
          >
            {data.universityName}
          </div>
          <div style={{ fontSize: '11px', color: '#000000', marginBottom: '3px' }}>
            Office of Human Resources (Sample Fixture)
          </div>
          <div style={{ fontSize: '10px', color: '#000000', marginBottom: '4px' }}>
            {data.universityAddress}
          </div>
          <div style={{ fontSize: '9px', color: '#000000' }}>
            Tel: {hrPhone} | Email: {hrEmail}
          </div>
        </div>

        {/* Date and Reference */}
        <div style={{ marginBottom: '16px', fontSize: '10px' }}>
          <div style={{ marginBottom: '4px' }}>
            <strong>Date:</strong> {letterDateText}
          </div>
          <div style={{ marginBottom: '4px' }}>
            <strong>Reference No:</strong> {refNo}
          </div>
          <div style={{ marginBottom: '4px' }}>
            <strong>Employee ID:</strong> {data.employeeID}
          </div>
        </div>

        {/* Salutation */}
        <div style={{ marginBottom: '12px', fontSize: '12px' }}>To Whom It May Concern:</div>

        {/* Subject Line */}
        <div style={{ marginBottom: '14px', textAlign: 'center' }}>
          <div style={{ fontSize: '14px', fontWeight: 'bold', textDecoration: 'underline' }}>
            SAMPLE EMPLOYMENT LETTER FIXTURE
          </div>
        </div>

        {/* Body */}
        <div style={{ marginBottom: '14px', fontSize: '11px' }}>
          This sample fixture indicates that <strong>{data.teacherFullName}</strong> is assigned as a{' '}
          {employmentStatus.toLowerCase()} in this synthetic test record for {data.universityName}.
        </div>

        {/* Employment Details */}
        <div style={{ marginBottom: '14px' }}>
          <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '6px', textAlign: 'center' }}>
            SAMPLE EMPLOYMENT DETAILS
          </div>
          <div style={{ border: '1px solid #000000', fontSize: '10px' }}>
            <div style={{ padding: '4px', borderBottom: '1px solid #000000' }}>
              <strong>Full Name:</strong> {data.teacherFullName}
            </div>
            <div style={{ padding: '4px', borderBottom: '1px solid #000000' }}>
              <strong>Employee ID:</strong> {data.employeeID}
            </div>
            <div style={{ padding: '4px', borderBottom: '1px solid #000000' }}>
              <strong>Position:</strong> {data.position}
            </div>
            <div style={{ padding: '4px', borderBottom: '1px solid #000000' }}>
              <strong>Department:</strong> {data.department}
            </div>
            <div style={{ padding: '4px', borderBottom: '1px solid #000000' }}>
              <strong>College:</strong> {data.college}
            </div>
            <div style={{ padding: '4px', borderBottom: '1px solid #000000' }}>
              <strong>Employment Status:</strong> {employmentStatus}
            </div>
            <div style={{ padding: '4px' }}>
              <strong>Date of Appointment:</strong> {hireDateText}
            </div>
          </div>
        </div>

        {data.customLetterNote && (
          <div style={{ marginBottom: '10px', fontSize: '11px' }}>{data.customLetterNote}</div>
        )}

        <div style={{ marginBottom: '14px', fontSize: '10px', color: '#444444' }}>
          Synthetic test fixture generated for UI and upload-flow testing only. Not an official HR verification record.
        </div>

        {/* Closing */}
        <div style={{ marginBottom: '16px', fontSize: '11px' }}>
          <div>Sincerely,</div>
        </div>

        {/* Signature */}
        <div style={{ marginBottom: '20px' }}>
          <div
            style={{
              borderBottom: '1px solid #000000',
              width: '160px',
              marginBottom: '6px',
              height: '22px',
            }}
          />
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>{data.officials?.hr || 'HR Director (Sample)'}</div>
          <div style={{ fontSize: '10px', marginBottom: '2px' }}>Director, Human Resources (Sample)</div>
          <div style={{ fontSize: '10px' }}>{data.universityName}</div>
        </div>

        {/* Footer */}
        <div
          style={{
            borderTop: '1px solid #000000',
            paddingTop: '8px',
            fontSize: '8px',
            textAlign: 'center',
          }}
        >
          <div style={{ marginBottom: '2px', fontWeight: 'bold' }}>SAMPLE TEST FIXTURE — NOT AN OFFICIAL RECORD</div>
          <div>
            Fictional HR Test Desk: {hrPhone} | Ref: {refNo}
          </div>
        </div>
      </div>
    </div>
  );
});

EmploymentLetterTemplate.displayName = 'EmploymentLetterTemplate';

export default EmploymentLetterTemplate;
