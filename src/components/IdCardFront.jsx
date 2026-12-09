import React, { forwardRef } from 'react';
import {
  DEFAULT_CARD_DESIGN,
  getCardBackgroundStyle,
  getCardPixelDimensions,
  getContrastOnColor,
  getReadableAccentColor,
  hexToRgba,
  isVerticalCard,
  resolveTextPalette,
} from '../utils/cardDesignConfig';
import CardBarcode from './CardBarcode';
import SmartImage from './SmartImage';
import SampleWatermark from './SampleWatermark';
import { formatCalendarDate } from '../utils/dateUtils';

const LanyardSlot = ({ widthPx }) => (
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
      boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.35)',
      zIndex: 20,
      pointerEvents: 'none',
    }}
    title="Lanyard punch slot guide"
  />
);

const LogoBadge = ({ logo, fallbackLogo, size, borderColor = 'transparent', bg = '#ffffff', shadow = false }) => {
  const placeholder = (
    <svg width={Math.round(size * 0.8)} height={Math.round(size * 0.8)} viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="42" fill="#334155" />
      <text x="50" y="56" textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="700">
        LOGO
      </text>
    </svg>
  );

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        background: bg,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden',
        border: borderColor !== 'transparent' ? `2px solid ${borderColor}` : 'none',
        boxShadow: shadow ? '0 4px 12px rgba(0,0,0,0.16)' : 'none',
      }}
    >
      <SmartImage
        src={logo}
        fallbackSrc={fallbackLogo}
        fallbackElement={placeholder}
        alt="Institution Logo"
        style={{ width: `${Math.round(size * 0.84)}px`, height: `${Math.round(size * 0.84)}px`, objectFit: 'contain' }}
      />
    </div>
  );
};

const PortraitPhoto = ({ photo, fallbackPhoto, shape, width, height, borderColor, showBorder, isDark }) => {
  const isCircle = shape === 'circle';
  const isSquare = shape === 'square';
  const finalW = isCircle || isSquare ? Math.min(width, height) : width;
  const finalH = isCircle || isSquare ? finalW : height;
  const radius =
    isCircle ? '50%' : shape === 'rect' ? '2px' : shape === 'square' ? '12px' : '12px';

  const placeholder = (
    <div
      style={{
        color: isDark ? '#94a3b8' : '#64748b',
        fontSize: `${Math.max(12, Math.round(finalW * 0.11))}px`,
        fontWeight: 600,
        textAlign: 'center',
        lineHeight: 1.35,
      }}
    >
      PHOTO
      <br />
      {isCircle || isSquare ? '1 × 1' : '3 × 4'}
    </div>
  );

  return (
    <div
      style={{
        width: `${finalW}px`,
        height: `${finalH}px`,
        background: isDark ? '#1e293b' : '#e2e8f0',
        borderRadius: radius,
        overflow: 'hidden',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: showBorder ? `3px solid ${borderColor}` : 'none',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
      }}
    >
      <SmartImage
        src={photo}
        fallbackSrc={fallbackPhoto}
        fallbackElement={placeholder}
        alt="Cardholder"
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </div>
  );
};

