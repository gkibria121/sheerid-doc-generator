import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Button, Divider, Tabs, Tab } from '@heroui/react';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import {
  generateRandomData,
  generateStudentFromConfig,
  generateTeacherFromConfig,
  loadSampleDataConfig,
  normalizeConfig,
} from './utils/dataGenerator';
import {
  DEFAULT_CARD_DESIGN,
  getCardPixelDimensions,
  isVerticalCard,
} from './utils/cardDesignConfig';

import TuitionTemplate from './components/TuitionTemplate';
import TranscriptTemplate from './components/TranscriptTemplate';
import ScheduleTemplate from './components/ScheduleTemplate';
import AdmissionLetterTemplate from './components/AdmissionLetterTemplate';
import EnrollmentCertificateTemplate from './components/EnrollmentCertificateTemplate';
import ProofOfEnrollmentTemplate from './components/ProofOfEnrollmentTemplate';
import StudentCardFrontTemplate from './components/StudentCardFrontTemplate';
import StudentCardBackTemplate from './components/StudentCardBackTemplate';
import TeacherIdFrontTemplate from './components/TeacherIdFrontTemplate';
import TeacherIdBackTemplate from './components/TeacherIdBackTemplate';
import TeachingCertificateTemplate from './components/TeachingCertificateTemplate';
import EmploymentLetterTemplate from './components/EmploymentLetterTemplate';
import SalaryStatementTemplate from './components/SalaryStatementTemplate';
import CardDesignerSidebar from './components/CardDesignerSidebar';
import PrintStudioModal from './components/PrintStudioModal';
import DownloadModal from './components/DownloadModal';

const PRESETS_STORAGE_KEY = 'id_card_designer_presets_v1';

