// Standard physical ID card dimensions (in mm) and design presets
// Preview renders at 8.76 px/mm (so CR80 85.6 x 53.98 mm ≈ 750 x 473 px).
// High-res export scales up to ~300 DPI (11.811 px/mm).

export const PX_PER_MM = 8.76;

export const CARD_SIZE_PRESETS = [
  {
    id: 'cr80',
    name: 'CR80 Standard PVC',
    description: 'Credit-card size (most PVC printers)',
    widthMm: 85.6,
    heightMm: 54.0,
  },
  {
    id: 'cr79',
    name: 'CR79 Adhesive / Compact',
    description: 'Slightly smaller clamshell card',
    widthMm: 83.9,
    heightMm: 52.1,
  },
  {
    id: 'cr100',
    name: 'CR100 Oversized Badge',
    description: 'Large event / campus badge',
    widthMm: 98.5,
    heightMm: 67.0,
  },
  {
    id: 'school-badge',
    name: 'School Lanyard Pouch',
    description: 'Standard sleeve insert (3.5" × 2.5")',
    widthMm: 88.9,
    heightMm: 63.5,
  },
  {
    id: 'custom',
    name: 'Custom Size',
    description: 'Set exact width & height in mm',
    widthMm: 85.6,
    heightMm: 54.0,
  },
];

export const CARD_DESIGN_VARIANTS = [
  {
    id: 'classic',
    name: 'Classic Academic',
    description: 'Bold header banner, circular crest & structured fields',
    previewAccent: '#1d4ed8',
  },
  {
    id: 'modern-wave',
    name: 'Modern Wave',
    description: 'Curved wave header with floating portrait ring',
    previewAccent: '#0f766e',
  },
  {
    id: 'sidebar',
    name: 'Sidebar Stripe',
    description: 'Accent brand strip with crisp institutional layout',
    previewAccent: '#7c3aed',
  },
  {
    id: 'minimal',
    name: 'Minimalist Clean',
    description: 'Clean cardstock look with subtle top accent bar',
    previewAccent: '#2563eb',
  },
  {
    id: 'geometric',
    name: 'Campus Geometric',
    description: 'Diagonal angled header & bold varsity badge styling',
    previewAccent: '#dc2626',
  },
  {
    id: 'executive-dark',
    name: 'Executive Dark',
    description: 'High-contrast dark institutional card with gold/accent trim',
    previewAccent: '#d97706',
  },
];

export const INSTITUTIONAL_ACCENT_COLORS = [
  { name: 'Royal Blue', value: '#1d4ed8', secondary: '#0ea5e9' },
  { name: 'Navy', value: '#1e3a8a', secondary: '#3b82f6' },
  { name: 'Crimson', value: '#b91c1c', secondary: '#f59e0b' },
  { name: 'Forest Green', value: '#047857', secondary: '#10b981' },
  { name: 'Deep Purple', value: '#6d28d9', secondary: '#a855f7' },
  { name: 'Teal', value: '#0f766e', secondary: '#14b8a6' },
  { name: 'Amber Gold', value: '#b45309', secondary: '#f59e0b' },
  { name: 'Charcoal', value: '#1f2937', secondary: '#64748b' },
];

export const BACKGROUND_SOLID_PRESETS = [
  { name: 'Pure White', value: '#ffffff' },
  { name: 'Soft Paper', value: '#f8fafc' },
  { name: 'Warm Cream', value: '#fdfbf7' },
  { name: 'Ice Blue', value: '#eff6ff' },
  { name: 'Mint Tint', value: '#ecfdf5' },
  { name: 'Soft Lavender', value: '#f5f3ff' },
  { name: 'Midnight Navy', value: '#0f172a' },
  { name: 'Deep Charcoal', value: '#18181b' },
];

