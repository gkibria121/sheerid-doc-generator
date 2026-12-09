import React, { forwardRef } from 'react';
import {
  DEFAULT_CARD_DESIGN,
  getCardBackgroundStyle,
  getCardPixelDimensions,
  hexToRgba,
  isVerticalCard,
  resolveTextPalette,
} from '../utils/cardDesignConfig';
import CardBarcode from './CardBarcode';
import SmartImage from './SmartImage';
import SampleWatermark from './SampleWatermark';

const IdCardBack = forwardRef(({ data = {}, design: designProp, role = 'student' }, ref) => {
  const design = { ...DEFAULT_CARD_DESIGN, ...(designProp || {}) };
  const { widthPx, heightPx } = getCardPixelDimensions(design);
  const vertical = isVerticalCard(design);
  const u = Math.max(0.76, Math.min(1.32, Math.min(widthPx, heightPx) / 473));

  const isTeacher = role === 'teacher';
  const accent = design.accentColor || (isTeacher ? data.idColor : data.cardColor) || '#1d4ed8';
  const palette = resolveTextPalette(design, true);
  const bgStyle = getCardBackgroundStyle(design, true);
  const px = (n) => `${Math.round(n * u)}px`;

  const holderName = isTeacher ? data.teacherFullName || data.studentName : data.studentName;
  const holderId = isTeacher ? data.employeeID || data.studentID : data.studentID;
  const emergencyContact =
    data.emergencyContact ||
    (isTeacher
      ? 'Campus Security: (555) 123-4567 | HR Dept: (555) 123-4500'
      : 'Campus Security: (555) 123-4567 | Student Services: (555) 123-4510');
  const noticeText =
    data.cardNotice ||
    (isTeacher
      ? `This identification card is the property of ${data.universityName || 'the institution'} and must be returned upon request. If found, please return to Human Resources.`
      : `This card is the property of ${data.universityName || 'the institution'} and must be returned upon request. If found, please return to the nearest administrative office.`);

  const showBackBarcode =
    design.showBarcode && (design.barcodeLocation === 'back' || design.barcodeLocation === 'both');

  const usesBackImageOverlay =
    ((design.applyBgToBack && design.bgType === 'image' && design.bgImage) || design.backBgImage) &&
    design.bgOverlayOpacity > 0;

  return (
    <div
      ref={ref}
      style={{
        width: `${widthPx}px`,
        height: `${heightPx}px`,
        borderRadius: `${design.borderRadius}px`,
        overflow: 'hidden',
        position: 'relative',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        border: `1px solid ${palette.border}`,
        ...bgStyle,
      }}
    >
      {/* Optional Background Image Overlay */}
      {usesBackImageOverlay && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: hexToRgba(design.bgOverlayColor || '#ffffff', design.bgOverlayOpacity),
            zIndex: 1,
            pointerEvents: 'none',
          }}
        />
      )}

      <SampleWatermark compact />

      {/* Lanyard Slot Guide */}
      {design.showLanyardSlot && (
        <div
          style={{
            position: 'absolute',
            top: '14px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: `${Math.round(Math.min(72, widthPx * 0.14))}px`,
            height: '13px',
            borderRadius: '999px',
            backgroundColor: 'rgba(15, 23, 42, 0.22)',
            border: '1.5px dashed rgba(255, 255, 255, 0.75)',
            zIndex: 20,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Top Accent / Magnetic Stripe */}
      {design.showMagneticStripe ? (
        <div
          style={{
            marginTop: design.showLanyardSlot ? px(34) : px(20),
            height: px(vertical ? 56 : 62),
            background: '#111827',
            width: '100%',
            flexShrink: 0,
            position: 'relative',
            zIndex: 2,
          }}
        />
      ) : (
        <div
          style={{
            height: px(12),
            width: '100%',
            backgroundColor: accent,
            flexShrink: 0,
            position: 'relative',
            zIndex: 2,
          }}
        />
      )}

      {/* Content */}
      <div
        style={{
          flex: 1,
          padding: vertical
            ? `${Math.round(20 * u)}px ${Math.round(24 * u)}px ${Math.round(22 * u)}px`
            : `${Math.round(20 * u)}px ${Math.round(28 * u)}px ${Math.round(20 * u)}px`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: px(12),
          position: 'relative',
          zIndex: 2,
          minHeight: 0,
        }}
      >
        {/* Top Info Block */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: px(12) }}>
          <div>
            <div
              style={{
                fontSize: px(10.5),
                fontWeight: 700,
                color: palette.muted,
                textTransform: 'uppercase',
                letterSpacing: '0.9px',
                marginBottom: '4px',
              }}
            >
              {isTeacher ? 'FACULTY ADDRESS' : 'CARDHOLDER / CAMPUS ADDRESS'}
            </div>
            <div style={{ fontSize: px(15.5), fontWeight: 500, color: palette.primary, lineHeight: 1.38 }}>
              {data.address || data.universityAddress || '—'}
            </div>
          </div>

          <div>
            <div
              style={{
                fontSize: px(10.5),
                fontWeight: 700,
                color: palette.muted,
                textTransform: 'uppercase',
                letterSpacing: '0.9px',
                marginBottom: '4px',
              }}
            >
              EMERGENCY & RETURN CONTACT
            </div>
            <div style={{ fontSize: px(13.5), color: palette.secondary, lineHeight: 1.4 }}>
              {emergencyContact}
            </div>
          </div>

          {/* Notice */}
          <div
            style={{
              fontSize: px(12.5),
              color: palette.muted,
              lineHeight: 1.48,
              padding: px(10),
              borderRadius: px(8),
              backgroundColor: palette.surfaceCard,
              border: `1px solid ${palette.border}`,
            }}
          >
            {noticeText}
          </div>
        </div>

        {/* Barcode */}
        {showBackBarcode && (
          <div
            style={{
              padding: `${Math.round(8 * u)}px ${Math.round(14 * u)}px`,
              borderRadius: px(8),
              backgroundColor: '#ffffff',
              border: '1px solid rgba(15, 23, 42, 0.12)',
            }}
          >
            <CardBarcode
              value={holderId}
              color="#0f172a"
              height={Math.round((vertical ? 42 : 34) * u)}
              fontSize={Math.round(10.5 * u)}
            />
          </div>
        )}

        {/* Signature & School Logo Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: px(16),
            marginTop: 'auto',
          }}
        >
          {design.showSignature ? (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: px(25),
                  fontFamily: "'Brush Script MT', 'Segoe Script', cursive",
                  color: palette.primary,
                  marginBottom: '2px',
                  lineHeight: 1.15,
                  borderBottom: `1px solid ${palette.border}`,
                  paddingBottom: '4px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {holderName}
              </div>
              <div style={{ fontSize: px(10.5), color: palette.muted, marginTop: '3px', fontWeight: 600 }}>
                {isTeacher ? 'Authorized Faculty Signature' : 'Cardholder Signature'}
              </div>
            </div>
          ) : (
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: px(11.5), fontWeight: 700, color: palette.primary }}>
                {data.universityName}
              </div>
              <div style={{ fontSize: px(10), color: palette.muted }}>
                {data.universityAddress}
              </div>
            </div>
          )}

          <div
            style={{
              width: px(vertical ? 72 : 76),
              height: px(vertical ? 72 : 76),
              borderRadius: '50%',
              backgroundColor: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: px(6),
              border: `1px solid ${palette.border}`,
              flexShrink: 0,
              overflow: 'hidden',
            }}
          >
            <SmartImage
              src={data.universityLogo}
              fallbackSrc={data.universityLogoFallback || null}
              fallbackElement={
                <svg width="100%" height="100%" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="#334155" />
                  <text x="50" y="56" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="700">
                    LOGO
                  </text>
                </svg>
              }
              alt="Institution Logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
});

IdCardBack.displayName = 'IdCardBack';

export default IdCardBack;