const IdCardFront = forwardRef(({ data = {}, design: designProp, role = 'student' }, ref) => {
  const design = { ...DEFAULT_CARD_DESIGN, ...(designProp || {}) };
  const { widthPx, heightPx } = getCardPixelDimensions(design);
  const vertical = isVerticalCard(design);
  const u = Math.max(0.76, Math.min(1.32, Math.min(widthPx, heightPx) / 473));

  const accent = design.accentColor || (role === 'teacher' ? data.idColor : data.cardColor) || '#1d4ed8';
  const secondary = design.secondaryColor || '#0ea5e9';
  const onAccent = getContrastOnColor(accent);
  const palette = resolveTextPalette(design, false);
  const accentTextOnBody = getReadableAccentColor(accent, palette.isDark);
  const accentTextOnDark = getReadableAccentColor(accent, true);
  const bgStyle = getCardBackgroundStyle(design, false);

  const isTeacher = role === 'teacher';
  const holderName = isTeacher ? data.teacherFullName || data.studentName : data.studentName;
  const holderId = isTeacher ? data.employeeID || data.studentID : data.studentID;
  const holderPhoto = isTeacher ? data.teacherPhoto : data.studentPhoto;
  const holderPhotoFallback = isTeacher ? data.teacherPhotoFallback : data.studentPhotoFallback;
  const logoFallback = data.universityLogoFallback || null;
  const subtitle = isTeacher
    ? data.idCardSubtitle || 'FACULTY & STAFF ID CARD'
    : data.cardSubtitle || 'STUDENT IDENTIFICATION CARD';
  const rawIssueDate = isTeacher ? data.idIssueDate || data.cardIssueDate : data.cardIssueDate;
  const rawValidDate = isTeacher ? data.idValidDate || data.cardValidDate : data.cardValidDate;
  const issueDate = formatCalendarDate(rawIssueDate, data.dateFormat || 'us');
  const validDate = formatCalendarDate(rawValidDate, data.dateFormat || 'us');

  const primaryFieldLabel = isTeacher ? 'DEPARTMENT' : 'FACULTY / SCHOOL';
  const primaryFieldValue = isTeacher ? data.department : data.college;
  const secondaryFieldLabel = isTeacher ? 'POSITION' : 'PROGRAM / MAJOR';
  const secondaryFieldValue = isTeacher ? data.position : data.major;

  const extraFields = [];
  if (design.showExtraFields) {
    if (secondaryFieldValue) {
      extraFields.push({ label: secondaryFieldLabel, value: secondaryFieldValue });
    }
    if (data.academicYear) {
      extraFields.push({ label: isTeacher ? 'CAMPUS' : 'YEAR / GRADE', value: data.academicYear });
    }
    if (data.bloodGroup) {
      extraFields.push({ label: 'BLOOD GROUP', value: data.bloodGroup });
    }
  }

  const showFrontBarcode =
    design.showBarcode && (design.barcodeLocation === 'front' || design.barcodeLocation === 'both');

  const slotTopOffset = design.showLanyardSlot ? Math.round(22 * u) : 0;
  const px = (n) => `${Math.round(n * u)}px`;

  // Shared overlay for background images to guarantee text readability
  const imageOverlay =
    design.bgType === 'image' && design.bgImage && design.bgOverlayOpacity > 0 ? (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: hexToRgba(design.bgOverlayColor || '#ffffff', design.bgOverlayOpacity),
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />
    ) : null;

  const watermarkLayer = (
    <>
      {design.showLogoWatermark && (data.universityLogo || logoFallback) ? (
        <SmartImage
          src={data.universityLogo}
          fallbackSrc={logoFallback}
          alt=""
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: vertical ? '50%' : `${Math.round(18 * u)}px`,
            bottom: vertical ? `${Math.round(70 * u)}px` : `${Math.round(52 * u)}px`,
            transform: vertical ? 'translateX(50%)' : 'none',
            width: `${Math.round(190 * u)}px`,
            height: `${Math.round(190 * u)}px`,
            objectFit: 'contain',
            opacity: palette.isDark ? 0.06 : 0.055,
            zIndex: 1,
            pointerEvents: 'none',
          }}
        />
      ) : null}
      <SampleWatermark compact />
    </>
  );

  const renderField = (label, value, emphasis = false, centered = false) => (
    <div style={{ textAlign: centered ? 'center' : 'left', minWidth: 0 }}>
      <div
        style={{
          fontSize: px(10.5),
          fontWeight: 700,
          color: palette.muted,
          textTransform: 'uppercase',
          letterSpacing: '0.9px',
          marginBottom: '2px',
          lineHeight: 1.2,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: emphasis ? px(20) : px(15.5),
          fontWeight: emphasis ? 700 : 600,
          color: palette.primary,
          lineHeight: 1.22,
          wordBreak: 'break-word',
        }}
      >
        {value || '—'}
      </div>
    </div>
  );

  const renderDatesBar = (compact = false) =>
    design.showDates ? (
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: px(12),
          width: '100%',
        }}
      >
        <div>
          <div style={{ fontSize: px(9.5), color: palette.muted, fontWeight: 700, letterSpacing: '0.8px' }}>
            ISSUE DATE
          </div>
          <div style={{ fontSize: compact ? px(13) : px(15), fontWeight: 600, color: palette.primary }}>
            {issueDate || '01/15/2025'}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: px(9.5), color: palette.muted, fontWeight: 700, letterSpacing: '0.8px' }}>
            VALID UNTIL
          </div>
          <div style={{ fontSize: compact ? px(13) : px(15), fontWeight: 600, color: palette.primary }}>
            {validDate || '01/15/2029'}
          </div>
        </div>
      </div>
    ) : null;

  // =========================================================================
  // VARIANT: SIDEBAR STRIPE (Left Brand Column on Horizontal, Split Accent on Vertical)
  // =========================================================================
  if (design.variant === 'sidebar') {
    if (!vertical) {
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
            flexDirection: 'row',
            ...bgStyle,
          }}
        >
          {imageOverlay}
          {watermarkLayer}
          {design.showLanyardSlot && <LanyardSlot widthPx={widthPx} />}

          {/* Left Brand Sidebar */}
          <div
            style={{
              width: `${Math.round(widthPx * 0.31)}px`,
              background: `linear-gradient(180deg, ${accent}, ${secondary})`,
              color: onAccent,
              padding: `${Math.round(24 * u) + slotTopOffset}px ${Math.round(18 * u)}px ${Math.round(20 * u)}px`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              zIndex: 2,
              flexShrink: 0,
              textAlign: 'center',
            }}
          >
            <LogoBadge logo={data.universityLogo} fallbackLogo={logoFallback} size={Math.round(82 * u)} shadow />
            <div style={{ margin: `${Math.round(10 * u)}px 0` }}>
              <div style={{ fontSize: px(18), fontWeight: 800, lineHeight: 1.2 }}>{data.universityName}</div>
              <div
                style={{
                  fontSize: px(10),
                  fontWeight: 700,
                  marginTop: px(6),
                  letterSpacing: '1.1px',
                  opacity: 0.92,
                  textTransform: 'uppercase',
                }}
              >
                {subtitle}
              </div>
            </div>
            <div
              style={{
                width: '100%',
                borderTop: `1px solid ${hexToRgba(onAccent, 0.3)}`,
                paddingTop: px(10),
                fontSize: px(10.5),
                opacity: 0.92,
                fontWeight: 600,
              }}
            >
              {data.term || data.academicYear || 'OFFICIAL ID'}
            </div>
          </div>

          {/* Right Content */}
          <div
            style={{
              flex: 1,
              zIndex: 2,
              padding: `${Math.round(24 * u) + slotTopOffset}px ${Math.round(26 * u)}px ${Math.round(18 * u)}px`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minWidth: 0,
            }}
          >
            <div style={{ display: 'flex', gap: px(22), alignItems: 'flex-start' }}>
              <PortraitPhoto
                photo={holderPhoto}
                fallbackPhoto={holderPhotoFallback}
                shape={design.photoShape}
                width={Math.round(126 * u)}
                height={Math.round(162 * u)}
                borderColor={accent}
                showBorder={design.showPhotoBorder}
                isDark={palette.isDark}
              />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: px(10), minWidth: 0 }}>
                {renderField('NAME', holderName, true)}
                {renderField(isTeacher ? 'EMPLOYEE ID' : 'STUDENT ID', holderId)}
                {renderField(primaryFieldLabel, primaryFieldValue)}
                {extraFields.slice(0, 1).map((f) => (
                  <React.Fragment key={f.label}>{renderField(f.label, f.value)}</React.Fragment>
                ))}
              </div>
            </div>

            {extraFields.length > 1 && (
              <div style={{ display: 'flex', gap: px(18), paddingTop: px(6) }}>
                {extraFields.slice(1).map((f) => (
                  <div key={f.label} style={{ flex: 1 }}>
                    {renderField(f.label, f.value)}
                  </div>
                ))}
              </div>
            )}

            <div
              style={{
                marginTop: 'auto',
                paddingTop: px(12),
                borderTop: `1px solid ${palette.border}`,
                display: 'flex',
                alignItems: 'center',
                gap: px(16),
              }}
            >
              <div style={{ flex: 1 }}>{renderDatesBar(true)}</div>
              {showFrontBarcode && (
                <div style={{ width: px(135), flexShrink: 0 }}>
                  <CardBarcode value={holderId} color={palette.primary} height={Math.round(28 * u)} fontSize={Math.round(9 * u)} />
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    // Vertical Sidebar variant -> Bold vertical stripe on left edge + clean top logo header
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
          flexDirection: 'row',
          ...bgStyle,
        }}
      >
        {imageOverlay}
        {watermarkLayer}
        {design.showLanyardSlot && <LanyardSlot widthPx={widthPx} />}

        {/* Left Slim Vertical Color Rail */}
        <div
          style={{
            width: px(32),
            background: `linear-gradient(180deg, ${accent}, ${secondary})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              writingMode: 'vertical-rl',
              transform: 'rotate(180deg)',
              color: onAccent,
              fontSize: px(11),
              fontWeight: 800,
              letterSpacing: '2.5px',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* Main Vertical Column */}
        <div
          style={{
            flex: 1,
            zIndex: 2,
            padding: `${Math.round(24 * u) + slotTopOffset}px ${Math.round(24 * u)}px ${Math.round(20 * u)}px`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: px(12), width: '100%' }}>
            <LogoBadge logo={data.universityLogo} fallbackLogo={logoFallback} size={Math.round(58 * u)} borderColor={accent} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: px(19), fontWeight: 800, color: palette.primary, lineHeight: 1.15 }}>
                {data.universityName}
              </div>
              <div style={{ fontSize: px(10.5), fontWeight: 700, color: accentTextOnBody, letterSpacing: '0.8px', marginTop: '2px' }}>
                {data.term || data.academicYear || 'OFFICIAL CAMPUS ID'}
              </div>
            </div>
          </div>

          {/* Photo */}
          <div style={{ margin: `${Math.round(14 * u)}px 0` }}>
            <PortraitPhoto
              photo={holderPhoto}
              fallbackPhoto={holderPhotoFallback}
              shape={design.photoShape}
              width={Math.round(156 * u)}
              height={Math.round(192 * u)}
              borderColor={accent}
              showBorder={design.showPhotoBorder}
              isDark={palette.isDark}
            />
          </div>

          {/* Holder Name & Badge */}
          <div style={{ textAlign: 'center', width: '100%' }}>
            <div style={{ fontSize: px(23), fontWeight: 800, color: palette.primary, lineHeight: 1.18 }}>
              {holderName}
            </div>
            <div
              style={{
                display: 'inline-block',
                marginTop: px(6),
                padding: `${Math.round(4 * u)}px ${Math.round(14 * u)}px`,
                borderRadius: '999px',
                backgroundColor: hexToRgba(accent, 0.14),
                color: palette.isDark ? '#ffffff' : accent,
                fontSize: px(13),
                fontWeight: 700,
                letterSpacing: '0.8px',
              }}
            >
              ID: {holderId}
            </div>
          </div>

          {/* Fields Grid */}
          <div
            style={{
              width: '100%',
              marginTop: px(14),
              padding: px(12),
              borderRadius: px(10),
              backgroundColor: palette.surfaceCard,
              border: `1px solid ${palette.border}`,
              display: 'flex',
              flexDirection: 'column',
              gap: px(8),
            }}
          >
            {renderField(primaryFieldLabel, primaryFieldValue)}
            {extraFields.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: extraFields.length > 1 ? '1fr 1fr' : '1fr', gap: px(8) }}>
                {extraFields.slice(0, 2).map((f) => (
                  <React.Fragment key={f.label}>{renderField(f.label, f.value)}</React.Fragment>
                ))}
              </div>
            )}
          </div>

          {/* Barcode & Footer */}
          <div style={{ width: '100%', marginTop: px(12), display: 'flex', flexDirection: 'column', gap: px(10) }}>
            {showFrontBarcode && (
              <CardBarcode value={holderId} color={palette.primary} height={Math.round(30 * u)} fontSize={Math.round(9.5 * u)} />
            )}
            <div style={{ borderTop: `1px solid ${palette.border}`, paddingTop: px(8) }}>{renderDatesBar(true)}</div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VARIANT: MODERN WAVE (Curved SVG Wave Banner)
  // =========================================================================
  if (design.variant === 'modern-wave') {
    const waveHeight = vertical ? Math.round(heightPx * 0.28) : Math.round(heightPx * 0.32);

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
          ...bgStyle,
        }}
      >
        {imageOverlay}
        {watermarkLayer}
        {design.showLanyardSlot && <LanyardSlot widthPx={widthPx} />}

        {/* Top Curved Wave SVG */}
        <svg
          viewBox="0 0 500 180"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: `${waveHeight}px`,
            zIndex: 1,
            pointerEvents: 'none',
          }}
        >
          <path d="M0,0 L500,0 L500,130 Q360,185 210,135 T0,145 Z" fill={secondary} opacity="0.35" />
          <path d="M0,0 L500,0 L500,115 Q340,175 180,122 T0,132 Z" fill={accent} />
        </svg>

        {/* Bottom Subtle Accent Wave */}
        <svg
          viewBox="0 0 500 60"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '100%',
            height: px(28),
            zIndex: 1,
            pointerEvents: 'none',
          }}
        >
          <path d="M0,35 Q160,0 340,28 T500,14 L500,60 L0,60 Z" fill={accent} opacity="0.9" />
        </svg>

        {/* Header Content over Wave */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: `${Math.round(18 * u) + slotTopOffset}px ${Math.round(24 * u)}px ${Math.round(8 * u)}px`,
            display: 'flex',
            flexDirection: vertical ? 'column' : 'row',
            alignItems: 'center',
            gap: px(14),
            color: onAccent,
            textAlign: vertical ? 'center' : 'left',
          }}
        >
          <LogoBadge logo={data.universityLogo} fallbackLogo={logoFallback} size={Math.round((vertical ? 64 : 74) * u)} shadow />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: px(vertical ? 20 : 25), fontWeight: 800, lineHeight: 1.15 }}>
              {data.universityName}
            </div>
            <div
              style={{
                fontSize: px(11.5),
                fontWeight: 600,
                opacity: 0.94,
                letterSpacing: '1.2px',
                textTransform: 'uppercase',
                marginTop: '3px',
              }}
            >
              {subtitle}
            </div>
          </div>
        </div>

        {/* Body */}
        {vertical ? (
          <div
            style={{
              flex: 1,
              position: 'relative',
              zIndex: 2,
              padding: `${Math.round(8 * u)}px ${Math.round(26 * u)}px ${Math.round(32 * u)}px`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ marginTop: px(16) }}>
              <PortraitPhoto
                photo={holderPhoto}
                fallbackPhoto={holderPhotoFallback}
                shape={design.photoShape}
                width={Math.round(158 * u)}
                height={Math.round(192 * u)}
                borderColor={accent}
                showBorder={design.showPhotoBorder}
                isDark={palette.isDark}
              />
            </div>

            <div style={{ textAlign: 'center', width: '100%', marginTop: px(8) }}>
              <div style={{ fontSize: px(24), fontWeight: 800, color: palette.primary, lineHeight: 1.18 }}>
                {holderName}
              </div>
              <div style={{ fontSize: px(14), fontWeight: 700, color: accentTextOnBody, marginTop: px(4) }}>
                {holderId}
              </div>
            </div>

            <div
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: px(8),
                padding: px(12),
                borderRadius: px(12),
                backgroundColor: palette.surfaceCard,
                border: `1px solid ${palette.border}`,
              }}
            >
              {renderField(primaryFieldLabel, primaryFieldValue, false, true)}
              {extraFields.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: extraFields.length > 1 ? '1fr 1fr' : '1fr', gap: px(8) }}>
                  {extraFields.slice(0, 2).map((f) => (
                    <React.Fragment key={f.label}>{renderField(f.label, f.value, false, true)}</React.Fragment>
                  ))}
                </div>
              )}
            </div>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: px(8) }}>
              {showFrontBarcode && (
                <CardBarcode value={holderId} color={palette.primary} height={Math.round(28 * u)} fontSize={Math.round(9 * u)} />
              )}
              {renderDatesBar(true)}
            </div>
          </div>
        ) : (
          <div
            style={{
              flex: 1,
              position: 'relative',
              zIndex: 2,
              padding: `${Math.round(16 * u)}px ${Math.round(28 * u)}px ${Math.round(32 * u)}px`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', gap: px(24), alignItems: 'center' }}>
              <PortraitPhoto
                photo={holderPhoto}
                fallbackPhoto={holderPhotoFallback}
                shape={design.photoShape}
                width={Math.round(138 * u)}
                height={Math.round(174 * u)}
                borderColor={accent}
                showBorder={design.showPhotoBorder}
                isDark={palette.isDark}
              />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: px(10), minWidth: 0 }}>
                {renderField('CARDHOLDER NAME', holderName, true)}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: px(10) }}>
                  {renderField(isTeacher ? 'EMPLOYEE ID' : 'STUDENT ID', holderId)}
                  {extraFields[0] ? renderField(extraFields[0].label, extraFields[0].value) : null}
                </div>
                {renderField(primaryFieldLabel, primaryFieldValue)}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: px(16),
                paddingTop: px(8),
                borderTop: `1px solid ${palette.border}`,
              }}
            >
              <div style={{ flex: 1 }}>{renderDatesBar(true)}</div>
              {showFrontBarcode && (
                <div style={{ width: px(155), flexShrink: 0 }}>
                  <CardBarcode value={holderId} color={palette.primary} height={Math.round(28 * u)} fontSize={Math.round(9 * u)} />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VARIANT: MINIMALIST CLEAN
  // =========================================================================
  if (design.variant === 'minimal') {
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
        {imageOverlay}
        {watermarkLayer}
        {design.showLanyardSlot && <LanyardSlot widthPx={widthPx} />}

        {/* Top Crisp Accent Strip */}
        <div
          style={{
            height: px(10),
            width: '100%',
            background: `linear-gradient(90deg, ${accent}, ${secondary})`,
            flexShrink: 0,
            zIndex: 2,
          }}
        />

        {/* Header */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: `${Math.round(16 * u) + slotTopOffset}px ${Math.round(26 * u)}px ${Math.round(12 * u)}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${palette.border}`,
            gap: px(14),
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: px(12), minWidth: 0 }}>
            <LogoBadge logo={data.universityLogo} fallbackLogo={logoFallback} size={Math.round((vertical ? 54 : 62) * u)} borderColor={palette.border} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: px(vertical ? 18 : 22), fontWeight: 800, color: palette.primary, lineHeight: 1.15 }}>
                {data.universityName}
              </div>
              <div style={{ fontSize: px(10.5), fontWeight: 700, color: accentTextOnBody, letterSpacing: '1.1px', textTransform: 'uppercase', marginTop: '2px' }}>
                {subtitle}
              </div>
            </div>
          </div>
          {!vertical && (
            <div
              style={{
                padding: `${Math.round(5 * u)}px ${Math.round(12 * u)}px`,
                borderRadius: '999px',
                border: `1.5px solid ${accent}`,
                color: palette.isDark ? '#ffffff' : accent,
                fontSize: px(11),
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {isTeacher ? 'FACULTY' : 'STUDENT'}
            </div>
          )}
        </div>

        {/* Body */}
        {vertical ? (
          <div
            style={{
              flex: 1,
              zIndex: 2,
              padding: `${Math.round(18 * u)}px ${Math.round(26 * u)}px ${Math.round(18 * u)}px`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <PortraitPhoto
              photo={holderPhoto}
              fallbackPhoto={holderPhotoFallback}
              shape={design.photoShape}
              width={Math.round(162 * u)}
              height={Math.round(196 * u)}
              borderColor={palette.border}
              showBorder={design.showPhotoBorder}
              isDark={palette.isDark}
            />

            <div style={{ textAlign: 'center', width: '100%' }}>
              <div style={{ fontSize: px(24), fontWeight: 800, color: palette.primary, lineHeight: 1.18 }}>
                {holderName}
              </div>
              <div style={{ fontSize: px(13.5), fontWeight: 600, color: accentTextOnBody, marginTop: px(4) }}>
                {isTeacher ? 'Employee ID' : 'Student ID'}: {holderId}
              </div>
            </div>

            <div
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: px(10),
                borderTop: `1px solid ${palette.border}`,
                borderBottom: `1px solid ${palette.border}`,
                padding: `${Math.round(12 * u)}px 0`,
              }}
            >
              {renderField(primaryFieldLabel, primaryFieldValue, false, true)}
              {extraFields.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: extraFields.length > 1 ? '1fr 1fr' : '1fr', gap: px(8) }}>
                  {extraFields.slice(0, 2).map((f) => (
                    <React.Fragment key={f.label}>{renderField(f.label, f.value, false, true)}</React.Fragment>
                  ))}
                </div>
              )}
            </div>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: px(10) }}>
              {showFrontBarcode && (
                <CardBarcode value={holderId} color={palette.primary} height={Math.round(28 * u)} fontSize={Math.round(9 * u)} />
              )}
              {renderDatesBar(true)}
            </div>
          </div>
        ) : (
          <div
            style={{
              flex: 1,
              zIndex: 2,
              padding: `${Math.round(20 * u)}px ${Math.round(28 * u)}px ${Math.round(18 * u)}px`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', gap: px(26), alignItems: 'center' }}>
              <PortraitPhoto
                photo={holderPhoto}
                fallbackPhoto={holderPhotoFallback}
                shape={design.photoShape}
                width={Math.round(140 * u)}
                height={Math.round(178 * u)}
                borderColor={palette.border}
                showBorder={design.showPhotoBorder}
                isDark={palette.isDark}
              />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: px(11), minWidth: 0 }}>
                {renderField('FULL NAME', holderName, true)}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: px(12) }}>
                  {renderField(isTeacher ? 'EMPLOYEE ID' : 'STUDENT ID', holderId)}
                  {extraFields[0] ? renderField(extraFields[0].label, extraFields[0].value) : null}
                </div>
                {renderField(primaryFieldLabel, primaryFieldValue)}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: px(20),
                borderTop: `1px solid ${palette.border}`,
                paddingTop: px(10),
              }}
            >
              <div style={{ flex: 1 }}>{renderDatesBar(true)}</div>
              {showFrontBarcode && (
                <div style={{ width: px(155), flexShrink: 0 }}>
                  <CardBarcode value={holderId} color={palette.primary} height={Math.round(28 * u)} fontSize={Math.round(9 * u)} />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VARIANT: CAMPUS GEOMETRIC (Angled Varsity / Modern Polygon Header)
  // =========================================================================
  if (design.variant === 'geometric') {
    const headerH = vertical ? Math.round(heightPx * 0.25) : Math.round(heightPx * 0.29);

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
          ...bgStyle,
        }}
      >
        {imageOverlay}
        {watermarkLayer}
        {design.showLanyardSlot && <LanyardSlot widthPx={widthPx} />}

        {/* Geometric Diagonal Header SVG */}
        <svg
          viewBox="0 0 600 180"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: `${headerH}px`,
            zIndex: 1,
            pointerEvents: 'none',
          }}
        >
          <polygon points="0,0 600,0 600,150 0,180" fill={secondary} opacity="0.45" />
          <polygon points="0,0 600,0 600,122 0,168" fill={accent} />
          <polygon points="440,0 600,0 600,122 380,138" fill="#000000" opacity="0.14" />
        </svg>

        {/* Header Text */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: `${Math.round(16 * u) + slotTopOffset}px ${Math.round(24 * u)}px ${Math.round(14 * u)}px`,
            display: 'flex',
            alignItems: 'center',
            gap: px(16),
            color: onAccent,
          }}
        >
          <LogoBadge logo={data.universityLogo} fallbackLogo={logoFallback} size={Math.round((vertical ? 64 : 76) * u)} shadow />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: px(vertical ? 19 : 25), fontWeight: 900, letterSpacing: '0.3px', lineHeight: 1.15 }}>
              {data.universityName}
            </div>
            <div
              style={{
                display: 'inline-block',
                marginTop: px(5),
                padding: `${Math.round(2 * u)}px ${Math.round(9 * u)}px`,
                backgroundColor: hexToRgba(onAccent, 0.18),
                borderRadius: '4px',
                fontSize: px(10.5),
                fontWeight: 700,
                letterSpacing: '1.2px',
                textTransform: 'uppercase',
              }}
            >
              {subtitle}
            </div>
          </div>
        </div>

        {/* Body */}
        <div
          style={{
            flex: 1,
            position: 'relative',
            zIndex: 2,
            padding: vertical
              ? `${Math.round(12 * u)}px ${Math.round(24 * u)}px ${Math.round(18 * u)}px`
              : `${Math.round(18 * u)}px ${Math.round(26 * u)}px ${Math.round(16 * u)}px`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {vertical ? (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: px(12) }}>
                <PortraitPhoto
                  photo={holderPhoto}
                  shape={design.photoShape}
                  width={Math.round(160 * u)}
                  height={Math.round(196 * u)}
                  borderColor={accent}
                  showBorder={design.showPhotoBorder}
                  isDark={palette.isDark}
                />
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: px(23), fontWeight: 800, color: palette.primary }}>{holderName}</div>
                  <div style={{ fontSize: px(14), fontWeight: 700, color: accentTextOnBody, marginTop: '2px' }}>{holderId}</div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: px(8),
                  padding: px(12),
                  borderLeft: `4px solid ${accent}`,
                  backgroundColor: palette.surfaceCard,
                  borderRadius: `0 ${px(8)} ${px(8)} 0`,
                }}
              >
                {renderField(primaryFieldLabel, primaryFieldValue)}
                {extraFields.slice(0, 2).map((f) => (
                  <React.Fragment key={f.label}>{renderField(f.label, f.value)}</React.Fragment>
                ))}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', gap: px(24), alignItems: 'center' }}>
              <PortraitPhoto
                photo={holderPhoto}
                fallbackPhoto={holderPhotoFallback}
                shape={design.photoShape}
                width={Math.round(140 * u)}
                height={Math.round(176 * u)}
                borderColor={accent}
                showBorder={design.showPhotoBorder}
                isDark={palette.isDark}
              />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: px(10), minWidth: 0 }}>
                <div style={{ borderLeft: `4px solid ${accent}`, paddingLeft: px(12) }}>
                  {renderField('CARDHOLDER', holderName, true)}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: px(10) }}>
                  {renderField(isTeacher ? 'EMPLOYEE ID' : 'STUDENT ID', holderId)}
                  {extraFields[0] ? renderField(extraFields[0].label, extraFields[0].value) : null}
                </div>
                {renderField(primaryFieldLabel, primaryFieldValue)}
              </div>
            </div>
          )}

          {/* Footer */}
          <div style={{ display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', gap: px(12), paddingTop: px(8), borderTop: `1px solid ${palette.border}` }}>
            <div style={{ flex: 1, width: '100%' }}>{renderDatesBar(true)}</div>
            {showFrontBarcode && (
              <div style={{ width: vertical ? '100%' : px(150), flexShrink: 0 }}>
                <CardBarcode value={holderId} color={palette.primary} height={Math.round(28 * u)} fontSize={Math.round(9 * u)} />
              </div>
            )}
          </div>
        </div>

        {/* Bottom Geometric Trim */}
        <div style={{ height: px(8), width: '100%', display: 'flex', zIndex: 2, flexShrink: 0 }}>
          <div style={{ flex: 2, backgroundColor: accent }} />
          <div style={{ flex: 1, backgroundColor: secondary }} />
        </div>
      </div>
    );
  }

  // =========================================================================
  // VARIANT: EXECUTIVE DARK & CLASSIC ACADEMIC (Unified Polished Layout)
  // =========================================================================
  const isExecutive = design.variant === 'executive-dark';
  const headerBg = isExecutive
    ? `linear-gradient(135deg, #0f172a 0%, #1e293b 100%)`
    : accent;
  const headerTextColor = isExecutive ? '#ffffff' : onAccent;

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
        border: isExecutive ? `2px solid ${hexToRgba(accent, 0.7)}` : `1px solid ${palette.border}`,
        ...bgStyle,
      }}
    >
      {imageOverlay}
      {watermarkLayer}
      {design.showLanyardSlot && <LanyardSlot widthPx={widthPx} />}

      {/* Header */}
      <div
        style={{
          background: headerBg,
          color: headerTextColor,
          padding: vertical
            ? `${Math.round(20 * u) + slotTopOffset}px ${Math.round(22 * u)}px ${Math.round(16 * u)}px`
            : `${Math.round(18 * u) + slotTopOffset}px ${Math.round(28 * u)}px`,
          display: 'flex',
          flexDirection: vertical ? 'column' : 'row',
          alignItems: 'center',
          textAlign: vertical ? 'center' : 'left',
          gap: px(vertical ? 10 : 18),
          flexShrink: 0,
          position: 'relative',
          zIndex: 2,
          borderBottom: isExecutive ? `3px solid ${accent}` : 'none',
        }}
      >
        <LogoBadge
          logo={data.universityLogo}
          fallbackLogo={logoFallback}
          size={Math.round((vertical ? 70 : 88) * u)}
          borderColor={isExecutive ? accent : 'transparent'}
          shadow
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: px(vertical ? 20 : 28), fontWeight: 800, lineHeight: 1.15 }}>
            {data.universityName}
          </div>
          <div
            style={{
              fontSize: px(vertical ? 11.5 : 14),
              opacity: 0.94,
              lineHeight: 1.3,
              textTransform: 'uppercase',
              letterSpacing: '1.2px',
              marginTop: '3px',
              color: isExecutive ? accentTextOnDark : headerTextColor,
              fontWeight: 700,
            }}
          >
            {subtitle}
          </div>
        </div>
      </div>

      {/* Body */}
      {vertical ? (
        <div
          style={{
            flex: 1,
            padding: `${Math.round(18 * u)}px ${Math.round(24 * u)}px ${Math.round(14 * u)}px`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
            zIndex: 2,
            minHeight: 0,
          }}
        >
          <PortraitPhoto
            photo={holderPhoto}
            fallbackPhoto={holderPhotoFallback}
            shape={design.photoShape}
            width={Math.round(158 * u)}
            height={Math.round(194 * u)}
            borderColor={isExecutive ? accent : palette.border}
            showBorder={design.showPhotoBorder}
            isDark={palette.isDark}
          />

          <div style={{ textAlign: 'center', width: '100%', marginTop: px(8) }}>
            <div style={{ fontSize: px(23), fontWeight: 800, color: palette.primary, lineHeight: 1.2 }}>
              {holderName}
            </div>
            <div style={{ fontSize: px(14), fontWeight: 700, color: accentTextOnBody, marginTop: '3px', letterSpacing: '0.6px' }}>
              {isTeacher ? 'EMP ID' : 'ID'}: {holderId}
            </div>
          </div>

          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: px(9),
              padding: px(12),
              borderRadius: px(10),
              backgroundColor: palette.surfaceCard,
              border: `1px solid ${palette.border}`,
            }}
          >
            {renderField(primaryFieldLabel, primaryFieldValue, false, true)}
            {extraFields.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: extraFields.length > 1 ? '1fr 1fr' : '1fr', gap: px(8) }}>
                {extraFields.slice(0, 2).map((f) => (
                  <React.Fragment key={f.label}>{renderField(f.label, f.value, false, true)}</React.Fragment>
                ))}
              </div>
            )}
          </div>

          {showFrontBarcode && (
            <div style={{ width: '100%', marginTop: px(6) }}>
              <CardBarcode value={holderId} color={palette.primary} height={Math.round(28 * u)} fontSize={Math.round(9.5 * u)} />
            </div>
          )}
        </div>
      ) : (
        <div
          style={{
            flex: 1,
            padding: `${Math.round(20 * u)}px ${Math.round(28 * u)}px`,
            display: 'flex',
            gap: px(26),
            alignItems: 'center',
            position: 'relative',
            zIndex: 2,
            minHeight: 0,
          }}
        >
          <PortraitPhoto
            photo={holderPhoto}
            fallbackPhoto={holderPhotoFallback}
            shape={design.photoShape}
            width={Math.round(138 * u)}
            height={Math.round(176 * u)}
            borderColor={isExecutive ? accent : palette.border}
            showBorder={design.showPhotoBorder}
            isDark={palette.isDark}
          />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: px(10), minWidth: 0 }}>
            {renderField('NAME', holderName, true)}
            <div style={{ display: 'grid', gridTemplateColumns: extraFields.length > 0 ? '1fr 1fr' : '1fr', gap: px(10) }}>
              {renderField(isTeacher ? 'EMPLOYEE ID' : 'STUDENT ID', holderId)}
              {extraFields[0] ? renderField(extraFields[0].label, extraFields[0].value) : null}
            </div>
            {renderField(primaryFieldLabel, primaryFieldValue)}
            {extraFields.length > 1 && (
              <div style={{ display: 'flex', gap: px(16) }}>
                {extraFields.slice(1).map((f) => (
                  <React.Fragment key={f.label}>{renderField(f.label, f.value)}</React.Fragment>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      {(design.showDates || (!vertical && showFrontBarcode)) && (
        <div
          style={{
            padding: `${Math.round(12 * u)}px ${Math.round(26 * u)}px`,
            backgroundColor: palette.footerBg,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: px(16),
            borderTop: `1px solid ${palette.border}`,
            flexShrink: 0,
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div style={{ flex: 1 }}>{renderDatesBar(vertical)}</div>
          {!vertical && showFrontBarcode && (
            <div style={{ width: px(155), flexShrink: 0 }}>
              <CardBarcode value={holderId} color={palette.primary} height={Math.round(28 * u)} fontSize={Math.round(9 * u)} />
            </div>
          )}
        </div>
      )}
    </div>
  );
});

IdCardFront.displayName = 'IdCardFront';

export default IdCardFront;
