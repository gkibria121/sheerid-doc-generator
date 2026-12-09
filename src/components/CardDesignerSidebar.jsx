import React, { useEffect, useState } from 'react';
import { Button, Divider, Input, ScrollShadow } from '@heroui/react';
import DocumentEditorPanel from './DocumentEditorPanel';
import VerificationPanel from './VerificationPanel';
import { toIsoDateString } from '../utils/dateUtils';
import {
  BACKGROUND_GRADIENT_PRESETS,
  BACKGROUND_PATTERNS,
  BACKGROUND_SOLID_PRESETS,
  CARD_DESIGN_VARIANTS,
  CARD_SIZE_PRESETS,
  DEFAULT_CARD_DESIGN,
  getCardPixelDimensions,
  INSTITUTIONAL_ACCENT_COLORS,
  isVerticalCard,
  PHOTO_SHAPES,
} from '../utils/cardDesignConfig';

const VariantThumbnail = ({ variantId, accent, vertical }) => {
  const w = vertical ? 28 : 42;
  const h = vertical ? 42 : 28;
  const darkBg = variantId === 'executive-dark';

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="rounded border border-white/20 shrink-0 shadow-sm"
      aria-hidden="true"
    >
      <rect width={w} height={h} rx="3" fill={darkBg ? '#0f172a' : '#f8fafc'} />
      {variantId === 'classic' && (
        <>
          <rect width={w} height={vertical ? 12 : 9} fill={accent} />
          <rect x={vertical ? 8 : 4} y={vertical ? 15 : 12} width={vertical ? 12 : 9} height={vertical ? 14 : 11} rx="2" fill="#cbd5e1" />
          <rect x={vertical ? 6 : 16} y={vertical ? 32 : 13} width={vertical ? 16 : 20} height="2.5" rx="1" fill="#64748b" />
          <rect x={vertical ? 8 : 16} y={vertical ? 36 : 18} width={vertical ? 12 : 14} height="2" rx="1" fill="#94a3b8" />
        </>
      )}
      {variantId === 'modern-wave' && (
        <>
          <path d={`M0,0 L${w},0 L${w},${vertical ? 12 : 9} Q${w * 0.5},${vertical ? 18 : 14} 0,${vertical ? 11 : 8} Z`} fill={accent} />
          <circle cx={vertical ? w / 2 : 9} cy={vertical ? 22 : 17} r={vertical ? 5.5 : 4.5} fill="#cbd5e1" stroke={accent} strokeWidth="1.2" />
          <rect x={vertical ? 6 : 17} y={vertical ? 31 : 14} width={vertical ? 16 : 19} height="2.5" rx="1" fill="#475569" />
          <rect x={vertical ? 8 : 17} y={vertical ? 35 : 19} width={vertical ? 12 : 13} height="2" rx="1" fill="#94a3b8" />
        </>
      )}
      {variantId === 'sidebar' && (
        <>
          <rect width={vertical ? 5 : 13} height={h} fill={accent} />
          <rect x={vertical ? 10 : 16} y={vertical ? 12 : 6} width={vertical ? 12 : 8} height={vertical ? 14 : 11} rx="2" fill="#cbd5e1" />
          <rect x={vertical ? 8 : 27} y={vertical ? 30 : 8} width={vertical ? 16 : 11} height="2.5" rx="1" fill="#475569" />
          <rect x={vertical ? 9 : 27} y={vertical ? 34 : 13} width={vertical ? 14 : 9} height="2" rx="1" fill="#94a3b8" />
        </>
      )}
      {variantId === 'minimal' && (
        <>
          <rect width={w} height="3" fill={accent} />
          <rect x={vertical ? 8 : 4} y={vertical ? 11 : 8} width={vertical ? 12 : 9} height={vertical ? 14 : 12} rx="2" fill="#cbd5e1" />
          <rect x={vertical ? 6 : 16} y={vertical ? 29 : 10} width={vertical ? 16 : 20} height="2.5" rx="1" fill="#334155" />
          <rect x={vertical ? 8 : 16} y={vertical ? 34 : 15} width={vertical ? 12 : 14} height="2" rx="1" fill="#94a3b8" />
        </>
      )}
      {variantId === 'geometric' && (
        <>
          <polygon points={`0,0 ${w},0 ${w},${vertical ? 10 : 8} 0,${vertical ? 15 : 12}`} fill={accent} />
          <rect x={vertical ? 8 : 4} y={vertical ? 16 : 13} width={vertical ? 12 : 9} height={vertical ? 13 : 10} rx="1.5" fill="#cbd5e1" />
          <rect x={vertical ? 6 : 16} y={vertical ? 32 : 14} width={vertical ? 16 : 20} height="2.5" rx="1" fill="#475569" />
          <rect width={w} height="2.5" y={h - 2.5} fill={accent} />
        </>
      )}
      {variantId === 'executive-dark' && (
        <>
          <rect width={w} height={vertical ? 12 : 9} fill="#1e293b" />
          <rect width={w} height="1.5" y={vertical ? 12 : 9} fill={accent} />
          <rect x={vertical ? 8 : 4} y={vertical ? 16 : 12} width={vertical ? 12 : 9} height={vertical ? 13 : 11} rx="2" fill="#334155" stroke={accent} strokeWidth="0.9" />
          <rect x={vertical ? 6 : 16} y={vertical ? 32 : 14} width={vertical ? 16 : 20} height="2.5" rx="1" fill="#e2e8f0" />
          <rect x={vertical ? 8 : 16} y={vertical ? 36 : 19} width={vertical ? 12 : 14} height="2" rx="1" fill="#94a3b8" />
        </>
      )}
    </svg>
  );
};