export const BACKGROUND_GRADIENT_PRESETS = [
  { name: 'Clean Frost', color1: '#ffffff', color2: '#e2e8f0', angle: 135 },
  { name: 'Sky Mist', color1: '#eff6ff', color2: '#dbeafe', angle: 135 },
  { name: 'Campus Mint', color1: '#ecfdf5', color2: '#d1fae5', angle: 135 },
  { name: 'Warm Ivory', color1: '#fffbeb', color2: '#fef3c7', angle: 135 },
  { name: 'Royal Academic', color1: '#1e3a8a', color2: '#2563eb', angle: 135 },
  { name: 'Emerald Scholar', color1: '#064e3b', color2: '#0f766e', angle: 135 },
  { name: 'Crimson Crest', color1: '#7f1d1d', color2: '#b91c1c', angle: 135 },
  { name: 'Obsidian Slate', color1: '#0f172a', color2: '#1e293b', angle: 145 },
];

export const BACKGROUND_PATTERNS = [
  { id: 'dots', name: 'Micro Dots' },
  { id: 'diagonal-stripes', name: 'Diagonal Stripes' },
  { id: 'grid', name: 'Fine Grid' },
  { id: 'vertical-stripes', name: 'Pinstripes' },
  { id: 'checkerboard', name: 'Subtle Check' },
];

export const PHOTO_SHAPES = [
  { id: 'rounded', name: 'Rounded' },
  { id: 'rect', name: 'Sharp 3:4' },
  { id: 'square', name: 'Square' },
  { id: 'circle', name: 'Circle' },
];

export const DEFAULT_CARD_DESIGN = {
  variant: 'classic',
  orientation: 'horizontal', // 'horizontal' | 'vertical'
  sizePreset: 'cr80',
  widthMm: 85.6,
  heightMm: 54.0,
  borderRadius: 18,
  accentColor: '#1d4ed8',
  secondaryColor: '#0ea5e9',
  // Background customization
  bgType: 'solid', // 'solid' | 'gradient' | 'pattern' | 'image'
  bgColor: '#ffffff',
  bgColor2: '#dbeafe',
  bgGradientAngle: 135,
  bgPattern: 'dots',
  bgPatternColor: '#94a3b8',
  bgPatternOpacity: 0.22,
  bgPatternScale: 18,
  bgImage: null,
  bgImageFit: 'cover', // 'cover' | 'contain' | 'fill'
  bgOverlayColor: '#ffffff',
  bgOverlayOpacity: 0.25,
  applyBgToBack: false,
  backBgImage: null,
  // Text & visual elements
  textTheme: 'auto', // 'auto' | 'dark' | 'light'
  photoShape: 'rounded',
  showPhotoBorder: true,
  showBarcode: true,
  barcodeLocation: 'back', // 'front' | 'back' | 'both' | 'none'
  showMagneticStripe: true,
  showLanyardSlot: false,
  showSignature: true,
  showDates: true,
  showExtraFields: true,
  showLogoWatermark: true,
};

/**
 * Compute pixel dimensions from mm for the canvas/template.
 */
export function getCardPixelDimensions(design) {
  const widthMm = Math.max(40, Math.min(140, Number(design?.widthMm) || 85.6));
  const heightMm = Math.max(40, Math.min(140, Number(design?.heightMm) || 54.0));
  return {
    widthPx: Math.round(widthMm * PX_PER_MM),
    heightPx: Math.round(heightMm * PX_PER_MM),
    widthMm,
    heightMm,
    dpi300Width: Math.round((widthMm / 25.4) * 300),
    dpi300Height: Math.round((heightMm / 25.4) * 300),
  };
}

/**
 * Determine whether the card layout should render in vertical (portrait) mode.
 */
export function isVerticalCard(design) {
  if (!design) return false;
  if (design.heightMm > design.widthMm) return true;
  if (design.widthMm > design.heightMm) return false;
  return design.orientation === 'vertical';
}

/**
 * Parse hex color to RGB tuple for relative luminance / contrast calculation.
 */
