import React, { forwardRef } from 'react';
import SampleWatermark from './SampleWatermark';
import { formatCalendarDate } from '../utils/dateUtils';
import { formatMoney, getCurrencyLabel } from '../utils/currency';

const TuitionTemplate = forwardRef(({ data }, ref) => {
  const dateFmt = data.dateFormat || 'us';
  const currency = data.currency || 'USD';
  const tuition = data.tuition || {};
  const money = (value) => formatMoney(value, currency);
  const statementDateText = formatCalendarDate(data.statementDate, dateFmt);
  const dueDateText = formatCalendarDate(data.dueDate, dateFmt);
  const fees = data.tuition?.fees || {};

  return (
    <div
      ref={ref}
      style={{
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        lineHeight: 1.6,
        padding: '56px 40px 40px',
        color: '#212529',
        backgroundColor: 'white',
        width: '800px',
        minHeight: '1000px',
        boxSizing: 'border-box',
        position: 'relative',
      }}
    >
      <SampleWatermark />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          borderBottom: '3px solid #50212f',
          paddingBottom: '15px',
          marginBottom: '20px',
        }}
      >
        <div className="logo-text">
          <h1 style={{ margin: 0, fontSize: '26px', color: '#50212f' }}>{data.universityName}</h1>
          <p style={{ margin: 0, fontSize: '14px' }}>Student Business Services (Sample Fixture)</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <strong>ACCOUNT STATEMENT</strong>
          <br />
          Currency: {getCurrencyLabel(currency)}
          <br />
          Statement Date: {statementDateText}
          <br />
          Payment Due Date: {dueDateText}
        </div>
      </div>

      <div style={{ marginBottom: '25px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ padding: '5px 0', width: '120px' }}>
                <strong>To:</strong>
              </td>
              <td style={{ padding: '5px 0' }}>{data.studentName}</td>
            </tr>
            <tr>
              <td style={{ padding: '5px 0' }} />
              <td style={{ padding: '5px 0' }}>{data.address}</td>
            </tr>
            <tr>
              <td style={{ padding: '5px 0' }}>
                <strong>Student ID:</strong>
              </td>
              <td style={{ padding: '5px 0' }}>{data.studentID}</td>
            </tr>
            <tr>
              <td style={{ padding: '5px 0' }}>
                <strong>Term:</strong>
              </td>
              <td style={{ padding: '5px 0' }}>{data.term}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th
              style={{
                padding: '12px 15px',
                backgroundColor: '#f2f2f2',
                borderBottom: '2px solid #dee2e6',
                textAlign: 'left',
              }}
            >
              Description
            </th>
            <th
              style={{
                padding: '12px 15px',
                backgroundColor: '#f2f2f2',
                borderBottom: '2px solid #dee2e6',
                textAlign: 'right',
              }}
            >
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6', width: '70%' }}>
              Tuition - Undergraduate - 15 Hours
            </td>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6', textAlign: 'right' }}>
              {money(tuition.baseAmount ?? 9650)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6' }}>
              Differential Tuition - {data.college}
            </td>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6', textAlign: 'right' }}>
              {money(tuition.differentialAmount ?? 975)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6' }}>Student Service Fee</td>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6', textAlign: 'right' }}>
              {money(fees.studentService ?? 340)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6' }}>Computer Service Fee</td>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6', textAlign: 'right' }}>
              {money(fees.computerService ?? 210)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6' }}>Library Fee</td>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6', textAlign: 'right' }}>
              {money(fees.library ?? 150)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6' }}>Medical Fee</td>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6', textAlign: 'right' }}>
              {money(fees.medical ?? 95)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6' }}>Other Required Fees</td>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6', textAlign: 'right' }}>
              {money(fees.other ?? 680)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6' }}>Student Operations Fee</td>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6', textAlign: 'right' }}>
              {money(fees.intlOps ?? 75)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6' }}>Student Health Insurance</td>
            <td style={{ padding: '12px 15px', borderBottom: '1px solid #dee2e6', textAlign: 'right' }}>
              {money(fees.insurance ?? 1650)}
            </td>
          </tr>
        </tbody>
      </table>

      <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '2px solid #dee2e6', textAlign: 'right' }}>
        <table style={{ width: '48%', marginLeft: 'auto' }}>
          <tbody>
            <tr>
              <td style={{ padding: '5px' }}>Total Charges:</td>
              <td style={{ padding: '5px', textAlign: 'right' }}>
                {money(tuition.totalAmount ?? 13825)}
              </td>
            </tr>
            <tr>
              <td style={{ padding: '5px' }}>Payments/Credits (as of {statementDateText}):</td>
              <td style={{ padding: '5px', textAlign: 'right' }}>
                ({money(tuition.totalAmount ?? 13825)})
              </td>
            </tr>
            <tr>
              <td style={{ padding: '5px', fontWeight: 'bold', fontSize: '18px', color: '#50212f' }}>BALANCE DUE:</td>
              <td style={{ padding: '5px', textAlign: 'right', fontWeight: 'bold', fontSize: '18px', color: '#50212f' }}>
                {money(0)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '40px', fontSize: '12px', color: '#6c757d', textAlign: 'center' }}>
        Synthetic sample billing statement for UI and upload-flow testing only.
        <br />
        Contains fictional placeholder figures — not an official university billing record.
      </div>
    </div>
  );
});

TuitionTemplate.displayName = 'TuitionTemplate';

export default TuitionTemplate;