const CardDesignerSidebar = ({
  formData,
  userMode,
  activeCanvas,
  onSwitchCanvas,
  onPatchFormData,
  onShowToast,
  cardDesign,
  onUpdateDesign,
  onResetDesign,
  onInputChange,
  onLogoUpload,
  onClearLogo,
  onPhotoUpload,
  onClearPhoto,
  onBgImageUpload,
  onClearBgImage,
  onBackBgImageUpload,
  onClearBackBgImage,
  onRegenerateData,
  sampleConfigMeta,
  onImportJsonConfig,
  onReloadJsonConfig,
  onDownloadJsonConfig,
  savedPresets,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
  printQueue,
  onAddToQueue,
  onRemoveFromQueue,
  onClearQueue,
  onOpenPrintStudio,
}) => {
  const [sidebarTab, setSidebarTab] = useState('design');
  const [presetName, setPresetName] = useState('');

  // Auto-open the Docs & Letters editor when viewing academic docs or letters,
  // but keep the verification panel open if the user is actively using it.
  useEffect(() => {
    if (activeCanvas === 'main' || activeCanvas === 'extra') {
      setSidebarTab((prev) => (prev === 'verify' ? prev : 'docs'));
    }
  }, [activeCanvas]);

  const dims = getCardPixelDimensions(cardDesign);
  const vertical = isVerticalCard(cardDesign);

  const handleOrientationChange = (nextOrientation) => {
    const currentlyVertical = isVerticalCard(cardDesign);
    const wantVertical = nextOrientation === 'vertical';
    if (currentlyVertical !== wantVertical) {
      onUpdateDesign({
        orientation: nextOrientation,
        widthMm: cardDesign.heightMm,
        heightMm: cardDesign.widthMm,
      });
    } else {
      onUpdateDesign({ orientation: nextOrientation });
    }
  };

  const handleSizePresetChange = (presetId) => {
    const preset = CARD_SIZE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    if (presetId === 'custom') {
      onUpdateDesign({ sizePreset: 'custom' });
      return;
    }
    const wantVertical = isVerticalCard(cardDesign);
    const w = wantVertical ? Math.min(preset.widthMm, preset.heightMm) : Math.max(preset.widthMm, preset.heightMm);
    const h = wantVertical ? Math.max(preset.widthMm, preset.heightMm) : Math.min(preset.widthMm, preset.heightMm);
    onUpdateDesign({
      sizePreset: presetId,
      widthMm: w,
      heightMm: h,
      orientation: wantVertical ? 'vertical' : 'horizontal',
    });
  };

  const handleCustomDimensionChange = (field, rawValue) => {
    const val = parseFloat(rawValue);
    if (Number.isNaN(val)) return;
    const clamped = Math.max(40, Math.min(140, val));
    const nextWidth = field === 'widthMm' ? clamped : cardDesign.widthMm;
    const nextHeight = field === 'heightMm' ? clamped : cardDesign.heightMm;
    onUpdateDesign({
      sizePreset: 'custom',
      widthMm: nextWidth,
      heightMm: nextHeight,
      orientation: nextHeight > nextWidth ? 'vertical' : 'horizontal',
    });
  };

  const handleSavePresetSubmit = (e) => {
    e.preventDefault();
    const trimmed = presetName.trim();
    if (!trimmed) return;
    onSavePreset(trimmed);
    setPresetName('');
  };

  return (
    <div className="w-[360px] flex-shrink-0 border-r border-divider bg-content1 z-20 flex flex-col h-full no-print">
      {/* Sidebar Header Tabs */}
      <div className="px-3 pt-3 pb-2 border-b border-divider">
        <div
          role="tablist"
          aria-label="Document & Card Editor Panels"
          className="grid grid-cols-6 gap-1 bg-content2 p-1 rounded-lg"
        >
          {[
            { id: 'design', label: 'Design' },
            { id: 'background', label: 'Style' },
            { id: 'info', label: 'Info' },
            { id: 'docs', label: 'Docs' },
            { id: 'verify', label: 'Verify' },
            { id: 'queue', label: 'Print', badge: printQueue.length },
          ].map((tab) => {
            const active = sidebarTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSidebarTab(tab.id)}
                className={`h-8 rounded-md text-[11px] font-semibold transition-colors flex items-center justify-center gap-1 px-1 ${
                  active ? 'bg-primary text-white shadow-sm' : 'text-foreground/70 hover:text-foreground hover:bg-content1/50'
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span className={`px-1 rounded-full text-[9px] font-bold ${active ? 'bg-white/25 text-white' : 'bg-primary text-white'}`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <ScrollShadow className="flex-1 p-4">
        {/* ================= TAB 1: DESIGN & DIMENSIONS ================= */}
        {sidebarTab === 'design' && (
          <div className="flex flex-col gap-4">
            {/* Orientation Switcher */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-foreground/70">
                  Card Orientation
                </label>
                <button
                  type="button"
                  onClick={() => handleOrientationChange(vertical ? 'horizontal' : 'vertical')}
                  className="text-[11px] text-primary hover:underline font-medium"
                >
                  Swap W ↔ H
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={!vertical}
                  onClick={() => handleOrientationChange('horizontal')}
                  className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border text-xs font-semibold transition-all ${
                    !vertical
                      ? 'border-primary bg-primary/15 text-primary shadow-sm'
                      : 'border-divider bg-content2/60 text-foreground/75 hover:bg-content2'
                  }`}
                >
                  <span className="inline-block w-6 h-4 rounded-sm border-2 border-current" aria-hidden="true" />
                  <span>Horizontal</span>
                </button>
                <button
                  type="button"
                  aria-pressed={vertical}
                  onClick={() => handleOrientationChange('vertical')}
                  className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border text-xs font-semibold transition-all ${
                    vertical
                      ? 'border-primary bg-primary/15 text-primary shadow-sm'
                      : 'border-divider bg-content2/60 text-foreground/75 hover:bg-content2'
                  }`}
                >
                  <span className="inline-block w-4 h-6 rounded-sm border-2 border-current" aria-hidden="true" />
                  <span>Vertical</span>
                </button>
              </div>
            </div>

            <Divider />

            {/* Design Variants */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-foreground/70">
                  Design Variant
                </label>
                <span className="text-[11px] text-foreground/50">{CARD_DESIGN_VARIANTS.length} styles</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {CARD_DESIGN_VARIANTS.map((v) => {
                  const selected = cardDesign.variant === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        const updates = { variant: v.id };
                        if (v.id === 'executive-dark' && cardDesign.bgType === 'solid' && cardDesign.bgColor === '#ffffff') {
                          updates.bgColor = '#0f172a';
                        } else if (v.id !== 'executive-dark' && cardDesign.variant === 'executive-dark' && cardDesign.bgColor === '#0f172a') {
                          updates.bgColor = '#ffffff';
                        }
                        onUpdateDesign(updates);
                      }}
                      className={`flex items-center gap-3 p-2 rounded-lg border text-left transition-all ${
                        selected
                          ? 'border-primary bg-primary/12 shadow-sm'
                          : 'border-divider bg-content2/40 hover:bg-content2'
                      }`}
                    >
                      <VariantThumbnail variantId={v.id} accent={cardDesign.accentColor} vertical={vertical} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-foreground">{v.name}</span>
                          {selected && <span className="text-[10px] font-bold text-primary">Active ✓</span>}
                        </div>
                        <p className="text-[11px] text-foreground/60 leading-tight mt-0.5 truncate">{v.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <Divider />

            {/* Card Size & Custom Dimensions */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-foreground/70">
                  Card Size &amp; Dimensions
                </label>
                <span className="text-[11px] font-mono text-foreground/60">
                  {dims.widthMm.toFixed(1)} × {dims.heightMm.toFixed(1)} mm
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {CARD_SIZE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={cardDesign.sizePreset === preset.id}
                    onClick={() => handleSizePresetChange(preset.id)}
                    className={`px-2.5 py-1.5 rounded-md border text-left transition-all ${
                      cardDesign.sizePreset === preset.id
                        ? 'border-primary bg-primary/15 text-primary'
                        : 'border-divider bg-content2/40 text-foreground/80 hover:bg-content2'
                    }`}
                  >
                    <div className="text-[11px] font-bold leading-tight">{preset.name}</div>
                    <div className="text-[10px] opacity-70">
                      {preset.id === 'custom' ? 'Any mm size' : `${preset.widthMm} × ${preset.heightMm} mm`}
                    </div>
                  </button>
                ))}
              </div>

              {/* Width & Height sliders / number inputs */}
              <div className="grid grid-cols-2 gap-3 bg-content2/40 p-2.5 rounded-lg border border-divider">
                <div>
                  <label htmlFor="card-width-mm" className="block text-[11px] font-semibold text-foreground/75 mb-1">
                    Width (mm)
                  </label>
                  <input
                    id="card-width-mm"
                    type="number"
                    min="40"
                    max="140"
                    step="0.5"
                    value={cardDesign.widthMm}
                    onChange={(e) => handleCustomDimensionChange('widthMm', e.target.value)}
                    className="w-full px-2 py-1 text-xs rounded border border-divider bg-content1 text-foreground font-mono"
                  />
                  <input
                    type="range"
                    aria-label="Card width in millimeters"
                    min="40"
                    max="130"
                    step="0.5"
                    value={cardDesign.widthMm}
                    onChange={(e) => handleCustomDimensionChange('widthMm', e.target.value)}
                    className="w-full mt-1.5 designer-range"
                  />
                </div>
                <div>
                  <label htmlFor="card-height-mm" className="block text-[11px] font-semibold text-foreground/75 mb-1">
                    Height (mm)
                  </label>
                  <input
                    id="card-height-mm"
                    type="number"
                    min="40"
                    max="140"
                    step="0.5"
                    value={cardDesign.heightMm}
                    onChange={(e) => handleCustomDimensionChange('heightMm', e.target.value)}
                    className="w-full px-2 py-1 text-xs rounded border border-divider bg-content1 text-foreground font-mono"
                  />
                  <input
                    type="range"
                    aria-label="Card height in millimeters"
                    min="40"
                    max="130"
                    step="0.5"
                    value={cardDesign.heightMm}
                    onChange={(e) => handleCustomDimensionChange('heightMm', e.target.value)}
                    className="w-full mt-1.5 designer-range"
                  />
                </div>
                <div className="col-span-2 flex items-center justify-between text-[10px] text-foreground/60 font-mono border-t border-divider/60 pt-1.5">
                  <span>Print @ 300 DPI: {dims.dpi300Width} × {dims.dpi300Height} px</span>
                  <span>{vertical ? 'Portrait' : 'Landscape'}</span>
                </div>
              </div>

              {/* Corner Radius */}
              <div className="bg-content2/40 p-2.5 rounded-lg border border-divider">
                <div className="flex justify-between items-center mb-1">
                  <label htmlFor="corner-radius" className="text-[11px] font-semibold text-foreground/75">
                    Corner Radius
                  </label>
                  <span className="text-[11px] font-mono text-foreground/60">{cardDesign.borderRadius}px</span>
                </div>
                <input
                  id="corner-radius"
                  type="range"
                  min="0"
                  max="36"
                  step="1"
                  value={cardDesign.borderRadius}
                  onChange={(e) => onUpdateDesign({ borderRadius: Number(e.target.value) })}
                  className="w-full designer-range"
                />
              </div>
            </div>

            <Divider />

            {/* Photo Style */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-2">
                Photo Frame Shape
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {PHOTO_SHAPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={cardDesign.photoShape === s.id}
                    onClick={() => onUpdateDesign({ photoShape: s.id })}
                    className={`py-1.5 px-1 rounded-md border text-[11px] font-semibold text-center transition-all ${
                      cardDesign.photoShape === s.id
                        ? 'border-primary bg-primary/15 text-primary'
                        : 'border-divider bg-content2/40 text-foreground/75 hover:bg-content2'
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>

            <Divider />

            {/* Card Elements Toggles */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground/70">
                Card Elements
              </label>

              <div className="flex flex-col gap-2 text-xs">
                <label className="designer-checkbox-label flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cardDesign.showPhotoBorder}
                    onChange={(e) => onUpdateDesign({ showPhotoBorder: e.target.checked })}
                  />
                  <span>Photo Accent Border</span>
                </label>

                <label className="designer-checkbox-label flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cardDesign.showDates}
                    onChange={(e) => onUpdateDesign({ showDates: e.target.checked })}
                  />
                  <span>Issue &amp; Valid Until Dates</span>
                </label>

                <label className="designer-checkbox-label flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cardDesign.showExtraFields}
                    onChange={(e) => onUpdateDesign({ showExtraFields: e.target.checked })}
                  />
                  <span>Extra Fields (Major, Year, Blood Group)</span>
                </label>

                <label className="designer-checkbox-label flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cardDesign.showMagneticStripe}
                    onChange={(e) => onUpdateDesign({ showMagneticStripe: e.target.checked })}
                  />
                  <span>Magnetic Stripe (Back)</span>
                </label>

                <label className="designer-checkbox-label flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cardDesign.showSignature}
                    onChange={(e) => onUpdateDesign({ showSignature: e.target.checked })}
                  />
                  <span>Signature Block (Back)</span>
                </label>

                <label className="designer-checkbox-label flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cardDesign.showLogoWatermark}
                    onChange={(e) => onUpdateDesign({ showLogoWatermark: e.target.checked })}
                  />
                  <span>Subtle Crest Watermark</span>
                </label>

                <label className="designer-checkbox-label flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cardDesign.showLanyardSlot}
                    onChange={(e) => onUpdateDesign({ showLanyardSlot: e.target.checked })}
                  />
                  <span>Lanyard Punch Slot Guide</span>
                </label>
              </div>

              {/* Barcode Placement */}
              <div className="mt-1">
                <label className="block text-[11px] font-semibold text-foreground/75 mb-1.5">
                  ID Barcode Placement
                </label>
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { id: 'none', label: 'Off' },
                    { id: 'front', label: 'Front' },
                    { id: 'back', label: 'Back' },
                    { id: 'both', label: 'Both' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={(cardDesign.showBarcode ? cardDesign.barcodeLocation : 'none') === opt.id}
                      onClick={() =>
                        onUpdateDesign({
                          showBarcode: opt.id !== 'none',
                          barcodeLocation: opt.id,
                        })
                      }
                      className={`py-1 rounded text-[11px] font-semibold border transition-all ${
                        (cardDesign.showBarcode ? cardDesign.barcodeLocation : 'none') === opt.id
                          ? 'border-primary bg-primary/15 text-primary'
                          : 'border-divider bg-content2/40 text-foreground/75 hover:bg-content2'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Button size="sm" variant="flat" color="default" onClick={onResetDesign} className="mt-1">
              Reset Design to Default
            </Button>
          </div>
        )}

        {/* ================= TAB 2: BACKGROUND & COLORS ================= */}
        {sidebarTab === 'background' && (
          <div className="flex flex-col gap-4">
            {/* School / Accent Brand Colors */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-2">
                School Brand &amp; Header Color
              </label>
              <div className="grid grid-cols-4 gap-2 mb-2.5">
                {INSTITUTIONAL_ACCENT_COLORS.map((c) => {
                  const active = cardDesign.accentColor.toLowerCase() === c.value.toLowerCase();
                  return (
                    <button
                      key={c.value}
                      type="button"
                      title={c.name}
                      aria-label={`Set brand color to ${c.name}`}
                      aria-pressed={active}
                      onClick={() => onUpdateDesign({ accentColor: c.value, secondaryColor: c.secondary })}
                      className={`h-8 rounded-md border flex items-center justify-center text-white text-xs font-bold transition-transform color-swatch ${
                        active ? 'ring-2 ring-white scale-105 border-white' : 'border-white/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.value }}
                    >
                      {active ? '✓' : ''}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center gap-2 bg-content2/50 px-2.5 py-1.5 rounded-lg border border-divider cursor-pointer">
                  <input
                    type="color"
                    value={cardDesign.accentColor}
                    onChange={(e) => onUpdateDesign({ accentColor: e.target.value })}
                    className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                  />
                  <div className="text-[11px] leading-tight">
                    <div className="font-semibold text-foreground/80">Primary</div>
                    <div className="font-mono text-[10px] text-foreground/55 uppercase">{cardDesign.accentColor}</div>
                  </div>
                </label>

                <label className="flex items-center gap-2 bg-content2/50 px-2.5 py-1.5 rounded-lg border border-divider cursor-pointer">
                  <input
                    type="color"
                    value={cardDesign.secondaryColor}
                    onChange={(e) => onUpdateDesign({ secondaryColor: e.target.value })}
                    className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                  />
                  <div className="text-[11px] leading-tight">
                    <div className="font-semibold text-foreground/80">Secondary</div>
                    <div className="font-mono text-[10px] text-foreground/55 uppercase">{cardDesign.secondaryColor}</div>
                  </div>
                </label>
              </div>
            </div>

            <Divider />

            {/* Background Mode Switcher */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-2">
                Card Background Type
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'solid', label: 'Solid' },
                  { id: 'gradient', label: 'Gradient' },
                  { id: 'pattern', label: 'Pattern' },
                  { id: 'image', label: 'Image' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={cardDesign.bgType === mode.id}
                    onClick={() => onUpdateDesign({ bgType: mode.id })}
                    className={`py-2 rounded-lg border text-xs font-semibold transition-all ${
                      cardDesign.bgType === mode.id
                        ? 'border-primary bg-primary/15 text-primary'
                        : 'border-divider bg-content2/40 text-foreground/75 hover:bg-content2'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* SOLID BACKGROUND CONTROLS */}
            {cardDesign.bgType === 'solid' && (
              <div className="flex flex-col gap-3 bg-content2/40 p-3 rounded-lg border border-divider">
                <div className="grid grid-cols-4 gap-2">
                  {BACKGROUND_SOLID_PRESETS.map((preset) => {
                    const active = cardDesign.bgColor.toLowerCase() === preset.value.toLowerCase();
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        title={preset.name}
                        aria-label={`Set background to ${preset.name}`}
                        aria-pressed={active}
                        onClick={() => onUpdateDesign({ bgColor: preset.value })}
                        className={`h-8 rounded-md border flex items-center justify-center text-xs font-bold color-swatch ${
                          active ? 'ring-2 ring-primary border-primary' : 'border-white/25'
                        }`}
                        style={{
                          backgroundColor: preset.value,
                          color: preset.value === '#0f172a' || preset.value === '#18181b' ? '#fff' : '#0f172a',
                        }}
                      >
                        {active ? '✓' : ''}
                      </button>
                    );
                  })}
                </div>
                <label className="flex items-center justify-between bg-content1 px-2.5 py-1.5 rounded border border-divider cursor-pointer">
                  <span className="text-xs font-medium text-foreground/80">Custom Background Color</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-foreground/60 uppercase">{cardDesign.bgColor}</span>
                    <input
                      type="color"
                      value={cardDesign.bgColor}
                      onChange={(e) => onUpdateDesign({ bgColor: e.target.value })}
                      className="w-6 h-6 border-0 bg-transparent cursor-pointer"
                    />
                  </div>
                </label>
              </div>
            )}

            {/* GRADIENT BACKGROUND CONTROLS */}
            {cardDesign.bgType === 'gradient' && (
              <div className="flex flex-col gap-3 bg-content2/40 p-3 rounded-lg border border-divider">
                <div className="grid grid-cols-2 gap-1.5">
                  {BACKGROUND_GRADIENT_PRESETS.map((g) => (
                    <button
                      key={g.name}
                      type="button"
                      onClick={() =>
                        onUpdateDesign({
                          bgColor: g.color1,
                          bgColor2: g.color2,
                          bgGradientAngle: g.angle,
                        })
                      }
                      className="flex items-center gap-2 p-1.5 rounded-md border border-divider bg-content1/80 hover:border-primary text-left"
                    >
                      <span
                        className="w-6 h-6 rounded shrink-0 border border-white/20 color-swatch"
                        style={{ background: `linear-gradient(${g.angle}deg, ${g.color1}, ${g.color2})` }}
                      />
                      <span className="text-[11px] font-semibold truncate">{g.name}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-2 bg-content1 px-2 py-1.5 rounded border border-divider cursor-pointer">
                    <input
                      type="color"
                      value={cardDesign.bgColor}
                      onChange={(e) => onUpdateDesign({ bgColor: e.target.value })}
                      className="w-6 h-6 border-0 bg-transparent cursor-pointer"
                    />
                    <span className="text-[11px] font-medium">Start</span>
                  </label>
                  <label className="flex items-center gap-2 bg-content1 px-2 py-1.5 rounded border border-divider cursor-pointer">
                    <input
                      type="color"
                      value={cardDesign.bgColor2}
                      onChange={(e) => onUpdateDesign({ bgColor2: e.target.value })}
                      className="w-6 h-6 border-0 bg-transparent cursor-pointer"
                    />
                    <span className="text-[11px] font-medium">End</span>
                  </label>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="font-semibold text-foreground/75">Gradient Angle</span>
                    <span className="font-mono text-foreground/60">{cardDesign.bgGradientAngle}°</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Gradient angle"
                    min="0"
                    max="360"
                    step="5"
                    value={cardDesign.bgGradientAngle}
                    onChange={(e) => onUpdateDesign({ bgGradientAngle: Number(e.target.value) })}
                    className="w-full designer-range"
                  />
                </div>
              </div>
            )}

            {/* PATTERN BACKGROUND CONTROLS */}
            {cardDesign.bgType === 'pattern' && (
              <div className="flex flex-col gap-3 bg-content2/40 p-3 rounded-lg border border-divider">
                <div className="grid grid-cols-2 gap-1.5">
                  {BACKGROUND_PATTERNS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={cardDesign.bgPattern === p.id}
                      onClick={() => onUpdateDesign({ bgPattern: p.id })}
                      className={`px-2.5 py-1.5 rounded-md border text-[11px] font-semibold text-left ${
                        cardDesign.bgPattern === p.id
                          ? 'border-primary bg-primary/15 text-primary'
                          : 'border-divider bg-content1 text-foreground/80 hover:bg-content2'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-2 bg-content1 px-2 py-1.5 rounded border border-divider cursor-pointer">
                    <input
                      type="color"
                      value={cardDesign.bgColor}
                      onChange={(e) => onUpdateDesign({ bgColor: e.target.value })}
                      className="w-6 h-6 border-0 bg-transparent cursor-pointer"
                    />
                    <span className="text-[11px] font-medium">Base</span>
                  </label>
                  <label className="flex items-center gap-2 bg-content1 px-2 py-1.5 rounded border border-divider cursor-pointer">
                    <input
                      type="color"
                      value={cardDesign.bgPatternColor}
                      onChange={(e) => onUpdateDesign({ bgPatternColor: e.target.value })}
                      className="w-6 h-6 border-0 bg-transparent cursor-pointer"
                    />
                    <span className="text-[11px] font-medium">Pattern</span>
                  </label>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="font-semibold text-foreground/75">Pattern Opacity</span>
                    <span className="font-mono text-foreground/60">{Math.round(cardDesign.bgPatternOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Pattern opacity"
                    min="0.05"
                    max="0.7"
                    step="0.05"
                    value={cardDesign.bgPatternOpacity}
                    onChange={(e) => onUpdateDesign({ bgPatternOpacity: Number(e.target.value) })}
                    className="w-full designer-range"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="font-semibold text-foreground/75">Pattern Scale</span>
                    <span className="font-mono text-foreground/60">{cardDesign.bgPatternScale}px</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Pattern scale"
                    min="10"
                    max="42"
                    step="2"
                    value={cardDesign.bgPatternScale}
                    onChange={(e) => onUpdateDesign({ bgPatternScale: Number(e.target.value) })}
                    className="w-full designer-range"
                  />
                </div>
              </div>
            )}

            {/* IMAGE BACKGROUND CONTROLS */}
            {cardDesign.bgType === 'image' && (
              <div className="flex flex-col gap-3 bg-content2/40 p-3 rounded-lg border border-divider">
                <div>
                  <label className="block text-[11px] font-semibold text-foreground/80 mb-1.5">
                    Front Background Image
                  </label>
                  <div className="flex gap-2">
                    <Button as="label" size="sm" color="primary" variant="flat" className="flex-1 cursor-pointer">
                      {cardDesign.bgImage ? 'Replace Image' : 'Upload Background'}
                      <input type="file" accept="image/*" onChange={onBgImageUpload} className="hidden" />
                    </Button>
                    {cardDesign.bgImage && (
                      <Button size="sm" color="danger" variant="flat" onClick={onClearBgImage}>
                        Clear
                      </Button>
                    )}
                  </div>
                  <input
                    type="url"
                    placeholder="Or paste background image URL (https://... or /path.png)"
                    value={cardDesign.bgImage && !cardDesign.bgImage.startsWith('data:') ? cardDesign.bgImage : ''}
                    onChange={(e) => onUpdateDesign({ bgType: 'image', bgImage: e.target.value || null })}
                    className="w-full mt-2 px-2.5 py-1.5 text-[11px] rounded-md border border-divider bg-content1 text-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                {cardDesign.bgImage && (
                  <div className="h-20 rounded-md overflow-hidden border border-divider bg-black/30">
                    <img src={cardDesign.bgImage} alt="Uploaded card background preview" className="w-full h-full object-cover" />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-foreground/75 mb-1">Image Fit</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {['cover', 'contain', 'fill'].map((fit) => (
                      <button
                        key={fit}
                        type="button"
                        aria-pressed={cardDesign.bgImageFit === fit}
                        onClick={() => onUpdateDesign({ bgImageFit: fit })}
                        className={`py-1 rounded border text-[11px] font-semibold capitalize ${
                          cardDesign.bgImageFit === fit
                            ? 'border-primary bg-primary/15 text-primary'
                            : 'border-divider bg-content1 text-foreground/75'
                        }`}
                      >
                        {fit}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Readability Tint Overlay */}
                <div className="border-t border-divider pt-2.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-foreground/75">Readability Tint Overlay</span>
                    <input
                      type="color"
                      aria-label="Overlay tint color"
                      value={cardDesign.bgOverlayColor}
                      onChange={(e) => onUpdateDesign({ bgOverlayColor: e.target.value })}
                      className="w-6 h-6 border-0 bg-transparent cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-foreground/65">Overlay Opacity</span>
                      <span className="font-mono text-foreground/60">{Math.round(cardDesign.bgOverlayOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Overlay opacity"
                      min="0"
                      max="0.85"
                      step="0.05"
                      value={cardDesign.bgOverlayOpacity}
                      onChange={(e) => onUpdateDesign({ bgOverlayOpacity: Number(e.target.value) })}
                      className="w-full designer-range"
                    />
                  </div>
                </div>

                {/* Optional separate Back background image */}
                <div className="border-t border-divider pt-2.5">
                  <label className="block text-[11px] font-semibold text-foreground/80 mb-1.5">
                    Back Side Image (Optional)
                  </label>
                  <div className="flex gap-2">
                    <Button as="label" size="sm" variant="flat" className="flex-1 cursor-pointer">
                      {cardDesign.backBgImage ? 'Replace Back Image' : 'Upload Back Image'}
                      <input type="file" accept="image/*" onChange={onBackBgImageUpload} className="hidden" />
                    </Button>
                    {cardDesign.backBgImage && (
                      <Button size="sm" color="danger" variant="flat" onClick={onClearBackBgImage}>
                        Clear
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )}

            <Divider />

            {/* Text Contrast & Back Sync */}
            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1.5">
                  Text Contrast Theme
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'auto', label: 'Auto' },
                    { id: 'dark', label: 'Dark Text' },
                    { id: 'light', label: 'Light Text' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      aria-pressed={cardDesign.textTheme === mode.id}
                      onClick={() => onUpdateDesign({ textTheme: mode.id })}
                      className={`py-1.5 rounded-md border text-xs font-semibold ${
                        cardDesign.textTheme === mode.id
                          ? 'border-primary bg-primary/15 text-primary'
                          : 'border-divider bg-content2/40 text-foreground/75'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="designer-checkbox-label flex items-center gap-2.5 text-xs cursor-pointer bg-content2/40 p-2.5 rounded-lg border border-divider">
                <input
                  type="checkbox"
                  checked={cardDesign.applyBgToBack}
                  onChange={(e) => onUpdateDesign({ applyBgToBack: e.target.checked })}
                />
                <span>Apply Front Background to Card Back</span>
              </label>
            </div>
          </div>
        )}

        {/* ================= TAB 3: CARD INFO / CONTENT ================= */}
        {sidebarTab === 'info' && (
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-primary">
                {userMode === 'student' ? 'Student Details' : 'Faculty / Staff Details'}
              </h3>
              <Button color="secondary" variant="flat" size="sm" onClick={onRegenerateData}>
                Random Sample
              </Button>
            </div>

            {/* Configurable JSON Data Source Controls */}
            <div className="bg-content2/50 p-2.5 rounded-lg border border-divider flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-foreground/75">
                  JSON Data Source
                </span>
                <span className="text-[10px] font-mono text-primary">
                  {sampleConfigMeta?.source || 'sample-data.json'}
                </span>
              </div>
              <div className="text-[10px] text-foreground/60 font-mono">
                {sampleConfigMeta?.institutionsCount || 0} schools · {sampleConfigMeta?.studentsCount || 0} students · {sampleConfigMeta?.facultyCount || 0} faculty
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <Button as="label" size="sm" variant="flat" color="primary" className="cursor-pointer text-[11px] h-7 min-w-0 px-2">
                  Import JSON
                  <input type="file" accept="application/json,.json" onChange={onImportJsonConfig} className="hidden" />
                </Button>
                <Button size="sm" variant="flat" className="text-[11px] h-7 min-w-0 px-2" onClick={onReloadJsonConfig}>
                  Reload File
                </Button>
                <Button size="sm" variant="flat" className="text-[11px] h-7 min-w-0 px-2" onClick={onDownloadJsonConfig}>
                  Export JSON
                </Button>
              </div>
            </div>

            {/* Uploads & Direct Image Links */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-content2/40 p-2 rounded-lg border border-divider flex flex-col gap-1.5">
                <label className="text-[11px] font-semibold text-foreground/80">School / Uni Logo</label>
                <div className="flex gap-1">
                  <Button as="label" variant="flat" size="sm" className="flex-1 cursor-pointer text-xs">
                    Upload
                    <input type="file" accept="image/*" onChange={onLogoUpload} className="hidden" />
                  </Button>
                  {formData.universityLogo && (
                    <Button isIconOnly size="sm" variant="light" color="danger" onClick={onClearLogo} aria-label="Clear logo">
                      ✕
                    </Button>
                  )}
                </div>
                <input
                  type="text"
                  name="universityLogo"
                  placeholder="Logo URL or /path"
                  value={formData.universityLogo && !formData.universityLogo.startsWith('data:') ? formData.universityLogo : ''}
                  onChange={onInputChange}
                  className="w-full px-2 py-1 text-[10px] rounded border border-divider bg-content1 text-foreground font-mono"
                />
              </div>
              <div className="bg-content2/40 p-2 rounded-lg border border-divider flex flex-col gap-1.5">
                <label className="text-[11px] font-semibold text-foreground/80">
                  {userMode === 'student' ? 'Student Photo' : 'Faculty Photo'}
                </label>
                <div className="flex gap-1">
                  <Button as="label" variant="flat" size="sm" className="flex-1 cursor-pointer text-xs">
                    Upload
                    <input type="file" accept="image/*" onChange={onPhotoUpload} className="hidden" />
                  </Button>
                  {(userMode === 'student' ? formData.studentPhoto : formData.teacherPhoto) && (
                    <Button isIconOnly size="sm" variant="light" color="danger" onClick={onClearPhoto} aria-label="Clear photo">
                      ✕
                    </Button>
                  )}
                </div>
                <input
                  type="text"
                  name={userMode === 'student' ? 'studentPhoto' : 'teacherPhoto'}
                  placeholder="Photo URL or /path"
                  value={
                    ((userMode === 'student' ? formData.studentPhoto : formData.teacherPhoto) || '').startsWith('data:')
                      ? ''
                      : (userMode === 'student' ? formData.studentPhoto : formData.teacherPhoto) || ''
                  }
                  onChange={onInputChange}
                  className="w-full px-2 py-1 text-[10px] rounded border border-divider bg-content1 text-foreground font-mono"
                />
              </div>
            </div>

            <Divider />
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground/60">Institution</h4>
            <Input
              label="School / University Name"
              name="universityName"
              value={formData.universityName || ''}
              onChange={onInputChange}
              variant="bordered"
              labelPlacement="outside"
              size="sm"
            />
            <Input
              label="Card Title / Subtitle"
              name={userMode === 'student' ? 'cardSubtitle' : 'idCardSubtitle'}
              value={(userMode === 'student' ? formData.cardSubtitle : formData.idCardSubtitle) || ''}
              onChange={onInputChange}
              variant="bordered"
              labelPlacement="outside"
              size="sm"
            />

            <Divider />
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground/60">
              {userMode === 'student' ? 'Student Info' : 'Faculty / Staff Info'}
            </h4>

            {userMode === 'student' ? (
              <>
                <Input label="Full Name" name="studentName" value={formData.studentName || ''} onChange={onInputChange} variant="bordered" labelPlacement="outside" size="sm" />
                <Input label="Student ID Number" name="studentID" value={formData.studentID || ''} onChange={onInputChange} variant="bordered" labelPlacement="outside" size="sm" />
                <Input label="Faculty / School / Division" name="college" value={formData.college || ''} onChange={onInputChange} variant="bordered" labelPlacement="outside" size="sm" />
                <Input label="Major / Program" name="major" value={formData.major || ''} onChange={onInputChange} variant="bordered" labelPlacement="outside" size="sm" />
              </>
            ) : (
              <>
                <Input label="Full Name" name="teacherFullName" value={formData.teacherFullName || ''} onChange={onInputChange} variant="bordered" labelPlacement="outside" size="sm" />
                <Input label="Employee ID Number" name="employeeID" value={formData.employeeID || ''} onChange={onInputChange} variant="bordered" labelPlacement="outside" size="sm" />
                <Input label="Department" name="department" value={formData.department || ''} onChange={onInputChange} variant="bordered" labelPlacement="outside" size="sm" />
                <Input label="Position / Title" name="position" value={formData.position || ''} onChange={onInputChange} variant="bordered" labelPlacement="outside" size="sm" />
              </>
            )}

            <div className="grid grid-cols-2 gap-2">
              <Input
                label={userMode === 'student' ? 'Year / Grade' : 'Campus'}
                name="academicYear"
                value={formData.academicYear || ''}
                onChange={onInputChange}
                variant="bordered"
                labelPlacement="outside"
                size="sm"
              />
              <Input
                label="Blood Group"
                name="bloodGroup"
                value={formData.bloodGroup || ''}
                onChange={onInputChange}
                variant="bordered"
                labelPlacement="outside"
                size="sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="card-issue-date-input" className="text-xs font-medium text-foreground">
                  Issue Date
                </label>
                <input
                  id="card-issue-date-input"
                  type="date"
                  name={userMode === 'student' ? 'cardIssueDate' : 'idIssueDate'}
                  value={toIsoDateString(userMode === 'student' ? formData.cardIssueDate : formData.idIssueDate)}
                  onChange={onInputChange}
                  className="w-full h-8 px-2 rounded-lg border border-divider bg-content2/40 text-xs font-mono text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="card-valid-date-input" className="text-xs font-medium text-foreground">
                  Valid Until
                </label>
                <input
                  id="card-valid-date-input"
                  type="date"
                  name={userMode === 'student' ? 'cardValidDate' : 'idValidDate'}
                  value={toIsoDateString(userMode === 'student' ? formData.cardValidDate : formData.idValidDate)}
                  onChange={onInputChange}
                  className="w-full h-8 px-2 rounded-lg border border-divider bg-content2/40 text-xs font-mono text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                />
              </div>
            </div>

            <Divider />
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground/60">Back Side Content</h4>
            <Input
              label="Address"
              name="address"
              value={formData.address || ''}
              onChange={onInputChange}
              variant="bordered"
              labelPlacement="outside"
              size="sm"
            />
            <Input
              label="Emergency / Return Contact"
              name="emergencyContact"
              value={formData.emergencyContact || ''}
              onChange={onInputChange}
              variant="bordered"
              labelPlacement="outside"
              size="sm"
            />
            <div>
              <label htmlFor="card-notice-textarea" className="block text-xs font-medium text-foreground mb-1">
                Return Policy / Back Notice
              </label>
              <textarea
                id="card-notice-textarea"
                name="cardNotice"
                rows={3}
                value={formData.cardNotice || ''}
                onChange={onInputChange}
                className="w-full rounded-lg border border-divider bg-transparent px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        )}

        {/* ================= TAB 4: ACADEMIC DOCS & LETTERS EDITOR ================= */}
        {sidebarTab === 'docs' && (
          <DocumentEditorPanel
            formData={formData}
            userMode={userMode}
            activeCanvas={activeCanvas}
            onSwitchCanvas={onSwitchCanvas}
            onPatchFormData={onPatchFormData}
            onShowToast={onShowToast}
          />
        )}

        {/* ================= TAB 5: VERIFICATION READINESS ================= */}
        {sidebarTab === 'verify' && (
          <VerificationPanel
            formData={formData}
            userMode={userMode}
            onPatchFormData={onPatchFormData}
            onShowToast={onShowToast}
            onLogoUpload={onLogoUpload}
            onClearLogo={onClearLogo}
            onSwitchCanvas={onSwitchCanvas}
          />
        )}

        {/* ================= TAB 6: PRINT QUEUE & SCHOOL PRESETS ================= */}
        {sidebarTab === 'queue' && (
          <div className="flex flex-col gap-4">
            {/* Batch Print Queue */}
            <div className="bg-content2/40 p-3 rounded-lg border border-divider flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
                  Batch Print Queue ({printQueue.length})
                </h3>
                {printQueue.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearQueue}
                    className="text-[11px] text-danger hover:underline font-medium"
                  >
                    Clear All
                  </button>
                )}
              </div>
              <p className="text-[11px] text-foreground/65 leading-relaxed">
                Design your school template once, then add each student or staff card to the queue to print an entire multi-card sheet or PVC batch.
              </p>
              <div className="flex gap-2">
                <Button size="sm" color="primary" variant="flat" className="flex-1 font-semibold" onClick={onAddToQueue}>
                  + Add Current Card
                </Button>
                <Button size="sm" color="success" className="flex-1 font-semibold" onClick={onOpenPrintStudio}>
                  Open Print Studio
                </Button>
              </div>

              {printQueue.length > 0 && (
                <div className="flex flex-col gap-1.5 mt-1 max-h-52 overflow-y-auto pr-1">
                  {printQueue.map((item, idx) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 bg-content1 px-2.5 py-1.5 rounded-md border border-divider"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-foreground truncate">
                          {idx + 1}. {item.role === 'teacher' ? item.data.teacherFullName : item.data.studentName}
                        </div>
                        <div className="text-[10px] text-foreground/55 font-mono truncate">
                          {item.role === 'teacher' ? item.data.employeeID : item.data.studentID} · {item.design.widthMm}×{item.design.heightMm}mm
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveFromQueue(item.id)}
                        className="text-xs text-danger/80 hover:text-danger px-1.5 py-0.5"
                        aria-label={`Remove queued card ${idx + 1}`}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Divider />

            {/* Saved School Design Templates */}
            <div className="flex flex-col gap-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-foreground/70">
                Saved School Templates
              </h3>
              <p className="text-[11px] text-foreground/60">
                Save your current layout, size, colors, and background so you can reuse them for different universities or schools.
              </p>

              <form onSubmit={handleSavePresetSubmit} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Lincoln High Vertical"
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-divider bg-content2/50 text-foreground focus:outline-none focus:border-primary"
                />
                <Button type="submit" size="sm" color="secondary" variant="flat" isDisabled={!presetName.trim()}>
                  Save
                </Button>
              </form>

              {savedPresets.length === 0 ? (
                <div className="text-[11px] text-foreground/50 italic py-2 text-center border border-dashed border-divider rounded-lg">
                  No saved school templates yet.
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {savedPresets.map((preset) => (
                    <div
                      key={preset.id}
                      className="flex items-center justify-between gap-2 bg-content2/40 px-2.5 py-2 rounded-lg border border-divider"
                    >
                      <button
                        type="button"
                        onClick={() => onLoadPreset(preset)}
                        className="flex-1 text-left min-w-0 hover:text-primary"
                      >
                        <div className="text-xs font-bold truncate">{preset.name}</div>
                        <div className="text-[10px] text-foreground/55 capitalize">
                          {preset.design.variant} · {preset.design.orientation} ({preset.design.widthMm}×{preset.design.heightMm}mm)
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePreset(preset.id)}
                        className="text-xs text-danger/80 hover:text-danger px-1.5"
                        aria-label={`Delete template ${preset.name}`}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </ScrollShadow>
    </div>
  );
};

export default CardDesignerSidebar;
