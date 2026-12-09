import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button, Divider } from '@heroui/react';

const DownloadIcon = ({ className = 'w-4 h-4' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={2}
    stroke="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
    />
  </svg>
);

const CloseIcon = ({ className = 'w-4 h-4' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={2}
    stroke="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
  </svg>
);

const DownloadModal = ({
  isOpen,
  onClose,
  userMode,
  personName,
  documents,
  onDownloadSelected,
  onDownloadSingle,
}) => {
  const dialogRef = useRef(null);
  const selectAllRef = useRef(null);
  const primaryBtnRef = useRef(null);
  const titleId = useId();
  const statusId = useId();

  const docIdsKey = useMemo(() => documents.map((doc) => doc.id).join(','), [documents]);
  const [selectedIds, setSelectedIds] = useState(() => documents.map((doc) => doc.id));
  const [bundleFormat, setBundleFormat] = useState('zip'); // 'zip' | 'individual'
  const [isDownloading, setIsDownloading] = useState(false);
  const [progress, setProgress] = useState(null); // { current, total, label }
  const [errorMsg, setErrorMsg] = useState(null);

  // Default: all files selected whenever the dialog opens or the profile mode changes
  useEffect(() => {
    if (isOpen) {
      setSelectedIds(docIdsKey ? docIdsKey.split(',') : []);
      setErrorMsg(null);
      setProgress(null);
    }
  }, [isOpen, userMode, docIdsKey]);

  // Ensure native autofocus attribute is present for showModal() initial focus
  useEffect(() => {
    if (primaryBtnRef.current) {
      primaryBtnRef.current.setAttribute('autofocus', '');
    }
  }, []);

  // Sync native <dialog> open/close state via showModal() / close()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Native close/cancel hooks + light-dismiss fallback when closedby is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    const handleCancel = (e) => {
      if (isDownloading) {
        e.preventDefault();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);

    let cleanupBackdrop = null;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onPointerDown = (e) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e) => {
        if (!isDownloading && pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupBackdrop = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      if (cleanupBackdrop) cleanupBackdrop();
    };
  }, [isDownloading, onClose]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const selectedDocs = useMemo(
    () => documents.filter((doc) => selectedSet.has(doc.id)),
    [documents, selectedSet]
  );

  const totalCount = documents.length;
  const selectedCount = selectedDocs.length;
  const allSelected = totalCount > 0 && selectedCount === totalCount;
  const someSelected = selectedCount > 0 && selectedCount < totalCount;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  const groupedDocs = useMemo(() => {
    const groups = [];
    const byKey = new Map();
    documents.forEach((doc) => {
      if (!byKey.has(doc.category)) {
        const entry = { key: doc.category, label: doc.categoryLabel, items: [] };
        byKey.set(doc.category, entry);
        groups.push(entry);
      }
      byKey.get(doc.category).items.push(doc);
    });
    return groups;
  }, [documents]);

  const idCardIds = useMemo(
    () => documents.filter((doc) => doc.category === 'id-card').map((doc) => doc.id),
    [documents]
  );
  const nonCardIds = useMemo(
    () => documents.filter((doc) => doc.category !== 'id-card').map((doc) => doc.id),
    [documents]
  );

  const toggleDoc = (id) => {
    if (isDownloading) return;
    setErrorMsg(null);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (isDownloading) return;
    setErrorMsg(null);
    setSelectedIds(allSelected ? [] : documents.map((doc) => doc.id));
  };

  const selectPreset = (ids) => {
    if (isDownloading) return;
    setErrorMsg(null);
    setSelectedIds(ids);
  };

  const handlePrimaryDownload = async () => {
    if (selectedCount === 0 || isDownloading) return;
    setErrorMsg(null);
    setIsDownloading(true);
    try {
      await onDownloadSelected(selectedDocs, selectedCount === 1 ? 'individual' : bundleFormat, (step) => {
        setProgress(step);
      });
      setIsDownloading(false);
      setProgress(null);
      dialogRef.current?.close();
    } catch (err) {
      console.error(err);
      setErrorMsg(
        err?.message ||
          'Export was blocked by a remote image host without CORS headers. Use "Print Studio" to print/save PDF, or replace external images with local uploads.'
      );
      setIsDownloading(false);
      setProgress(null);
    }
  };

  const handleQuickSingleDownload = async (doc) => {
    if (isDownloading) return;
    setErrorMsg(null);
    setIsDownloading(true);
    try {
      await onDownloadSingle(doc, (step) => setProgress(step));
      setIsDownloading(false);
      setProgress(null);
    } catch (err) {
      console.error(err);
      setErrorMsg(
        err?.message ||
          'PNG export was blocked by a remote image host without CORS headers. Use "Print Studio" or local uploads.'
      );
      setIsDownloading(false);
      setProgress(null);
    }
  };

  const primaryButtonLabel = useMemo(() => {
    if (isDownloading) {
      return progress ? `Preparing (${progress.current}/${progress.total})...` : 'Preparing download...';
    }
    if (selectedCount === 0) return 'Select at least 1 file';
    if (selectedCount === 1) return 'Download PNG (1 File)';
    if (bundleFormat === 'zip') {
      return allSelected
        ? `Download All ${totalCount} Files (ZIP)`
        : `Download ${selectedCount} Selected Files (ZIP)`;
    }
    return allSelected
      ? `Download All ${totalCount} PNGs`
      : `Download ${selectedCount} Selected PNGs`;
  }, [isDownloading, progress, selectedCount, bundleFormat, allSelected, totalCount]);

  const progressPercent =
    progress && progress.total > 0 ? Math.min(100, Math.round((progress.current / progress.total) * 100)) : 0;

  return (
    <dialog
      ref={dialogRef}
      className="download-dialog no-print"
      aria-labelledby={titleId}
      {...{ closedby: isDownloading ? 'none' : 'any' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-zinc-900/90">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
            <DownloadIcon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 id={titleId} className="text-base font-bold tracking-tight text-white leading-tight">
              Download Documents
            </h1>
            <p className="text-xs text-zinc-400 truncate mt-0.5">
              {personName || 'Current Profile'} • {userMode === 'student' ? 'Student' : 'Faculty / Staff'} Package
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => !isDownloading && dialogRef.current?.close()}
          disabled={isDownloading}
          aria-label="Close download dialog"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Selection Controls */}
      <div className="px-5 py-3 border-b border-white/10 bg-zinc-900/50 flex flex-wrap items-center justify-between gap-2">
        <label className="designer-checkbox-label flex items-center gap-2.5 cursor-pointer select-none">
          <input
            ref={selectAllRef}
            type="checkbox"
            checked={allSelected}
            onChange={toggleAll}
            disabled={isDownloading}
          />
          <span className="text-xs font-semibold text-zinc-100">
            Select All Files
          </span>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-zinc-300">
            {selectedCount} / {totalCount}
          </span>
        </label>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            disabled={isDownloading}
            onClick={() => selectPreset(documents.map((d) => d.id))}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
              allSelected
                ? 'bg-primary/20 text-primary border border-primary/40'
                : 'bg-white/5 text-zinc-300 hover:bg-white/10 border border-white/10'
            }`}
          >
            All Files
          </button>
          <button
            type="button"
            disabled={isDownloading}
            onClick={() => selectPreset(idCardIds)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
              selectedCount === idCardIds.length && idCardIds.every((id) => selectedSet.has(id))
                ? 'bg-primary/20 text-primary border border-primary/40'
                : 'bg-white/5 text-zinc-300 hover:bg-white/10 border border-white/10'
            }`}
          >
            ID Card Only
          </button>
          <button
            type="button"
            disabled={isDownloading}
            onClick={() => selectPreset(nonCardIds)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
              selectedCount === nonCardIds.length && nonCardIds.every((id) => selectedSet.has(id))
                ? 'bg-primary/20 text-primary border border-primary/40'
                : 'bg-white/5 text-zinc-300 hover:bg-white/10 border border-white/10'
            }`}
          >
            Documents Only
          </button>
          {selectedCount > 0 && (
            <button
              type="button"
              disabled={isDownloading}
              onClick={() => selectPreset([])}
              className="px-2 py-1 rounded-md text-[11px] font-medium text-zinc-400 hover:text-zinc-200 hover:bg-white/5 transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Checklist */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {groupedDocs.map((group) => (
          <section key={group.key} aria-label={group.label}>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                {group.label}
              </h2>
              <span className="text-[11px] text-zinc-500">
                {group.items.filter((item) => selectedSet.has(item.id)).length} of {group.items.length} selected
              </span>
            </div>

            <div className="space-y-1.5">
              {group.items.map((doc) => {
                const checked = selectedSet.has(doc.id);
                return (
                  <div
                    key={doc.id}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                      checked
                        ? 'bg-primary/10 border-primary/40'
                        : 'bg-zinc-900/60 border-white/10 hover:border-white/20'
                    }`}
                  >
                    <label className="designer-checkbox-label flex items-start gap-3 flex-1 min-w-0 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={isDownloading}
                        onChange={() => toggleDoc(doc.id)}
                        className="mt-0.5 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-zinc-100 leading-snug">
                            {doc.title}
                          </span>
                          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-white/10 text-zinc-300">
                            {doc.badge}
                          </span>
                        </div>
                        <div className="text-xs text-zinc-400 mt-0.5">
                          {doc.description}
                        </div>
                        <div className="text-[11px] font-mono text-zinc-500 truncate mt-0.5">
                          {doc.filename}
                        </div>
                      </div>
                    </label>

                    <button
                      type="button"
                      disabled={isDownloading}
                      onClick={() => handleQuickSingleDownload(doc)}
                      title={`Download ${doc.title} as PNG`}
                      aria-label={`Download ${doc.title} directly as PNG`}
                      className="shrink-0 p-2 rounded-lg text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <DownloadIcon className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {/* Error Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200 leading-relaxed"
          >
            {errorMsg}
          </div>
        )}

        {/* Live Progress Indicator */}
        {isDownloading && progress && (
          <div
            id={statusId}
            aria-live="polite"
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-3 space-y-2"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-300 truncate pr-2">
                {progress.label}
              </span>
              <span className="font-mono text-emerald-200 shrink-0">
                {progress.current}/{progress.total}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <Divider className="bg-white/10" />

      {/* Footer: Delivery Mode + Actions */}
      <div className="px-5 py-3.5 bg-zinc-900/90 flex flex-col gap-3">
        {selectedCount >= 2 ? (
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs text-zinc-400">Download format:</span>
            <div className="flex rounded-lg border border-white/10 overflow-hidden bg-zinc-950 p-0.5">
              <button
                type="button"
                disabled={isDownloading}
                aria-pressed={bundleFormat === 'zip'}
                onClick={() => setBundleFormat('zip')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  bundleFormat === 'zip'
                    ? 'bg-emerald-600 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Single ZIP Archive
              </button>
              <button
                type="button"
                disabled={isDownloading}
                aria-pressed={bundleFormat === 'individual'}
                onClick={() => setBundleFormat('individual')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  bundleFormat === 'individual'
                    ? 'bg-emerald-600 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Separate PNG Files
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-zinc-400">
            {selectedCount === 1
              ? '1 file selected — will download directly as a high-resolution PNG.'
              : 'Choose one or more files above to enable downloading.'}
          </p>
        )}

        <div className="flex items-center justify-end gap-2">
          <Button
            size="sm"
            variant="flat"
            isDisabled={isDownloading}
            onPress={() => dialogRef.current?.close()}
          >
            Cancel
          </Button>
          <Button
            ref={primaryBtnRef}
            size="sm"
            color="success"
            className="font-bold text-zinc-950 px-4"
            isDisabled={selectedCount === 0}
            isLoading={isDownloading}
            onPress={handlePrimaryDownload}
          >
            {!isDownloading && <DownloadIcon className="w-4 h-4 mr-1" />}
            {primaryButtonLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
};

export default DownloadModal;