const App = () => {
  const [sampleConfig, setSampleConfig] = useState(null);
  const [configSourceLabel, setConfigSourceLabel] = useState('sample-data.json');
  const [formData, setFormData] = useState(() => generateRandomData());
  const [cardDesign, setCardDesign] = useState(() => ({ ...DEFAULT_CARD_DESIGN }));
  const [savedPresets, setSavedPresets] = useState(() => {
    try {
      const raw = localStorage.getItem(PRESETS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [printQueue, setPrintQueue] = useState([]);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [scale, setScale] = useState(0.62);
  const [activeCanvas, setActiveCanvas] = useState('card'); // Default directly to ID Card Designer!
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [userMode, setUserMode] = useState('student'); // 'student' | 'teacher'
  const [toastMsg, setToastMsg] = useState(null);
  const panStartRef = useRef({ x: 0, y: 0 });
  const viewportRef = useRef(null);

  const tuitionRef = useRef(null);
  const transcriptRef = useRef(null);
  const scheduleRef = useRef(null);
  const admissionRef = useRef(null);
  const enrollmentRef = useRef(null);
  const proofOfEnrollmentRef = useRef(null);
  const containerRef = useRef(null);

  // Hidden off-screen export refs
  const hiddenTuitionRef = useRef(null);
  const hiddenTranscriptRef = useRef(null);
  const hiddenScheduleRef = useRef(null);
  const hiddenAdmissionRef = useRef(null);
  const hiddenEnrollmentRef = useRef(null);
  const hiddenProofOfEnrollmentRef = useRef(null);
  const hiddenCardFrontRef = useRef(null);
  const hiddenCardBackRef = useRef(null);
  const cardFrontRef = useRef(null);
  const cardBackRef = useRef(null);

  const hiddenTeacherIdFrontRef = useRef(null);
  const hiddenTeacherIdBackRef = useRef(null);
  const hiddenTeachingCertRef = useRef(null);
  const hiddenEmploymentLetterRef = useRef(null);
  const hiddenSalaryStatementRef = useRef(null);
  const teacherIdFrontRef = useRef(null);
  const teacherIdBackRef = useRef(null);
  const teachingCertRef = useRef(null);

  const showToast = (message) => {
    setToastMsg(message);
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => setToastMsg(null), 2600);
  };

  useEffect(() => {
    try {
      localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(savedPresets));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedPresets]);

  // Load configurable /sample-data.json on initial mount
  useEffect(() => {
    let active = true;
    loadSampleDataConfig().then((cfg) => {
      if (!active) return;
      setSampleConfig(cfg);
      setConfigSourceLabel('sample-data.json');
      const { formData: nextData, designPatch } = generateStudentFromConfig(cfg);
      setFormData(nextData);
      setCardDesign((prev) => ({ ...prev, ...designPatch }));
    });
    return () => {
      active = false;
    };
  }, []);

  // Compute an optimal zoom scale that fits the active cards cleanly inside the viewport
  const computeFitScale = (canvasKey = activeCanvas, designObj = cardDesign) => {
    const vpWidth = viewportRef.current?.clientWidth || 920;
    const vpHeight = viewportRef.current?.clientHeight || 720;
    const availW = Math.max(360, vpWidth - 80);
    const availH = Math.max(320, vpHeight - 170);

    if (canvasKey === 'card') {
      const dims = getCardPixelDimensions(designObj);
      const contentW = dims.widthPx * 2 + 48;
      const contentH = dims.heightPx + 44;
      const fit = Math.min(availW / contentW, availH / contentH, 0.92);
      return Math.max(0.32, Number(fit.toFixed(2)));
    }
    if (canvasKey === 'main') {
      const contentW = 2520;
      const contentH = 1040;
      const fit = Math.min(availW / contentW, availH / contentH, 0.72);
      return Math.max(0.28, Number(fit.toFixed(2)));
    }
    const contentW = 2640;
    const contentH = 1040;
    const fit = Math.min(availW / contentW, availH / contentH, 0.78);
    return Math.max(0.3, Number(fit.toFixed(2)));
  };

  // Auto-fit on initial mount and when orientation/dimensions or canvas tab change
  useEffect(() => {
    setScale(computeFitScale(activeCanvas, cardDesign));
    setPanOffset({ x: 0, y: 0 });
  }, [activeCanvas, cardDesign.widthMm, cardDesign.heightMm]);

  // Adjust comfortable zoom when switching between ID Card and full-page docs
  const handleCanvasChange = (nextKey) => {
    setActiveCanvas(nextKey);
  };

  const updateCardDesign = (patch) => {
    setCardDesign((prev) => ({ ...prev, ...patch }));
  };

  const resetCardDesign = () => {
    setCardDesign({ ...DEFAULT_CARD_DESIGN });
    showToast('Card design reset to defaults');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePatchFormData = (patchOrUpdater) => {
    setFormData((prev) =>
      typeof patchOrUpdater === 'function' ? patchOrUpdater(prev) : { ...prev, ...patchOrUpdater }
    );
  };

  const readImageFile = (file, onLoaded) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => onLoaded(event.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleLogoUpload = (e) => {
    readImageFile(e.target.files?.[0], (result) => {
      setFormData((prev) => ({ ...prev, universityLogo: result }));
    });
    e.target.value = '';
  };

  const handlePhotoUpload = (e) => {
    readImageFile(e.target.files?.[0], (result) => {
      if (userMode === 'student') {
        setFormData((prev) => ({ ...prev, studentPhoto: result }));
      } else {
        setFormData((prev) => ({ ...prev, teacherPhoto: result }));
      }
    });
    e.target.value = '';
  };

  const handleBgImageUpload = (e) => {
    readImageFile(e.target.files?.[0], (result) => {
      updateCardDesign({ bgType: 'image', bgImage: result });
    });
    e.target.value = '';
  };

  const handleBackBgImageUpload = (e) => {
    readImageFile(e.target.files?.[0], (result) => {
      updateCardDesign({ backBgImage: result });
    });
    e.target.value = '';
  };

  const applyRandomFromConfig = (cfg, mode = userMode, avoidRepeats = true) => {
    const result =
      mode === 'student'
        ? generateStudentFromConfig(cfg, {
            excludeInstitutionName: avoidRepeats ? formData.universityName : null,
            excludeStudentName: avoidRepeats ? formData.studentName : null,
          })
        : generateTeacherFromConfig(cfg, {
            excludeInstitutionName: avoidRepeats ? formData.universityName : null,
            excludeTeacherName: avoidRepeats ? formData.teacherFullName : null,
          });

    setFormData(result.formData);
    setCardDesign((prev) => ({ ...prev, ...result.designPatch }));
    showToast(`Loaded ${result.formData.universityName}`);
  };

  const regenerateData = () => {
    applyRandomFromConfig(sampleConfig, userMode, true);
  };

  const switchMode = (mode) => {
    setUserMode(mode);
    applyRandomFromConfig(sampleConfig, mode, false);
  };

  const handleImportJsonConfig = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const normalized = normalizeConfig(parsed);
        setSampleConfig(normalized);
        setConfigSourceLabel(file.name);
        applyRandomFromConfig(normalized, userMode, false);
        showToast(`Imported ${file.name} (${normalized.institutions.length} schools)`);
      } catch (err) {
        console.error(err);
        alert('Invalid JSON file. Please check the JSON syntax and try again.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReloadJsonConfig = async () => {
    const cfg = await loadSampleDataConfig();
    setSampleConfig(cfg);
    setConfigSourceLabel('sample-data.json');
    applyRandomFromConfig(cfg, userMode, false);
    showToast(`Reloaded sample-data.json (${cfg.institutions.length} schools)`);
  };

  const handleDownloadJsonConfig = () => {
    const dataToSave = sampleConfig || normalizeConfig(null);
    const blob = new Blob([JSON.stringify(dataToSave, null, 2)], { type: 'application/json;charset=utf-8' });
    saveAs(blob, 'sample-data.json');
    showToast('Downloaded sample-data.json template');
  };

  const handleQuickOrientation = (nextOri) => {
    const currentlyVertical = isVerticalCard(cardDesign);
    const wantVertical = nextOri === 'vertical';
    if (currentlyVertical !== wantVertical) {
      updateCardDesign({
        orientation: nextOri,
        widthMm: cardDesign.heightMm,
        heightMm: cardDesign.widthMm,
      });
      if (activeCanvas === 'card') {
        setScale(wantVertical ? 0.72 : 0.62);
        setPanOffset({ x: 0, y: 0 });
      }
    } else {
      updateCardDesign({ orientation: nextOri });
    }
  };

  // School design preset management
  const handleSavePreset = (name) => {
    const newPreset = {
      id: `preset-${Date.now()}`,
      name,
      design: { ...cardDesign },
      universityName: formData.universityName,
      cardSubtitle: userMode === 'student' ? formData.cardSubtitle : formData.idCardSubtitle,
    };
    setSavedPresets((prev) => [newPreset, ...prev]);
    showToast(`Saved template "${name}"`);
  };

  const handleLoadPreset = (preset) => {
    setCardDesign({ ...DEFAULT_CARD_DESIGN, ...preset.design });
    if (preset.universityName) {
      setFormData((prev) => ({
        ...prev,
        universityName: preset.universityName,
        ...(userMode === 'student'
          ? { cardSubtitle: preset.cardSubtitle || prev.cardSubtitle }
          : { idCardSubtitle: preset.cardSubtitle || prev.idCardSubtitle }),
      }));
    }
    showToast(`Loaded template "${preset.name}"`);
  };

  const handleDeletePreset = (id) => {
    setSavedPresets((prev) => prev.filter((p) => p.id !== id));
  };

  // Batch Print Queue
  const handleAddToQueue = () => {
    const item = {
      id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      data: { ...formData },
      design: { ...cardDesign },
      role: userMode,
    };
    setPrintQueue((prev) => [...prev, item]);
    const label = userMode === 'student' ? formData.studentName : formData.teacherFullName;
    showToast(`Added "${label}" to Print Queue`);
  };

  const handleRemoveFromQueue = (id) => {
    setPrintQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearQueue = () => {
    setPrintQueue([]);
    showToast('Print queue cleared');
  };

  const cardDims = getCardPixelDimensions(cardDesign);
  const vertical = isVerticalCard(cardDesign);

  const rawPersonName =
    (userMode === 'student' ? formData.studentName : formData.teacherFullName) ||
    (userMode === 'student' ? 'Student' : 'Faculty');
  const safePersonName =
    rawPersonName
      .replace(/[^a-z0-9_-]+/gi, '_')
      .replace(/^_+|_+$/g, '') || 'Document';

  const downloadDocuments = useMemo(() => {
    const dimText = `${cardDims.widthMm.toFixed(1)} × ${cardDims.heightMm.toFixed(1)} mm`;
    if (userMode === 'student') {
      return [
        {
          id: 'student-id-front',
          title: 'Student ID Card — Front',
          category: 'id-card',
          categoryLabel: 'ID Card (300 DPI)',
          description: `Front side • ${dimText} • Transparent corners`,
          filename: `${safePersonName}_Student_ID_Front_300DPI.png`,
          badge: '300 DPI',
          transparent: true,
          scale: 3,
          ref: hiddenCardFrontRef,
        },
        {
          id: 'student-id-back',
          title: 'Student ID Card — Back',
          category: 'id-card',
          categoryLabel: 'ID Card (300 DPI)',
          description: `Back side • ${dimText} • Transparent corners`,
          filename: `${safePersonName}_Student_ID_Back_300DPI.png`,
          badge: '300 DPI',
          transparent: true,
          scale: 3,
          ref: hiddenCardBackRef,
        },
        {
          id: 'tuition-statement',
          title: 'Sample Tuition Statement',
          category: 'academic',
          categoryLabel: 'Academic Documents (Sample)',
          description: 'Watermarked mock billing summary • Full-page PNG',
          filename: `${safePersonName}_Sample_Tuition_Statement.png`,
          badge: 'SAMPLE',
          transparent: false,
          scale: 2,
          ref: hiddenTuitionRef,
        },
        {
          id: 'official-transcript',
          title: 'Sample Transcript',
          category: 'academic',
          categoryLabel: 'Academic Documents (Sample)',
          description: 'Watermarked mock academic record & GPA • Full-page PNG',
          filename: `${safePersonName}_Sample_Transcript.png`,
          badge: 'SAMPLE',
          transparent: false,
          scale: 2,
          ref: hiddenTranscriptRef,
        },
        {
          id: 'course-schedule',
          title: 'Sample Course Schedule',
          category: 'academic',
          categoryLabel: 'Academic Documents (Sample)',
          description: 'Watermarked mock class timetable • Full-page PNG',
          filename: `${safePersonName}_Sample_Course_Schedule.png`,
          badge: 'SAMPLE',
          transparent: false,
          scale: 2,
          ref: hiddenScheduleRef,
        },
        {
          id: 'admission-letter',
          title: 'Sample Admission Letter',
          category: 'letters',
          categoryLabel: 'Letters & Certificates (Sample)',
          description: 'Watermarked mock acceptance letter • Full-page PNG',
          filename: `${safePersonName}_Sample_Admission_Letter.png`,
          badge: 'SAMPLE',
          transparent: false,
          scale: 2,
          ref: hiddenAdmissionRef,
        },
        {
          id: 'enrollment-cert',
          title: 'Sample Enrollment Certificate',
          category: 'letters',
          categoryLabel: 'Letters & Certificates (Sample)',
          description: 'Watermarked mock enrollment fixture • Full-page PNG',
          filename: `${safePersonName}_Sample_Enrollment_Certificate.png`,
          badge: 'SAMPLE',
          transparent: false,
          scale: 2,
          ref: hiddenEnrollmentRef,
        },
        {
          id: 'proof-of-enrollment',
          title: 'Sample Proof of Enrollment',
          category: 'letters',
          categoryLabel: 'Letters & Certificates (Sample)',
          description: 'Verification summary: name, institution, academic year, term, issue & expiry • Full-page PNG',
          filename: `${safePersonName}_Sample_Proof_of_Enrollment.png`,
          badge: 'SAMPLE',
          transparent: false,
          scale: 2,
          ref: hiddenProofOfEnrollmentRef,
        },
      ];
    }

    return [
      {
        id: 'faculty-id-front',
        title: 'Faculty ID Card — Front',
        category: 'id-card',
        categoryLabel: 'ID Card (300 DPI)',
        description: `Front side • ${dimText} • Transparent corners`,
        filename: `${safePersonName}_Faculty_ID_Front_300DPI.png`,
        badge: '300 DPI',
        transparent: true,
        scale: 3,
        ref: hiddenTeacherIdFrontRef,
      },
      {
        id: 'faculty-id-back',
        title: 'Faculty ID Card — Back',
        category: 'id-card',
        categoryLabel: 'ID Card (300 DPI)',
        description: `Back side • ${dimText} • Transparent corners`,
        filename: `${safePersonName}_Faculty_ID_Back_300DPI.png`,
        badge: '300 DPI',
        transparent: true,
        scale: 3,
        ref: hiddenTeacherIdBackRef,
      },
      {
        id: 'teaching-certificate',
        title: 'Sample Teaching Certificate',
        category: 'faculty-docs',
        categoryLabel: 'Faculty Documents (Sample)',
        description: 'Watermarked mock teaching fixture • Full-page PNG',
        filename: `${safePersonName}_Sample_Teaching_Certificate.png`,
        badge: 'SAMPLE',
        transparent: false,
        scale: 2,
        ref: hiddenTeachingCertRef,
      },
      {
        id: 'employment-letter',
        title: 'Sample Employment Letter',
        category: 'faculty-docs',
        categoryLabel: 'Faculty Documents (Sample)',
        description: 'Watermarked mock employment letter • Full-page PNG',
        filename: `${safePersonName}_Sample_Employment_Letter.png`,
        badge: 'SAMPLE',
        transparent: false,
        scale: 2,
        ref: hiddenEmploymentLetterRef,
      },
      {
        id: 'salary-statement',
        title: 'Sample Salary Statement',
        category: 'faculty-docs',
        categoryLabel: 'Faculty Documents (Sample)',
        description: 'Watermarked mock payroll fixture • Full-page PNG',
        filename: `${safePersonName}_Sample_Salary_Statement.png`,
        badge: 'SAMPLE',
        transparent: false,
        scale: 2,
        ref: hiddenSalaryStatementRef,
      },
    ];
  }, [userMode, safePersonName, cardDims.widthMm, cardDims.heightMm]);

  const captureDocumentBlob = async (doc) => {
    if (!doc?.ref?.current) {
      throw new Error(`Could not locate "${doc?.title || 'document'}" for export.`);
    }
    const canvas = await html2canvas(doc.ref.current, {
      backgroundColor: doc.transparent ? null : '#ffffff',
      scale: doc.scale || 2,
      useCORS: true,
      allowTaint: false,
      logging: false,
    });
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) {
      throw new Error(`Failed to render "${doc.title}" as PNG.`);
    }
    return blob;
  };

  const handleDownloadSingleDoc = async (doc, onProgress) => {
    setIsGenerating(true);
    try {
      onProgress?.({ current: 1, total: 1, label: `Rendering ${doc.title}...` });
      const blob = await captureDocumentBlob(doc);
      saveAs(blob, doc.filename);
      showToast(`Downloaded ${doc.title}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadSelectedDocs = async (selectedDocs, format, onProgress) => {
    if (!selectedDocs || selectedDocs.length === 0) return;
    if (selectedDocs.length === 1) {
      await handleDownloadSingleDoc(selectedDocs[0], onProgress);
      return;
    }

    setIsGenerating(true);
    try {
      const total = selectedDocs.length;

      if (format === 'individual') {
        for (let i = 0; i < total; i += 1) {
          const doc = selectedDocs[i];
          onProgress?.({ current: i + 1, total, label: `Downloading ${doc.title}...` });
          const blob = await captureDocumentBlob(doc);
          saveAs(blob, doc.filename);
          if (i < total - 1) {
            await new Promise((resolve) => setTimeout(resolve, 180));
          }
        }
        showToast(`Downloaded ${total} PNG files`);
        return;
      }

      const zip = new JSZip();
      for (let i = 0; i < total; i += 1) {
        const doc = selectedDocs[i];
        onProgress?.({ current: i + 1, total, label: `Rendering ${doc.title}...` });
        const blob = await captureDocumentBlob(doc);
        zip.file(doc.filename, blob);
      }

      onProgress?.({ current: total, total, label: 'Packaging ZIP archive...' });
      const content = await zip.generateAsync({ type: 'blob' });
      const rolePrefix = userMode === 'student' ? 'Student' : 'Faculty';
      const allSelected = total === downloadDocuments.length;
      const onlyIdCards = selectedDocs.every((doc) => doc.category === 'id-card');
      const packSuffix = allSelected
        ? 'All_Documents'
        : onlyIdCards
          ? 'ID_Card_Pack'
          : 'Selected_Documents';

      saveAs(content, `${safePersonName}_${rolePrefix}_${packSuffix}.zip`);
      showToast(`Downloaded ${total} files as ZIP`);
    } finally {
      setIsGenerating(false);
    }
  };

  const exportStitched = async (forceHorizontal = false) => {
    if (!containerRef.current) return;
    setIsGenerating(true);
    containerRef.current.classList.add('exporting');
    const originalStyle = containerRef.current.style.cssText;

    try {
      if (forceHorizontal) {
        containerRef.current.style.cssText = `
          display: flex;
          flex-direction: row;
          flex-wrap: nowrap;
          gap: 0;
          width: max-content;
          justify-content: flex-start;
          align-items: flex-start;
          position: relative;
          background-color: #ffffff;
        `;
      } else {
        containerRef.current.style.width = 'max-content';
        containerRef.current.style.height = 'max-content';
        containerRef.current.style.position = 'relative';
        containerRef.current.style.backgroundColor = '#ffffff';
      }

      await new Promise((resolve) => setTimeout(resolve, 250));

      const canvas = await html2canvas(containerRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        ignoreElements: (element) => element.classList.contains('doc-label'),
        logging: false,
      });

      canvas.toBlob((blob) => {
        if (blob) saveAs(blob, 'Documents_Combined.png');
        setIsGenerating(false);
        containerRef.current.classList.remove('exporting');
        containerRef.current.style.cssText = originalStyle;
      });
    } catch (err) {
      console.error(err);
      alert('Export failed');
      setIsGenerating(false);
      containerRef.current.classList.remove('exporting');
      containerRef.current.style.cssText = originalStyle;
    }
  };

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.1, 2));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.1, 0.25));
  const handleResetView = () => {
    setPanOffset({ x: 0, y: 0 });
    setScale(computeFitScale(activeCanvas, cardDesign));
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.05 : 0.05;
    setScale((prev) => Math.max(0.25, Math.min(2, prev + delta)));
  };

  const handlePanStart = (e) => {
    if (e.target.closest('.document-card')) return;
    setIsPanning(true);
    panStartRef.current = { x: e.clientX - panOffset.x, y: e.clientY - panOffset.y };
  };

  const handlePanMove = (e) => {
    if (!isPanning) return;
    setPanOffset({
      x: e.clientX - panStartRef.current.x,
      y: e.clientY - panStartRef.current.y,
    });
  };

  const handlePanEnd = () => setIsPanning(false);

  return (
    <>
      <div className="flex flex-col h-screen overflow-hidden bg-background text-foreground no-print">
        {/* Top Toolbar */}
        <header className="h-14 flex-shrink-0 border-b border-divider bg-content1 z-30 flex items-center justify-between px-4 gap-3 overflow-x-auto">
          <div className="flex items-center gap-3 shrink-0">
            {/* Brand Title */}
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg designer-accent-banner flex items-center justify-center text-white text-xs font-black shadow">
                ID
              </div>
              <div className="leading-tight hidden sm:block">
                <div className="text-xs font-extrabold tracking-tight text-foreground">Sample Doc Studio</div>
                <div className="text-[10px] text-foreground/55">Watermarked Test Fixtures</div>
              </div>
            </div>

            <Divider orientation="vertical" className="h-7" />

            {/* Role Toggle */}
            <div className="flex rounded-lg border border-divider overflow-hidden bg-content2">
              <button
                type="button"
                className={`px-3 py-1 text-xs font-semibold transition-colors ${
                  userMode === 'student' ? 'bg-primary text-white' : 'text-foreground/65 hover:text-foreground'
                }`}
                onClick={() => switchMode('student')}
              >
                Student
              </button>
              <button
                type="button"
                className={`px-3 py-1 text-xs font-semibold transition-colors ${
                  userMode === 'teacher' ? 'bg-primary text-white' : 'text-foreground/65 hover:text-foreground'
                }`}
                onClick={() => switchMode('teacher')}
              >
                Faculty / Staff
              </button>
            </div>

            <Divider orientation="vertical" className="h-7" />

            {/* Quick Orientation Switcher */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-foreground/60 hidden md:inline">Layout:</span>
              <div className="flex rounded-lg border border-divider overflow-hidden bg-content2">
                <button
                  type="button"
                  aria-pressed={!vertical}
                  onClick={() => handleQuickOrientation('horizontal')}
                  className={`px-2.5 py-1 text-xs font-semibold flex items-center gap-1.5 ${
                    !vertical ? 'bg-primary text-white' : 'text-foreground/65 hover:text-foreground'
                  }`}
                >
                  <span className="inline-block w-3.5 h-2.5 rounded-[2px] border border-current" aria-hidden="true" />
                  Horizontal
                </button>
                <button
                  type="button"
                  aria-pressed={vertical}
                  onClick={() => handleQuickOrientation('vertical')}
                  className={`px-2.5 py-1 text-xs font-semibold flex items-center gap-1.5 ${
                    vertical ? 'bg-primary text-white' : 'text-foreground/65 hover:text-foreground'
                  }`}
                >
                  <span className="inline-block w-2.5 h-3.5 rounded-[2px] border border-current" aria-hidden="true" />
                  Vertical
                </button>
              </div>
              <span className="text-[11px] font-mono text-foreground/55 hidden lg:inline ml-1">
                {cardDims.widthMm.toFixed(1)}×{cardDims.heightMm.toFixed(1)}mm
              </span>
            </div>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <Button size="sm" variant="flat" color="warning" onClick={regenerateData}>
              Random
            </Button>

            <Button size="sm" variant="flat" color="secondary" onClick={handleAddToQueue}>
              + Queue{printQueue.length > 0 ? ` (${printQueue.length})` : ''}
            </Button>

            <Button
              size="sm"
              variant="flat"
              color="success"
              className="font-semibold"
              onPress={() => setIsDownloadModalOpen(true)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
                />
              </svg>
              Download
            </Button>

            <Divider orientation="vertical" className="h-7" />

            <Button
              size="sm"
              color="primary"
              className="font-bold shadow-md"
              onClick={() => setIsPrintModalOpen(true)}
            >
              Print Studio
            </Button>
          </div>
        </header>

        {/* Main Workspace Split */}
        <div className="flex flex-1 overflow-hidden">
          {/* Designer Sidebar */}
          <CardDesignerSidebar
            formData={formData}
            userMode={userMode}
            activeCanvas={activeCanvas}
            onSwitchCanvas={handleCanvasChange}
            onPatchFormData={handlePatchFormData}
            onShowToast={showToast}
            cardDesign={cardDesign}
            onUpdateDesign={updateCardDesign}
            onResetDesign={resetCardDesign}
            onInputChange={handleInputChange}
            onLogoUpload={handleLogoUpload}
            onClearLogo={() => setFormData((prev) => ({ ...prev, universityLogo: null }))}
            onPhotoUpload={handlePhotoUpload}
            onClearPhoto={() =>
              setFormData((prev) =>
                userMode === 'student' ? { ...prev, studentPhoto: null } : { ...prev, teacherPhoto: null }
              )
            }
            onBgImageUpload={handleBgImageUpload}
            onClearBgImage={() => updateCardDesign({ bgImage: null })}
            onBackBgImageUpload={handleBackBgImageUpload}
            onClearBackBgImage={() => updateCardDesign({ backBgImage: null })}
            onRegenerateData={regenerateData}
            sampleConfigMeta={{
              source: configSourceLabel,
              institutionsCount: sampleConfig?.institutions?.length || 0,
              studentsCount: sampleConfig?.students?.length || 0,
              facultyCount: sampleConfig?.faculty?.length || 0,
            }}
            onImportJsonConfig={handleImportJsonConfig}
            onReloadJsonConfig={handleReloadJsonConfig}
            onDownloadJsonConfig={handleDownloadJsonConfig}
            savedPresets={savedPresets}
            onSavePreset={handleSavePreset}
            onLoadPreset={handleLoadPreset}
            onDeletePreset={handleDeletePreset}
            printQueue={printQueue}
            onAddToQueue={handleAddToQueue}
            onRemoveFromQueue={handleRemoveFromQueue}
            onClearQueue={handleClearQueue}
            onOpenPrintStudio={() => setIsPrintModalOpen(true)}
          />

          {/* Hidden Off-screen Export Containers (Dynamic Dimensions!) */}
          <div style={{ position: 'absolute', top: '-9999px', left: '-9999px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ backgroundColor: 'white', width: '800px', minHeight: '1000px' }}>
              <TuitionTemplate ref={hiddenTuitionRef} data={formData} />
            </div>
            <div style={{ backgroundColor: 'white', width: '800px', minHeight: '1000px' }}>
              <TranscriptTemplate ref={hiddenTranscriptRef} data={formData} />
            </div>
            <div style={{ backgroundColor: 'white', width: '800px', minHeight: '1000px' }}>
              <ScheduleTemplate ref={hiddenScheduleRef} data={formData} />
            </div>
            <div style={{ backgroundColor: 'white', width: '800px', minHeight: '1000px' }}>
              <AdmissionLetterTemplate ref={hiddenAdmissionRef} data={formData} />
            </div>
            <div style={{ backgroundColor: 'white', width: '800px', minHeight: '1000px' }}>
              <EnrollmentCertificateTemplate ref={hiddenEnrollmentRef} data={formData} />
            </div>
            <div style={{ backgroundColor: 'white', width: '800px', minHeight: '1000px' }}>
              <ProofOfEnrollmentTemplate ref={hiddenProofOfEnrollmentRef} data={formData} />
            </div>

            {/* Student ID Card — matches exact dynamic widthPx & heightPx */}
            <div style={{ width: `${cardDims.widthPx}px`, height: `${cardDims.heightPx}px` }}>
              <StudentCardFrontTemplate ref={hiddenCardFrontRef} data={formData} design={cardDesign} />
            </div>
            <div style={{ width: `${cardDims.widthPx}px`, height: `${cardDims.heightPx}px` }}>
              <StudentCardBackTemplate ref={hiddenCardBackRef} data={formData} design={cardDesign} />
            </div>

            {/* Teacher Documents & Faculty ID Card */}
            <div style={{ backgroundColor: '#ffffff', width: '595px', height: '842px' }}>
              <TeachingCertificateTemplate ref={hiddenTeachingCertRef} data={formData} />
            </div>
            <div style={{ backgroundColor: '#ffffff', width: '595px', height: '842px' }}>
              <EmploymentLetterTemplate ref={hiddenEmploymentLetterRef} data={formData} />
            </div>
            <div style={{ backgroundColor: '#ffffff', width: '595px', height: '842px' }}>
              <SalaryStatementTemplate ref={hiddenSalaryStatementRef} data={formData} />
            </div>
            <div style={{ width: `${cardDims.widthPx}px`, height: `${cardDims.heightPx}px` }}>
              <TeacherIdFrontTemplate ref={hiddenTeacherIdFrontRef} data={formData} design={cardDesign} />
            </div>
            <div style={{ width: `${cardDims.widthPx}px`, height: `${cardDims.heightPx}px` }}>
              <TeacherIdBackTemplate ref={hiddenTeacherIdBackRef} data={formData} design={cardDesign} />
            </div>
          </div>

          {/* Main Infinite Canvas Preview Area */}
          <div
            ref={viewportRef}
            className="flex-grow overflow-hidden bg-zinc-900 relative cursor-grab active:cursor-grabbing flex flex-col items-center justify-center"
            onWheel={handleWheel}
            onMouseDown={handlePanStart}
            onMouseMove={handlePanMove}
            onMouseUp={handlePanEnd}
            onMouseLeave={handlePanEnd}
          >
            {/* Floating Canvas Switcher Tabs */}
            <div className="absolute top-5 z-40 flex items-center gap-3">
              <Tabs
                aria-label="Workspace Canvas Selection"
                color="primary"
                variant="bordered"
                selectedKey={activeCanvas}
                onSelectionChange={handleCanvasChange}
                classNames={{
                  tabList: 'bg-zinc-800/85 backdrop-blur-md border border-white/10 p-1 rounded-lg',
                  cursor: 'bg-primary',
                  tab: 'h-9 px-5 text-xs',
                  tabContent: 'group-data-[selected=true]:text-white text-zinc-400 font-semibold',
                }}
              >
                <Tab key="card" title={userMode === 'student' ? 'ID Card Designer (Front & Back)' : 'Faculty ID Designer'} />
                <Tab key="main" title={userMode === 'student' ? 'Academic Docs (3)' : 'Faculty Docs (3)'} />
                <Tab key="extra" title="Letters & Certificates" />
              </Tabs>

              {activeCanvas === 'main' && (
                <Button
                  size="sm"
                  color="primary"
                  variant="flat"
                  title="Download all 3 visible documents combined into one wide PNG"
                  onPress={() => exportStitched(true)}
                  isLoading={isGenerating}
                >
                  Combined PNG
                </Button>
              )}
            </div>

            {/* Subtle Toast Notification */}
            <AnimatePresence>
              {toastMsg && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  className="absolute bottom-20 left-1/2 -translate-x-1/2 z-50 bg-zinc-800 text-white border border-white/15 px-4 py-2 rounded-full text-xs font-semibold shadow-xl pointer-events-none"
                >
                  {toastMsg}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Dot Pattern Background */}
            <div
              className="absolute inset-0 pointer-events-none opacity-25"
              style={{
                backgroundImage: 'radial-gradient(#52525b 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            />

            {/* Bottom-left live card spec pill */}
            {activeCanvas === 'card' && (
              <div className="absolute bottom-6 left-6 z-30 bg-zinc-800/90 backdrop-blur border border-white/10 rounded-lg px-3.5 py-2 text-[11px] text-zinc-300 flex items-center gap-3 pointer-events-none">
                <span className="font-semibold text-white capitalize">{cardDesign.variant.replace('-', ' ')}</span>
                <span className="text-zinc-500">•</span>
                <span>{vertical ? 'Vertical (Portrait)' : 'Horizontal (Landscape)'}</span>
                <span className="text-zinc-500">•</span>
                <span className="font-mono">
                  {cardDims.widthMm.toFixed(1)} × {cardDims.heightMm.toFixed(1)} mm
                </span>
                <span className="text-zinc-500 hidden xl:inline">•</span>
                <span className="font-mono text-zinc-400 hidden xl:inline">
                  300 DPI: {cardDims.dpi300Width}×{cardDims.dpi300Height}px
                </span>
              </div>
            )}

            {/* Zoom & View Controls */}
            <div className="absolute bottom-6 right-6 flex gap-1.5 z-30">
              <Button size="sm" color="default" variant="flat" onClick={handleResetView}>
                Reset View
              </Button>
              <Button isIconOnly size="sm" color="secondary" variant="flat" onClick={handleZoomOut} aria-label="Zoom Out">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" />
                </svg>
              </Button>
              <div className="bg-zinc-800 text-white px-2.5 py-1 rounded-lg flex items-center font-mono text-xs border border-white/10">
                {Math.round(scale * 100)}%
              </div>
              <Button isIconOnly size="sm" color="secondary" variant="flat" onClick={handleZoomIn} aria-label="Zoom In">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
              </Button>
            </div>

            {/* Canvas Container */}
            <div
              className="relative w-full h-full flex items-center justify-center"
              style={{ transform: `translate(${panOffset.x}px, ${panOffset.y}px)` }}
            >
              <AnimatePresence mode="wait">
                {activeCanvas === 'card' && (
                  <motion.div
                    key="card-canvas"
                    className="absolute flex flex-row gap-12 p-16 origin-center items-center"
                    initial={{ opacity: 0, scale: scale * 0.94 }}
                    animate={{ opacity: 1, scale }}
                    exit={{ opacity: 0, scale: scale * 0.94 }}
                    transition={{ duration: 0.18 }}
                    style={{ width: 'max-content', height: 'max-content' }}
                  >
                    {userMode === 'student' ? (
                      <>
                        <motion.div drag dragMomentum={false} className="relative group document-card">
                          <div className="absolute -top-9 left-0 right-0 flex items-center justify-between doc-label">
                            <span className="bg-zinc-800 text-white px-3 py-1 rounded-t text-xs font-semibold shadow-lg border border-b-0 border-white/10">
                              Student ID — Front
                            </span>
                            <span className="text-[11px] font-mono text-zinc-400">
                              {cardDims.widthMm.toFixed(1)} × {cardDims.heightMm.toFixed(1)} mm
                            </span>
                          </div>
                          <div className="shadow-2xl rounded-2xl transition-shadow hover:shadow-blue-500/20">
                            <StudentCardFrontTemplate ref={cardFrontRef} data={formData} design={cardDesign} />
                          </div>
                        </motion.div>

                        <motion.div drag dragMomentum={false} className="relative group document-card">
                          <div className="absolute -top-9 left-0 right-0 flex items-center justify-between doc-label">
                            <span className="bg-zinc-800 text-white px-3 py-1 rounded-t text-xs font-semibold shadow-lg border border-b-0 border-white/10">
                              Student ID — Back
                            </span>
                            <span className="text-[11px] font-mono text-zinc-400">
                              {vertical ? 'Portrait' : 'Landscape'}
                            </span>
                          </div>
                          <div className="shadow-2xl rounded-2xl transition-shadow hover:shadow-blue-500/20">
                            <StudentCardBackTemplate ref={cardBackRef} data={formData} design={cardDesign} />
                          </div>
                        </motion.div>
                      </>
                    ) : (
                      <>
                        <motion.div drag dragMomentum={false} className="relative group document-card">
                          <div className="absolute -top-9 left-0 right-0 flex items-center justify-between doc-label">
                            <span className="bg-zinc-800 text-white px-3 py-1 rounded-t text-xs font-semibold shadow-lg border border-b-0 border-white/10">
                              Faculty ID — Front
                            </span>
                            <span className="text-[11px] font-mono text-zinc-400">
                              {cardDims.widthMm.toFixed(1)} × {cardDims.heightMm.toFixed(1)} mm
                            </span>
                          </div>
                          <div className="shadow-2xl rounded-2xl transition-shadow hover:shadow-blue-500/20">
                            <TeacherIdFrontTemplate ref={teacherIdFrontRef} data={formData} design={cardDesign} />
                          </div>
                        </motion.div>

                        <motion.div drag dragMomentum={false} className="relative group document-card">
                          <div className="absolute -top-9 left-0 right-0 flex items-center justify-between doc-label">
                            <span className="bg-zinc-800 text-white px-3 py-1 rounded-t text-xs font-semibold shadow-lg border border-b-0 border-white/10">
                              Faculty ID — Back
                            </span>
                            <span className="text-[11px] font-mono text-zinc-400">
                              {vertical ? 'Portrait' : 'Landscape'}
                            </span>
                          </div>
                          <div className="shadow-2xl rounded-2xl transition-shadow hover:shadow-blue-500/20">
                            <TeacherIdBackTemplate ref={teacherIdBackRef} data={formData} design={cardDesign} />
                          </div>
                        </motion.div>
                      </>
                    )}
                  </motion.div>
                )}

                {activeCanvas === 'main' && (
                  <motion.div
                    key="main-canvas"
                    ref={containerRef}
                    className="absolute flex flex-row gap-10 p-20 origin-center"
                    initial={{ opacity: 0, scale: scale * 0.94 }}
                    animate={{ opacity: 1, scale }}
                    exit={{ opacity: 0, scale: scale * 0.94 }}
                    transition={{ duration: 0.18 }}
                    style={{ width: 'max-content', height: 'max-content' }}
                  >
                    {userMode === 'student' ? (
                      <>
                        <motion.div drag dragMomentum={false} className="relative group document-card">
                          <div className="absolute -top-8 left-0 bg-zinc-800 text-white px-3 py-1 rounded-t text-sm doc-label shadow-lg">
                            Tuition Statement
                          </div>
                          <div className="shadow-2xl transition-shadow hover:shadow-blue-500/20">
                            <TuitionTemplate ref={tuitionRef} data={formData} />
                          </div>
                        </motion.div>

                        <motion.div drag dragMomentum={false} className="relative group document-card">
                          <div className="absolute -top-8 left-0 bg-zinc-800 text-white px-3 py-1 rounded-t text-sm doc-label shadow-lg">
                            Transcript
                          </div>
                          <div className="shadow-2xl transition-shadow hover:shadow-blue-500/20">
                            <TranscriptTemplate ref={transcriptRef} data={formData} />
                          </div>
                        </motion.div>

                        <motion.div drag dragMomentum={false} className="relative group document-card">
                          <div className="absolute -top-8 left-0 bg-zinc-800 text-white px-3 py-1 rounded-t text-sm doc-label shadow-lg">
                            Course Schedule
                          </div>
                          <div className="shadow-2xl transition-shadow hover:shadow-blue-500/20">
                            <ScheduleTemplate ref={scheduleRef} data={formData} />
                          </div>
                        </motion.div>
                      </>
                    ) : (
                      <>
                        <motion.div drag dragMomentum={false} className="relative group document-card">
                          <div className="absolute -top-8 left-0 bg-zinc-800 text-white px-3 py-1 rounded-t text-sm doc-label shadow-lg">
                            Teaching Certificate
                          </div>
                          <div className="shadow-2xl transition-shadow hover:shadow-blue-500/20">
                            <TeachingCertificateTemplate ref={teachingCertRef} data={formData} />
                          </div>
                        </motion.div>

                        <motion.div drag dragMomentum={false} className="relative group document-card">
                          <div className="absolute -top-8 left-0 bg-zinc-800 text-white px-3 py-1 rounded-t text-sm doc-label shadow-lg">
                            Employment Letter
                          </div>
                          <div className="shadow-2xl transition-shadow hover:shadow-blue-500/20">
                            <EmploymentLetterTemplate data={formData} />
                          </div>
                        </motion.div>

                        <motion.div drag dragMomentum={false} className="relative group document-card">
                          <div className="absolute -top-8 left-0 bg-zinc-800 text-white px-3 py-1 rounded-t text-sm doc-label shadow-lg">
                            Salary Statement
                          </div>
                          <div className="shadow-2xl transition-shadow hover:shadow-blue-500/20">
                            <SalaryStatementTemplate data={formData} />
                          </div>
                        </motion.div>
                      </>
                    )}
                  </motion.div>
                )}

                {activeCanvas === 'extra' && (
                  <motion.div
                    key="extra-canvas"
                    className="absolute flex flex-row gap-10 p-20 origin-center"
                    initial={{ opacity: 0, scale: scale * 0.94 }}
                    animate={{ opacity: 1, scale }}
                    exit={{ opacity: 0, scale: scale * 0.94 }}
                    transition={{ duration: 0.18 }}
                    style={{ width: 'max-content', height: 'max-content' }}
                  >
                    {userMode === 'student' ? (
                      <>
                        <motion.div drag dragMomentum={false} className="relative group document-card">
                          <div className="absolute -top-8 left-0 bg-zinc-800 text-white px-3 py-1 rounded-t text-sm doc-label shadow-lg">
                            Admission Letter
                          </div>
                          <div className="shadow-2xl transition-shadow hover:shadow-blue-500/20">
                            <AdmissionLetterTemplate ref={admissionRef} data={formData} />
                          </div>
                        </motion.div>

                        <motion.div drag dragMomentum={false} className="relative group document-card">
                          <div className="absolute -top-8 left-0 bg-zinc-800 text-white px-3 py-1 rounded-t text-sm doc-label shadow-lg">
                            Enrollment Cert
                          </div>
                          <div className="shadow-2xl transition-shadow hover:shadow-blue-500/20">
                            <EnrollmentCertificateTemplate ref={enrollmentRef} data={formData} />
                          </div>
                        </motion.div>

                        <motion.div drag dragMomentum={false} className="relative group document-card">
                          <div className="absolute -top-8 left-0 bg-zinc-800 text-white px-3 py-1 rounded-t text-sm doc-label shadow-lg">
                            Proof of Enrollment
                          </div>
                          <div className="shadow-2xl transition-shadow hover:shadow-blue-500/20">
                            <ProofOfEnrollmentTemplate ref={proofOfEnrollmentRef} data={formData} />
                          </div>
                        </motion.div>
                      </>
                    ) : (
                      <div className="flex items-center justify-center h-96">
                        <div className="text-center text-foreground/60">
                          <div className="text-lg font-medium mb-2">Additional Faculty Documents</div>
                          <div className="text-sm">Use the ID Card Designer tab to design and print Faculty IDs.</div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Print Studio Modal & Dedicated @media print Portal */}
      <PrintStudioModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        currentData={formData}
        currentDesign={cardDesign}
        currentRole={userMode}
        printQueue={printQueue}
        onOpenDownloadModal={() => {
          setIsPrintModalOpen(false);
          setIsDownloadModalOpen(true);
        }}
      />

      {/* Unified Selective / All-Files Download Modal */}
      <DownloadModal
        isOpen={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)}
        userMode={userMode}
        personName={rawPersonName}
        documents={downloadDocuments}
        onDownloadSelected={handleDownloadSelectedDocs}
        onDownloadSingle={handleDownloadSingleDoc}
      />
    </>
  );
};

export default App;