export function hexToRgb(hex) {
  if (!hex || typeof hex !== 'string') return { r: 255, g: 255, b: 255 };
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  if (clean.length !== 6) return { r: 255, g: 255, b: 255 };
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return { r: 255, g: 255, b: 255 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function hexToRgba(hex, alpha = 1) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * WCAG relative luminance (0 = black, 1 = white)
 */
export function getLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Resolve text colors based on design settings & background luminance for crisp contrast.
 */
export function resolveTextPalette(design, isBack = false) {
  const isExecutive = design.variant === 'executive-dark';
  const usesCustomBg = !isBack || design.applyBgToBack;

  let isDarkSurface = false;

  if (design.textTheme === 'light') {
    isDarkSurface = true;
  } else if (design.textTheme === 'dark') {
    isDarkSurface = false;
  } else {
    // Auto mode: detect surface luminance
    if (!usesCustomBg) {
      isDarkSurface = isExecutive;
    } else if (design.bgType === 'solid' || design.bgType === 'pattern') {
      const effectiveBg = isExecutive && design.bgColor === '#ffffff' ? '#0f172a' : design.bgColor;
      isDarkSurface = getLuminance(effectiveBg) < 0.35;
    } else if (design.bgType === 'gradient') {
      const avgLum = (getLuminance(design.bgColor) + getLuminance(design.bgColor2)) / 2;
      isDarkSurface = avgLum < 0.38;
    } else if (design.bgType === 'image') {
      // Base on overlay color when overlay is strong, otherwise default by executive variant
      if (design.bgOverlayOpacity >= 0.35) {
        isDarkSurface = getLuminance(design.bgOverlayColor) < 0.38;
      } else {
        isDarkSurface = isExecutive;
      }
    }
  }

  return isDarkSurface
    ? {
        isDark: true,
        primary: '#f8fafc',
        secondary: '#cbd5e1',
        muted: '#94a3b8',
        border: 'rgba(255, 255, 255, 0.18)',
        surfaceCard: 'rgba(15, 23, 42, 0.45)',
        footerBg: 'rgba(15, 23, 42, 0.55)',
      }
    : {
        isDark: false,
        primary: '#0f172a',
        secondary: '#334155',
        muted: '#64748b',
        border: 'rgba(15, 23, 42, 0.12)',
        surfaceCard: 'rgba(255, 255, 255, 0.72)',
        footerBg: 'rgba(255, 255, 255, 0.85)',
      };
}

/**
 * Pick white or dark text on an accent color background (WCAG contrast).
 */
export function getContrastOnColor(hex) {
  return getLuminance(hex) > 0.42 ? '#0f172a' : '#ffffff';
}

/**
 * Blend a hex color toward white or black by ratio (0..1).
 */
function blendHex(hex, targetHex, ratio) {
  const a = hexToRgb(hex);
  const b = hexToRgb(targetHex);
  const r = Math.round(a.r + (b.r - a.r) * ratio);
  const g = Math.round(a.g + (b.g - a.g) * ratio);
  const bl = Math.round(a.b + (b.b - a.b) * ratio);
  return `#${[r, g, bl].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Return a high-contrast version of `accentHex` for text placed on a light or dark surface.
 * Prevents low-contrast dark-blue-on-dark-blue or pale-yellow-on-white text.
 */
export function getReadableAccentColor(accentHex, isDarkSurface) {
  const lum = getLuminance(accentHex);
  if (isDarkSurface) {
    if (lum >= 0.45) return accentHex;
    // Lighten strongly so text reads cleanly over dark navy/charcoal/saturated dark backgrounds
    const ratio = lum < 0.15 ? 0.74 : 0.56;
    return blendHex(accentHex, '#ffffff', ratio);
  }
  // Light surface: darken very bright accents (e.g., yellow/cyan) for readability
  if (lum <= 0.35) return accentHex;
  return blendHex(accentHex, '#0f172a', 0.45);
}

/**
 * Build CSS background styles for the card body/canvas.
 * Uses standard CSS gradients compatible with both modern browsers, print, and html2canvas.
 */
export function getCardBackgroundStyle(design, isBack = false) {
  const isExecutive = design.variant === 'executive-dark';

  // Back side with separate image or clean cardstock when applyBgToBack is false
  if (isBack && !design.applyBgToBack) {
    if (design.backBgImage) {
      return {
        backgroundColor: '#ffffff',
        backgroundImage: `url(${design.backBgImage})`,
        backgroundSize: design.bgImageFit === 'fill' ? '100% 100%' : design.bgImageFit,
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      };
    }
    return {
      backgroundColor: isExecutive ? '#0f172a' : '#ffffff',
    };
  }

  const baseColor =
    isExecutive && design.bgType === 'solid' && design.bgColor === '#ffffff'
      ? '#0f172a'
      : design.bgColor || '#ffffff';

  if (design.bgType === 'solid') {
    return {
      backgroundColor: baseColor,
    };
  }

  if (design.bgType === 'gradient') {
    const angle = Number(design.bgGradientAngle) || 135;
    return {
      backgroundColor: design.bgColor || '#ffffff',
      backgroundImage: `linear-gradient(${angle}deg, ${design.bgColor || '#ffffff'}, ${design.bgColor2 || '#dbeafe'})`,
    };
  }

  if (design.bgType === 'pattern') {
    const pColor = hexToRgba(design.bgPatternColor || '#94a3b8', design.bgPatternOpacity ?? 0.2);
    const scale = Math.max(8, Math.min(48, Number(design.bgPatternScale) || 18));

    switch (design.bgPattern) {
      case 'diagonal-stripes':
        return {
          backgroundColor: baseColor,
          backgroundImage: `repeating-linear-gradient(-45deg, ${pColor} 0px, ${pColor} ${Math.max(2, Math.round(scale * 0.25))}px, transparent ${Math.max(2, Math.round(scale * 0.25))}px, transparent ${scale}px)`,
        };
      case 'grid':
        return {
          backgroundColor: baseColor,
          backgroundImage: `linear-gradient(to right, ${pColor} 1px, transparent 1px), linear-gradient(to bottom, ${pColor} 1px, transparent 1px)`,
          backgroundSize: `${scale}px ${scale}px`,
        };
      case 'vertical-stripes':
        return {
          backgroundColor: baseColor,
          backgroundImage: `repeating-linear-gradient(to right, ${pColor} 0px, ${pColor} ${Math.max(2, Math.round(scale * 0.22))}px, transparent ${Math.max(2, Math.round(scale * 0.22))}px, transparent ${scale}px)`,
        };
      case 'checkerboard':
        return {
          backgroundColor: baseColor,
          backgroundImage: `linear-gradient(45deg, ${pColor} 25%, transparent 25%), linear-gradient(-45deg, ${pColor} 25%, transparent 25%), linear-gradient(45deg, transparent 75%, ${pColor} 75%), linear-gradient(-45deg, transparent 75%, ${pColor} 75%)`,
          backgroundSize: `${scale}px ${scale}px`,
          backgroundPosition: `0 0, 0 ${scale / 2}px, ${scale / 2}px -${scale / 2}px, -${scale / 2}px 0px`,
        };
      case 'dots':
      default: {
        const radius = Math.max(1.2, scale * 0.11);
        return {
          backgroundColor: baseColor,
          backgroundImage: `radial-gradient(circle, ${pColor} ${radius}px, transparent ${radius + 0.5}px)`,
          backgroundSize: `${scale}px ${scale}px`,
        };
      }
    }
  }

  if (design.bgType === 'image') {
    const imgSrc = isBack && design.backBgImage ? design.backBgImage : design.bgImage;
    if (!imgSrc) {
      return { backgroundColor: baseColor };
    }
    return {
      backgroundColor: baseColor,
      backgroundImage: `url(${imgSrc})`,
      backgroundSize: design.bgImageFit === 'fill' ? '100% 100%' : design.bgImageFit || 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
    };
  }

  return { backgroundColor: baseColor };
}

/**
 * Deterministic visual barcode bars encoded from any alphanumeric ID string.
 * Renders as crisp vector SVG (scales cleanly to 300+ DPI).
 */
export function encodeBarcodePattern(value) {
  const text = String(value || 'ID-000000').toUpperCase();
  const bars = [2, 1, 1, 2, 1, 3]; // start guard
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    const pattern = [
      ((code >> 0) & 1) ? 2 : 1,
      ((code >> 1) & 1) ? 2 : 1,
      ((code >> 2) & 1) ? 3 : 1,
      ((code >> 3) & 1) ? 2 : 1,
      ((code >> 4) & 1) ? 1 : 2,
      ((code >> 5) & 1) ? 2 : 1,
    ];
    bars.push(...pattern);
  }
  bars.push(2, 1, 2, 1, 1, 2); // stop guard
  return bars;
}
