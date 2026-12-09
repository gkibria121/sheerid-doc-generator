import React, { forwardRef } from 'react';
import SampleWatermark from './SampleWatermark';
import { formatCalendarDate } from '../utils/dateUtils';

const TeachingCertificateTemplate = forwardRef(({ data }, ref) => {
  const certDateText = formatCalendarDate(data.certificationDate, data.dateFormat || 'long');
  const certNo = data.certificateNo || `TC-SAMPLE-${data.employeeID || '001'}`;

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
          padding: '54px 50px 40px',
          boxSizing: 'border-box',
        }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#000000', marginBottom: '5px' }}>
            {data.universityName}
          </div>
          <div style={{ fontSize: '12px', color: '#000000', marginBottom: '18px' }}>{data.college}</div>

          <div
            style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#dc2626',
              textTransform: 'uppercase',
              marginBottom: '10px',
            }}
          >
            Sample Teaching Certificate
          </div>

          <div
            style={{
              width: '100px',
              height: '2px',
              backgroundColor: '#dc2626',
              margin: '0 auto',
            }}
          />
        </div>

        {/* Certificate Content */}
        <div style={{ marginBottom: '20px', fontSize: '11px' }}>
          <div style={{ textAlign: 'center', marginBottom: '14px', fontSize: '12px', fontStyle: 'italic' }}>
            Sample fixture record for
          </div>

          <div
            style={{
              textAlign: 'center',
              fontSize: '16px',
              fontWeight: 'bold',
              color: '#000000',
              marginBottom: '14px',
              borderBottom: '1px solid #dc2626',
              paddingBottom: '5px',
            }}
          >
            {data.teacherFullName}
          </div>

          <div style={{ textAlign: 'center', marginBottom: '15px', fontSize: '11px' }}>
            assigned as a sample faculty profile in the field of <strong>{data.department}</strong> at{' '}
            {data.universityName}.
          </div>

          <div style={{ marginBottom: '14px', fontSize: '10px' }}>
            <strong>Areas of Specialization:</strong>
            <div style={{ marginTop: '5px', paddingLeft: '15px' }}>
              {data.subjects &&
                data.subjects.slice(0, 4).map((subject, index) => (
                  <div key={index} style={{ marginBottom: '2px' }}>
                    • {subject}
                  </div>
                ))}
            </div>
          </div>

          <div style={{ marginBottom: '14px', fontSize: '10px' }}>
            <strong>Position:</strong> {data.position}
          </div>

          <div style={{ marginBottom: '14px', fontSize: '10px', color: '#444444' }}>
            Synthetic sample credential generated for UI and layout testing only — holds no official certification value.
          </div>

          <div style={{ textAlign: 'center', marginBottom: '14px', fontSize: '10px' }}>
            <strong>Date of Certification:</strong> {certDateText}
          </div>
        </div>

        {/* Footer Signatures */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '20px',
            paddingTop: '15px',
            borderTop: '1px solid #000000',
            fontSize: '9px',
          }}
        >
          <div style={{ textAlign: 'center', flex: 1 }}>
            <div
              style={{
                borderBottom: '1px solid #000000',
                width: '120px',
                margin: '0 auto 5px',
                height: '20px',
              }}
            />
            <div style={{ fontSize: '9px', fontWeight: 'bold' }}>{data.officials?.dean || 'Dean of Faculty (Sample)'}</div>
            <div style={{ fontSize: '8px' }}>Dean, {data.college}</div>
          </div>

          <div style={{ textAlign: 'center', flex: 1 }}>
            <div
              style={{
                borderBottom: '1px solid #000000',
                width: '120px',
                margin: '0 auto 5px',
                height: '20px',
              }}
            />
            <div style={{ fontSize: '9px', fontWeight: 'bold' }}>
              {data.officials?.principal || 'University Principal (Sample)'}
            </div>
            <div style={{ fontSize: '8px' }}>Principal, {data.universityName}</div>
          </div>
        </div>

        {/* Certificate Number */}
        <div
          style={{
            textAlign: 'center',
            marginTop: '12px',
            fontSize: '8px',
          }}
        >
          Sample Fixture Ref: {certNo}
        </div>
      </div>
    </div>
  );
});

TeachingCertificateTemplate.displayName = 'TeachingCertificateTemplate';

export default TeachingCertificateTemplate;
