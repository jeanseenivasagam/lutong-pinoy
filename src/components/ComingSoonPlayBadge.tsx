import React, { useEffect, useRef, useState } from 'react';
import siteConfig from '../../site.config.json';

interface ComingSoonPlayBadgeProps {
  size?: 'sm' | 'md';
  popoverAlign?: 'center' | 'right';
}

const CLOSED_TESTING_NOTE =
  'Currently in 14-day closed testing on Google Play — public release coming soon!';

/**
 * Displays the official Google Play badge PNG when `siteConfig.showPlayBadge` is `true`,
 * or an official-style "COMING SOON ON Google Play" badge with a subtle popover/tooltip
 * while the app is in closed testing (`showPlayBadge: false`).
 */
export const ComingSoonPlayBadge: React.FC<ComingSoonPlayBadgeProps> = ({
  size = 'md',
  popoverAlign = 'center'
}) => {
  const [open, setOpen] = useState(false);
  const [badgeStep, setBadgeStep] = useState<'png' | 'svg' | 'fallback'>('png');
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (siteConfig.showPlayBadge && badgeStep !== 'fallback') {
    return (
      <a
        href={siteConfig.playStoreUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`gp-badge-link gp-badge-link--${size}`}
        title="Get Lutong Pinoy on Google Play"
      >
        <img
          src={badgeStep === 'png' ? '/google-play-badge.png' : '/google-play-badge.svg'}
          alt="Get it on Google Play"
          className={`gp-official-img gp-official-img--${size}`}
          onError={() => setBadgeStep((prev) => (prev === 'png' ? 'svg' : 'fallback'))}
        />
      </a>
    );
  }

  return (
    <div className="gp-coming-soon-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`gp-coming-soon-btn gp-coming-soon-btn--${size}`}
        onClick={() => setOpen((v) => !v)}
        title={CLOSED_TESTING_NOTE}
        aria-expanded={open}
        aria-label="Coming Soon on Google Play — Currently in 14-day closed testing"
      >
        {/* Crisp Google Play multi-color triangle SVG */}
        <svg
          className="gp-play-triangle"
          viewBox="0 0 24 26"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M1.2 1.25C0.88 1.59 0.7 2.12 0.7 2.81V23.19C0.7 23.88 0.88 24.41 1.2 24.75L1.29 24.83L13.15 13.06V12.94L1.29 1.17L1.2 1.25Z"
            fill="#4285F4"
          />
          <path
            d="M17.1 17.01L13.15 13.06V12.94L17.1 8.99L17.19 9.04L21.88 11.71C23.22 12.47 23.22 13.71 21.88 14.47L17.19 17.14L17.1 17.01Z"
            fill="#FBBC04"
          />
          <path
            d="M17.19 17.09L13.15 13L1.2 24.75C1.64 25.22 2.38 25.28 3.21 24.8L17.19 17.09Z"
            fill="#EA4335"
          />
          <path
            d="M17.19 8.91L3.21 1.2C2.38 0.72 1.64 0.78 1.2 1.25L13.15 13L17.19 8.91Z"
            fill="#34A853"
          />
        </svg>

        <span className="gp-coming-soon-text">
          <span className="gp-coming-soon-eyebrow">COMING SOON ON</span>
          <span className="gp-coming-soon-title">Google Play</span>
        </span>
      </button>

      {open && (
        <div
          className={`gp-popover gp-popover--${popoverAlign}`}
          role="status"
          aria-live="polite"
        >
          {CLOSED_TESTING_NOTE}
        </div>
      )}
    </div>
  );
};
