import React, { forwardRef } from 'react';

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

  const rowCell = { padding: '12px 15px', borderBottom: '1px solid #dee2e6' };
  const amountCell = { ...rowCell, textAlign: 'right', whiteSpace: 'nowrap' };

  const rows = [
    ['Tuition - Undergraduate - 15 Hours', tuition.baseAmount ?? 9650],
    [`Differential Tuition - ${data.college}`, tuition.differentialAmount ?? 975],
    ['Student Service Fee', fees.studentService ?? 340],
    ['Computer Service Fee', fees.computerService ?? 210],
    ['Library Fee', fees.library ?? 150],
    ['Medical Fee', fees.medical ?? 95],
    ['Other Required Fees', fees.other ?? 680],
    ['Student Operations Fee', fees.intlOps ?? 75],
    ['Student Health Insurance', fees.insurance ?? 1650],
  ];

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
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '24px',
          borderBottom: '3px solid #50212f',
          paddingBottom: '15px',
          marginBottom: '20px',
        }}
      >
        <div className="logo-text" style={{ flex: '1 1 auto', minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: '26px', color: '#50212f', lineHeight: 1.2 }}>
            {data.universityName}
          </h1>
          <p style={{ margin: 0, fontSize: '14px' }}>Student Business Services</p>
        </div>
        <div style={{ textAlign: 'right', flex: '0 0 auto', whiteSpace: 'nowrap', fontSize: '14px' }}>
          <strong style={{ display: 'block', fontSize: '16px', marginBottom: '4px' }}>
            ACCOUNT STATEMENT
          </strong>
          Statement Date: {statementDateText}
          <br />
          Payment Due Date: {dueDateText}
        </div>
      </div>

      {/* Student info */}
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

      {/* Charges */}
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
          {rows.map(([label, value], i) => (
            <tr key={i}>
              <td style={{ ...rowCell, ...(i === 0 ? { width: '70%' } : {}) }}>{label}</td>
              <td style={amountCell}>{money(value)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '2px solid #dee2e6', textAlign: 'right' }}>
        <table style={{ width: '60%', marginLeft: 'auto', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ padding: '5px' }}>Total Charges:</td>
              <td style={{ padding: '5px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                {money(tuition.totalAmount ?? 13825)}
              </td>
            </tr>
            <tr>
              <td style={{ padding: '5px' }}>Payments/Credits (as of {statementDateText}):</td>
              <td style={{ padding: '5px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                ({money(tuition.totalAmount ?? 13825)})
              </td>
            </tr>
            <tr>
              <td style={{ padding: '5px', fontWeight: 'bold', fontSize: '18px', color: '#50212f' }}>
                BALANCE DUE:
              </td>
              <td
                style={{
                  padding: '5px',
                  textAlign: 'right',
                  whiteSpace: 'nowrap',
                  fontWeight: 'bold',
                  fontSize: '18px',
                  color: '#50212f',
                }}
              >
                {money(0)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
});

TuitionTemplate.displayName = 'TuitionTemplate';

export default TuitionTemplate;