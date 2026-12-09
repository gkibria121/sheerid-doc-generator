import React, { forwardRef } from 'react';
import SampleWatermark from './SampleWatermark';
import { formatCalendarDate } from '../utils/dateUtils';
import { formatMoney, getCurrencyLabel } from '../utils/currency';

const SalaryStatementTemplate = forwardRef(({ data }, ref) => {
  const numericSalary = Math.max(0, Number(data.baseSalary) || 0);
  const currency = data.currency || 'USD';
  const grossPay = numericSalary / 26;
  const federalTax = grossPay * 0.22;
  const stateTax = grossPay * 0.06;
  const socialSecurity = grossPay * 0.062;
  const medicare = grossPay * 0.0145;
  const retirement = grossPay * 0.05;
  const totalDeductions = federalTax + stateTax + socialSecurity + medicare + retirement;
  const netPay = grossPay - totalDeductions;

  const dateFmt = data.dateFormat || 'us';
  const payStartText = formatCalendarDate(data.payPeriodStart, dateFmt);
  const payEndText = formatCalendarDate(data.payPeriodEnd, dateFmt);
  const payrollPhone = data.payrollPhone || '(555) 010-4600';

  const formatCurrency = (amount) => formatMoney(amount, currency);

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
        fontSize: '11px',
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
          padding: '48px 40px 30px',
          boxSizing: 'border-box',
        }}
      >
        {/* Header */}
        <div
          style={{
            marginBottom: '20px',
            paddingBottom: '10px',
            borderBottom: '1px solid #000000',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#000000', marginBottom: '3px' }}>
              {data.universityName}
            </div>
            <div style={{ fontSize: '10px', color: '#000000', marginBottom: '2px' }}>
              Payroll Department (Sample) | {data.universityAddress}
            </div>
            <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#000000', marginTop: '8px' }}>
              SAMPLE SALARY STATEMENT
            </div>
            <div style={{ fontSize: '9px', color: '#000000' }}>
              Currency: {getCurrencyLabel(currency)}
            </div>
            <div style={{ fontSize: '9px', color: '#000000' }}>
              Pay Period: {payStartText} - {payEndText}
            </div>
          </div>
        </div>

        {/* Employee Information */}
        <div
          style={{
            border: '1px solid #000000',
            padding: '10px',
            marginBottom: '15px',
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '8px', textAlign: 'center' }}>
            Employee Information (Sample)
          </div>
          <div style={{ fontSize: '9px' }}>
            <div style={{ marginBottom: '3px' }}>
              <strong>Name:</strong> {data.teacherFullName} | <strong>ID:</strong> {data.employeeID}
            </div>
            <div>
              <strong>Department:</strong> {data.department} | <strong>Position:</strong> {data.position}
            </div>
          </div>
        </div>

        {/* Earnings Section */}
        <div style={{ marginBottom: '15px' }}>
          <div
            style={{
              backgroundColor: '#059669',
              color: 'white',
              padding: '4px 8px',
              fontSize: '10px',
              fontWeight: 'bold',
              textAlign: 'center',
            }}
          >
            EARNINGS
          </div>
          <div style={{ border: '1px solid #059669', fontSize: '8px' }}>
            <div style={{ padding: '4px', borderBottom: '1px solid #000000' }}>
              <strong>Regular Salary:</strong> {formatCurrency(grossPay)} (Current) | {formatCurrency(grossPay * 12)}{' '}
              (YTD) | Annual Base: {formatCurrency(numericSalary)}
            </div>
            <div style={{ padding: '4px', backgroundColor: '#f0fdf4', fontWeight: 'bold' }}>
              <strong>TOTAL GROSS PAY:</strong> {formatCurrency(grossPay)}
            </div>
          </div>
        </div>

        {/* Deductions Section */}
        <div style={{ marginBottom: '15px' }}>
          <div
            style={{
              backgroundColor: '#dc2626',
              color: 'white',
              padding: '4px 8px',
              fontSize: '10px',
              fontWeight: 'bold',
              textAlign: 'center',
            }}
          >
            DEDUCTIONS
          </div>
          <div style={{ border: '1px solid #dc2626', fontSize: '8px' }}>
            <div style={{ padding: '3px', borderBottom: '1px solid #e5e7eb' }}>
              <strong>Federal Tax:</strong> {formatCurrency(federalTax)} | <strong>State Tax:</strong>{' '}
              {formatCurrency(stateTax)}
            </div>
            <div style={{ padding: '3px', borderBottom: '1px solid #e5e7eb' }}>
              <strong>Social Security:</strong> {formatCurrency(socialSecurity)} | <strong>Medicare:</strong>{' '}
              {formatCurrency(medicare)}
            </div>
            <div style={{ padding: '3px', borderBottom: '1px solid #e5e7eb' }}>
              <strong>Retirement:</strong> {formatCurrency(retirement)}
            </div>
            <div style={{ padding: '4px', backgroundColor: '#fef2f2', fontWeight: 'bold' }}>
              <strong>TOTAL DEDUCTIONS:</strong> {formatCurrency(totalDeductions)}
            </div>
          </div>
        </div>

        {/* Net Pay Section */}
        <div
          style={{
            backgroundColor: '#1f2937',
            color: 'white',
            padding: '8px',
            marginBottom: '15px',
            textAlign: 'center',
            fontSize: '10px',
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '2px' }}>NET PAY (SAMPLE)</div>
          <div style={{ fontSize: '14px', fontWeight: 'bold' }}>{formatCurrency(netPay)}</div>
          <div style={{ fontSize: '8px', opacity: 0.8 }}>Synthetic placeholder figure for UI testing</div>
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
          <div>
            Synthetic sample payroll statement for testing only. Fictional Payroll Desk: {payrollPhone}
          </div>
        </div>
      </div>
    </div>
  );
});

SalaryStatementTemplate.displayName = 'SalaryStatementTemplate';

export default SalaryStatementTemplate;
