import React, { useEffect, useMemo, useState } from 'react';
import { Button, Divider } from '@heroui/react';
import IdCardFront from './IdCardFront';
import IdCardBack from './IdCardBack';
import { getCardPixelDimensions } from '../utils/cardDesignConfig';

const SHEET_SPECS = {
  'pvc-single': { name: 'Direct PVC Card Printer (Exact Card Size)', widthMm: null, heightMm: null },
  a4: { name: 'A4 Sheet (210 × 297 mm)', widthMm: 210, heightMm: 297 },
  letter: { name: 'US Letter (215.9 × 279.4 mm)', widthMm: 215.9, heightMm: 279.4 },
};

// Renders a single card side at exact physical mm size (using CSS scale from pixel dimensions)
const PhysicalCardBox = ({ item, side, showCutMarks, scaleFactor = 1 }) => {
  const dims = getCardPixelDimensions(item.design);
  // 1mm = 3.7795275591 CSS px at 96dpi
  const cssPxPerMm = 3.7795275591;
  const targetWidthPx = dims.widthMm * cssPxPerMm;
  const targetHeightPx = dims.heightMm * cssPxPerMm;
  const innerScale = targetWidthPx / dims.widthPx;

  const boxWidthMm = dims.widthMm * scaleFactor;
  const boxHeightMm = dims.heightMm * scaleFactor;

  return (
    <div
      style={{
        position: 'relative',
        width: `${boxWidthMm}mm`,
        height: `${boxHeightMm}mm`,
        flexShrink: 0,
      }}
    >
      {/* Optional Corner Crop / Cut Marks */}
      {showCutMarks && (
        <>
          <span className="crop-mark crop-tl" />
          <span className="crop-mark crop-tr" />
          <span className="crop-mark crop-bl" />
          <span className="crop-mark crop-br" />
        </>
      )}
      <div
        style={{
          width: `${dims.widthPx}px`,
          height: `${dims.heightPx}px`,
          transform: `scale(${innerScale * scaleFactor})`,
          transformOrigin: 'top left',
          overflow: 'hidden',
        }}
      >
        {side === 'front' ? (
          <IdCardFront data={item.data} design={item.design} role={item.role} />
        ) : (
          <IdCardBack data={item.data} design={item.design} role={item.role} />
        )}
      </div>
    </div>
  );
};

