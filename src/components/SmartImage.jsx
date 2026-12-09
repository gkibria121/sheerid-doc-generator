import React, { useEffect, useState } from 'react';

const isExternalUrl = (url) => typeof url === 'string' && /^https?:\/\//i.test(url.trim());

/**
 * Renders local, data-URI, or external internet image URLs reliably.
 * - For external https:// URLs, tries `crossOrigin="anonymous"` first so html2canvas PNG exports stay untainted.
 * - If the remote host lacks CORS headers, automatically retries without `crossOrigin` (using `referrerPolicy="no-referrer"`)
 *   so the image still renders cleanly on screen and in Print Studio (`window.print()`).
 * - If the remote URL is unreachable/offline, falls back to `fallbackSrc`, then `fallbackElement`.
 */
const SmartImage = ({
  src,
  fallbackSrc = null,
  fallbackElement = null,
  alt = '',
  style,
  className,
  ...rest
}) => {
  const cleanSrc = typeof src === 'string' ? src.trim() : '';
  const external = isExternalUrl(cleanSrc);

  // stage: 'cors' | 'no-cors' | 'fallback' | 'empty'
  const [stage, setStage] = useState(() => {
    if (!cleanSrc) return fallbackSrc ? 'fallback' : 'empty';
    return external ? 'cors' : 'no-cors';
  });

  useEffect(() => {
    if (!cleanSrc) {
      setStage(fallbackSrc ? 'fallback' : 'empty');
    } else if (isExternalUrl(cleanSrc)) {
      setStage('cors');
    } else {
      setStage('no-cors');
    }
  }, [cleanSrc, fallbackSrc]);

  const handleError = () => {
    if (stage === 'cors') {
      // Retry without crossOrigin for remote servers that don't send Access-Control-Allow-Origin
      setStage('no-cors');
    } else if (stage === 'no-cors' && fallbackSrc && fallbackSrc !== cleanSrc) {
      setStage('fallback');
    } else {
      setStage('empty');
    }
  };

  if (stage === 'empty') {
    return fallbackElement;
  }

  const activeSrc = stage === 'fallback' ? fallbackSrc : cleanSrc;
  const imgProps =
    stage === 'cors'
      ? { crossOrigin: 'anonymous', referrerPolicy: 'no-referrer' }
      : { referrerPolicy: 'no-referrer' };

  return (
    <img
      src={activeSrc}
      alt={alt}
      style={style}
      className={className}
      onError={handleError}
      {...imgProps}
      {...rest}
    />
  );
};

export default SmartImage;
