import React, { forwardRef } from 'react';
import IdCardBack from './IdCardBack';

const TeacherIdBackTemplate = forwardRef(({ data, design }, ref) => {
  return <IdCardBack ref={ref} data={data} design={design} role="teacher" />;
});

TeacherIdBackTemplate.displayName = 'TeacherIdBackTemplate';

export default TeacherIdBackTemplate;