const PrintStudioModal = ({
  isOpen,
  onClose,
  currentData,
  currentDesign,
  currentRole,
  printQueue,
  onExportFrontPng,
  onExportBackPng,
  onExportPrintZip,
  isGenerating,
}) => {
  const [printMode, setPrintMode] = useState('a4'); // 'pvc-single' | 'a4' | 'letter'
  const [sheetOrientation, setSheetOrientation] = useState('portrait'); // 'portrait' | 'landscape'
  const [sidesMode, setSidesMode] = useState('front-back-paired'); // 'front' | 'back' | 'front-back-paired' | 'duplex-pages'
  const [sourceMode, setSourceMode] = useState(printQueue.length > 0 ? 'queue' : 'current');
  const [copies, setCopies] = useState(4);
  const [gapMm, setGapMm] = useState(5);
  const [showCutMarks, setShowCutMarks] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setSourceMode(printQueue.length > 0 ? 'queue' : 'current');
    }
  }, [isOpen, printQueue.length]);

  const activeItems = useMemo(() => {
    if (sourceMode === 'queue' && printQueue.length > 0) {
      return printQueue;
    }
    const baseItem = {
      id: 'current-card',
      data: currentData,
      design: currentDesign,
      role: currentRole,
    };
    const count = printMode === 'pvc-single' ? 1 : Math.max(1, Math.min(12, copies));
    return Array.from({ length: count }, (_, idx) => ({
      ...baseItem,
      id: `current-${idx}`,
    }));
  }, [sourceMode, printQueue, currentData, currentDesign, currentRole, copies, printMode]);

  const cardDims = getCardPixelDimensions(activeItems[0]?.design || currentDesign);

  // Build logical pages to render in both preview and @media print
  const pages = useMemo(() => {
    if (printMode === 'pvc-single') {
      const pvcPages = [];
      activeItems.forEach((item) => {
        if (sidesMode === 'front' || sidesMode === 'front-back-paired' || sidesMode === 'duplex-pages') {
          pvcPages.push({
            id: `${item.id}-front`,
            widthMm: getCardPixelDimensions(item.design).widthMm,
            heightMm: getCardPixelDimensions(item.design).heightMm,
            cards: [{ item, side: 'front', key: `${item.id}-f` }],
            isPvc: true,
          });
        }
        if (sidesMode === 'back' || sidesMode === 'front-back-paired' || sidesMode === 'duplex-pages') {
          pvcPages.push({
            id: `${item.id}-back`,
            widthMm: getCardPixelDimensions(item.design).widthMm,
            heightMm: getCardPixelDimensions(item.design).heightMm,
            cards: [{ item, side: 'back', key: `${item.id}-b` }],
            isPvc: true,
          });
        }
      });
      return pvcPages;
    }

    const spec = SHEET_SPECS[printMode] || SHEET_SPECS.a4;
    const pageW = sheetOrientation === 'landscape' ? spec.heightMm : spec.widthMm;
    const pageH = sheetOrientation === 'landscape' ? spec.widthMm : spec.heightMm;
    const marginMm = 10;

    const usableW = pageW - marginMm * 2;
    const usableH = pageH - marginMm * 2;
    const cols = Math.max(1, Math.floor((usableW + gapMm) / (cardDims.widthMm + gapMm)));
    const rows = Math.max(1, Math.floor((usableH + gapMm) / (cardDims.heightMm + gapMm)));
    const perPage = Math.max(1, cols * rows);

    const sheetPages = [];

    if (sidesMode === 'duplex-pages') {
      // Chunk into front pages + matching back pages
      for (let i = 0; i < activeItems.length; i += perPage) {
        const chunk = activeItems.slice(i, i + perPage);
        sheetPages.push({
          id: `front-page-${i}`,
          label: `Sheet ${sheetPages.length + 1} (Fronts)`,
          widthMm: pageW,
          heightMm: pageH,
          marginMm,
          cols,
          cards: chunk.map((item, idx) => ({ item, side: 'front', key: `${item.id}-f-${idx}` })),
        });
        sheetPages.push({
          id: `back-page-${i}`,
          label: `Sheet ${sheetPages.length + 1} (Backs)`,
          widthMm: pageW,
          heightMm: pageH,
          marginMm,
          cols,
          cards: chunk.map((item, idx) => ({ item, side: 'back', key: `${item.id}-b-${idx}` })),
        });
      }
      return sheetPages;
    }

    // Flatten card tiles
    const tiles = [];
    activeItems.forEach((item, idx) => {
      if (sidesMode === 'front') {
        tiles.push({ item, side: 'front', key: `${item.id}-f-${idx}` });
      } else if (sidesMode === 'back') {
        tiles.push({ item, side: 'back', key: `${item.id}-b-${idx}` });
      } else {
        // front-back-paired side by side
        tiles.push({ item, side: 'front', key: `${item.id}-f-${idx}` });
        tiles.push({ item, side: 'back', key: `${item.id}-b-${idx}` });
      }
    });

    for (let i = 0; i < tiles.length; i += perPage) {
      sheetPages.push({
        id: `sheet-${i}`,
        label: `Sheet ${sheetPages.length + 1}`,
        widthMm: pageW,
        heightMm: pageH,
        marginMm,
        cols,
        cards: tiles.slice(i, i + perPage),
      });
    }

    return sheetPages;
  }, [printMode, sheetOrientation, sidesMode, activeItems, gapMm, cardDims.widthMm, cardDims.heightMm]);

  // Inject dynamic @page rule so browser print dialog defaults to exact card or sheet size
  useEffect(() => {
    if (!isOpen) return;
    const styleId = 'dynamic-id-card-print-page-style';
    let styleEl = document.getElementById(styleId);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }

    if (printMode === 'pvc-single') {
      styleEl.textContent = `@page { size: ${cardDims.widthMm}mm ${cardDims.heightMm}mm; margin: 0; }`;
    } else {
      const sizeName = printMode === 'letter' ? 'letter' : 'A4';
      styleEl.textContent = `@page { size: ${sizeName} ${sheetOrientation}; margin: 0; }`;
    }

    return () => {
      // Keep page style clean when closed
      if (styleEl && styleEl.parentNode) {
        styleEl.parentNode.removeChild(styleEl);
      }
    };
  }, [isOpen, printMode, sheetOrientation, cardDims.widthMm, cardDims.heightMm]);

  if (!isOpen) return null;

  const firstPage = pages[0];
  // Scale preview nicely into modal
  const previewScale = printMode === 'pvc-single' ? 0.95 : 0.42;

  const handlePrintNow = () => {
    window.print();
  };

  return (
    <>
      {/* Modal Backdrop & UI (Hidden in Print) */}
      <div
        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 no-print"
        role="dialog"
        aria-modal="true"
        aria-labelledby="print-studio-title"
      >
        <div className="bg-content1 border border-divider rounded-2xl shadow-2xl w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-divider bg-content2/40">
            <div>
              <h2 id="print-studio-title" className="text-lg font-bold text-foreground">
                ID Card Print Studio
              </h2>
              <p className="text-xs text-foreground/65">
                Print exact-size PVC cards (Zebra / Fargo / Evolis) or multi-up A4 / US Letter cardstock sheets with crop marks.
              </p>
            </div>
            <Button size="sm" variant="flat" onClick={onClose}>
              Close ✕
            </Button>
          </div>

          <div className="flex flex-1 overflow-hidden">
            {/* Left Settings Panel */}
            <div className="w-80 border-r border-divider p-5 overflow-y-auto flex flex-col gap-4 bg-content1">
              {/* Printer / Paper Mode */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-2">
                  Printer / Paper Mode
                </label>
                <div className="flex flex-col gap-1.5">
                  {Object.entries(SHEET_SPECS).map(([id, spec]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={printMode === id}
                      onClick={() => setPrintMode(id)}
                      className={`px-3 py-2 rounded-lg border text-left text-xs font-semibold transition-all ${
                        printMode === id
                          ? 'border-primary bg-primary/15 text-primary'
                          : 'border-divider bg-content2/40 text-foreground/80 hover:bg-content2'
                      }`}
                    >
                      {spec.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Paper Orientation (for A4/Letter) */}
              {printMode !== 'pvc-single' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1.5">
                    Paper Orientation
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {['portrait', 'landscape'].map((ori) => (
                      <button
                        key={ori}
                        type="button"
                        aria-pressed={sheetOrientation === ori}
                        onClick={() => setSheetOrientation(ori)}
                        className={`py-1.5 rounded-lg border text-xs font-semibold capitalize ${
                          sheetOrientation === ori
                            ? 'border-primary bg-primary/15 text-primary'
                            : 'border-divider bg-content2/40 text-foreground/75'
                        }`}
                      >
                        {ori}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <Divider />

              {/* Sides to Print */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1.5">
                  Card Sides
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'front-back-paired', label: 'Front + Back Pair' },
                    { id: 'duplex-pages', label: 'Duplex (F / B Pages)' },
                    { id: 'front', label: 'Front Only' },
                    { id: 'back', label: 'Back Only' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={sidesMode === s.id}
                      onClick={() => setSidesMode(s.id)}
                      className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold ${
                        sidesMode === s.id
                          ? 'border-primary bg-primary/15 text-primary'
                          : 'border-divider bg-content2/40 text-foreground/75'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Source: Current Card vs Queue */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1.5">
                  Cards to Print
                </label>
                <div className="grid grid-cols-2 gap-1.5 mb-2">
                  <button
                    type="button"
                    aria-pressed={sourceMode === 'current'}
                    onClick={() => setSourceMode('current')}
                    className={`py-1.5 px-2 rounded-lg border text-xs font-semibold ${
                      sourceMode === 'current'
                        ? 'border-primary bg-primary/15 text-primary'
                        : 'border-divider bg-content2/40 text-foreground/75'
                    }`}
                  >
                    Current Card
                  </button>
                  <button
                    type="button"
                    disabled={printQueue.length === 0}
                    aria-pressed={sourceMode === 'queue'}
                    onClick={() => setSourceMode('queue')}
                    className={`py-1.5 px-2 rounded-lg border text-xs font-semibold disabled:opacity-40 ${
                      sourceMode === 'queue'
                        ? 'border-primary bg-primary/15 text-primary'
                        : 'border-divider bg-content2/40 text-foreground/75'
                    }`}
                  >
                    Queue ({printQueue.length})
                  </button>
                </div>

                {sourceMode === 'current' && printMode !== 'pvc-single' && (
                  <div className="bg-content2/40 p-2.5 rounded-lg border border-divider">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="font-semibold">Copies of Current Card</span>
                      <span className="font-mono font-bold text-primary">{copies}</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Number of copies"
                      min="1"
                      max="10"
                      step="1"
                      value={copies}
                      onChange={(e) => setCopies(Number(e.target.value))}
                      className="w-full designer-range"
                    />
                  </div>
                )}
              </div>

              {/* Sheet Spacing & Cut Marks */}
              {printMode !== 'pvc-single' && (
                <div className="flex flex-col gap-2.5 bg-content2/40 p-2.5 rounded-lg border border-divider">
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="font-semibold">Spacing / Gap</span>
                      <span className="font-mono">{gapMm} mm</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Gap between cards in millimeters"
                      min="0"
                      max="14"
                      step="1"
                      value={gapMm}
                      onChange={(e) => setGapMm(Number(e.target.value))}
                      className="w-full designer-range"
                    />
                  </div>
                  <label className="designer-checkbox-label flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showCutMarks}
                      onChange={(e) => setShowCutMarks(e.target.checked)}
                    />
                    <span>Show Guillotine Crop / Cut Marks</span>
                  </label>
                </div>
              )}

              <Divider />

              {/* Print & Export Actions */}
              <div className="flex flex-col gap-2 mt-auto">
                <Button color="primary" size="md" className="font-bold" onClick={handlePrintNow}>
                  Print Now ({pages.length} {pages.length === 1 ? 'Page' : 'Pages'})
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button size="sm" variant="flat" onClick={onExportFrontPng} isLoading={isGenerating}>
                    Front PNG (300 DPI)
                  </Button>
                  <Button size="sm" variant="flat" onClick={onExportBackPng} isLoading={isGenerating}>
                    Back PNG (300 DPI)
                  </Button>
                </div>
                <Button size="sm" color="success" variant="flat" onClick={onExportPrintZip} isLoading={isGenerating}>
                  Download Print Pack (ZIP)
                </Button>
                <p className="text-[10px] text-foreground/55 leading-snug mt-1">
                  Tip: In your browser print dialog, enable <strong>Background graphics</strong> and set <strong>Scale: 100%</strong> (Margins: None) for exact physical millimeter size.
                </p>
              </div>
            </div>

            {/* Right Live Print Sheet Preview */}
            <div className="flex-1 bg-zinc-950 p-6 overflow-auto flex flex-col items-center gap-6">
              <div className="text-xs text-zinc-400 flex items-center gap-4 bg-zinc-900 px-4 py-2 rounded-full border border-white/10">
                <span>
                  Card Size: <strong className="text-white font-mono">{cardDims.widthMm.toFixed(1)} × {cardDims.heightMm.toFixed(1)} mm</strong>
                </span>
                <span>•</span>
                <span>
                  Total Pages: <strong className="text-white">{pages.length}</strong>
                </span>
                <span>•</span>
                <span>
                  300 DPI Target: <strong className="text-white font-mono">{cardDims.dpi300Width} × {cardDims.dpi300Height} px</strong>
                </span>
              </div>

              <div className="flex flex-wrap justify-center gap-8 pb-8">
                {pages.map((page, pageIdx) => (
                  <div key={page.id} className="flex flex-col items-center gap-2">
                    <div className="text-xs font-semibold text-zinc-400">
                      {page.label || `Page ${pageIdx + 1}`} ({page.widthMm.toFixed(1)} × {page.heightMm.toFixed(1)} mm)
                    </div>
                    <div
                      className="bg-white shadow-2xl border border-zinc-700 overflow-hidden"
                      style={{
                        width: `${page.widthMm * previewScale}mm`,
                        height: `${page.heightMm * previewScale}mm`,
                        padding: page.isPvc ? 0 : `${(page.marginMm || 10) * previewScale}mm`,
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignContent: 'flex-start',
                        justifyContent: page.isPvc ? 'center' : 'flex-start',
                        gap: page.isPvc ? 0 : `${gapMm * previewScale}mm`,
                      }}
                    >
                      {page.cards.map((tile) => (
                        <PhysicalCardBox
                          key={tile.key}
                          item={tile.item}
                          side={tile.side}
                          showCutMarks={!page.isPvc && showCutMarks}
                          scaleFactor={previewScale}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated Exact-MM Print Portal (Only visible during window.print()) */}
      <div className="print-only-portal">
        {pages.map((page) => (
          <div
            key={`print-${page.id}`}
            className="print-sheet-page"
            style={{
              width: `${page.widthMm}mm`,
              height: `${page.heightMm}mm`,
              padding: page.isPvc ? 0 : `${page.marginMm || 10}mm`,
              display: 'flex',
              flexWrap: 'wrap',
              alignContent: 'flex-start',
              justifyContent: page.isPvc ? 'center' : 'flex-start',
              gap: page.isPvc ? 0 : `${gapMm}mm`,
              backgroundColor: '#ffffff',
              boxSizing: 'border-box',
              overflow: 'hidden',
            }}
          >
            {page.cards.map((tile) => (
              <PhysicalCardBox
                key={`print-${tile.key}`}
                item={tile.item}
                side={tile.side}
                showCutMarks={!page.isPvc && showCutMarks}
                scaleFactor={1}
              />
            ))}
          </div>
        ))}
      </div>
    </>
  );
};

export default PrintStudioModal;
