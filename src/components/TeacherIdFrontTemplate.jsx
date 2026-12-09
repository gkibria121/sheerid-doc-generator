import React, { forwardRef } from 'react';
import IdCardFront from './IdCardFront';

const TeacherIdFrontTemplate = forwardRef(({ data, design }, ref) => {
  return <IdCardFront ref={ref} data={data} design={design} role="teacher" />;
});

TeacherIdFrontTemplate.displayName = 'TeacherIdFrontTemplate';

export default TeacherIdFrontTemplate;
