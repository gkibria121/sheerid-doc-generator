import React from 'react';

/**
 * Visible non-interactive watermark indicating synthetic sample/test fixture output.
 * Uses pure inline CSS so html2canvas captures it reliably during PNG/ZIP export.
 */
const SampleWatermark = ({ compact = false }) => {
  if (compact) {
    return (
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          userSelect: 'none',
          zIndex: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            transform: 'rotate(-24deg)',
            border: '2px solid rgba(220, 38, 38, 0.55)',
            backgroundColor: 'rgba(255, 255, 255, 0.72)',
            color: 'rgba(185, 28, 28, 0.82)',
            padding: '5px 14px',
            borderRadius: '6px',
            fontFamily: 'Arial, Helvetica, sans-serif',
            fontWeight: 800,
            fontSize: '15px',
            letterSpacing: '2px',
            textTransform: 'uppercase',
            textAlign: 'center',
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
          }}
        >
          SAMPLE • TEST DATA ONLY
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Top sample fixture banner */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          backgroundColor: '#fef2f2',
          borderBottom: '2px solid #dc2626',
          color: '#991b1b',
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '10px',
          fontWeight: 700,
          letterSpacing: '1px',
          textTransform: 'uppercase',
          textAlign: 'center',
          padding: '5px 12px',
          zIndex: 45,
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        SAMPLE / TEST DATA ONLY • FICTIONAL INSTITUTION FIXTURE — NOT AN OFFICIAL DOCUMENT
      </div>

      {/* Centered diagonal watermark stamp */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          userSelect: 'none',
          zIndex: 40,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-around',
          overflow: 'hidden',
          padding: '80px 24px',
        }}
      >
        {[0, 1].map((idx) => (
          <div
            key={idx}
            style={{
              transform: 'rotate(-28deg)',
              border: '4px solid rgba(185, 28, 28, 0.24)',
              borderRadius: '10px',
              padding: '12px 28px',
              textAlign: 'center',
              fontFamily: 'Arial, Helvetica, sans-serif',
              color: 'rgba(185, 28, 28, 0.22)',
              whiteSpace: 'nowrap',
            }}
          >
            <div style={{ fontSize: '34px', fontWeight: 900, letterSpacing: '4px', lineHeight: 1.1 }}>
              SAMPLE — TEST ONLY
            </div>
            <div style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '2px', marginTop: '4px' }}>
              SYNTHETIC FIXTURE • NOT FOR VERIFICATION
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default SampleWatermark;
