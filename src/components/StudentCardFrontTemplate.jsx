import React, { forwardRef } from 'react';
import IdCardFront from './IdCardFront';

const StudentCardFrontTemplate = forwardRef(({ data, design }, ref) => {
  return <IdCardFront ref={ref} data={data} design={design} role="student" />;
});

StudentCardFrontTemplate.displayName = 'StudentCardFrontTemplate';

export default StudentCardFrontTemplate;
