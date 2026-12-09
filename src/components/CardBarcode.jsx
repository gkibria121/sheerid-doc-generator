import React from 'react';
import { encodeBarcodePattern } from '../utils/cardDesignConfig';

const CardBarcode = ({ value, color = '#0f172a', height = 34, showText = true, fontSize = 11 }) => {
  const bars = encodeBarcodePattern(value);
  const totalUnits = bars.reduce((acc, w) => acc + w, 0);

  let x = 0;
  const rects = [];
  bars.forEach((width, index) => {
    if (index % 2 === 0) {
      rects.push(<rect key={index} x={x} y={0} width={width} height={height} fill={color} />);
    }
    x += width;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', width: '100%' }}>
      <svg
        viewBox={`0 0 ${totalUnits} ${height}`}
        preserveAspectRatio="none"
        style={{ width: '100%', height: `${height}px`, display: 'block' }}
        aria-label={`Barcode ${value || ''}`}
      >
        {rects}
      </svg>
      {showText && (
        <div
          style={{
            fontSize: `${fontSize}px`,
            letterSpacing: '2.5px',
            fontFamily: "'SFMono-Regular', Consolas, 'Liberation Mono', monospace",
            color,
            lineHeight: 1,
            fontWeight: 600,
          }}
        >
          {value || '000000-0000'}
        </div>
      )}
    </div>
  );
};

export default CardBarcode;
