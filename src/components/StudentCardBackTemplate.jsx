import React, { forwardRef } from 'react';
import IdCardBack from './IdCardBack';

const StudentCardBackTemplate = forwardRef(({ data, design }, ref) => {
  return <IdCardBack ref={ref} data={data} design={design} role="student" />;
});

StudentCardBackTemplate.displayName = 'StudentCardBackTemplate';

export default StudentCardBackTemplate;
