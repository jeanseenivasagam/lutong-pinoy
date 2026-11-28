import React, { useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import siteConfig from '../../site.config.json';

interface GooglePlayBannerProps {
  compact?: boolean;
}

/**
 * Persistent top banner shown on every screen in both "/" and "/app".
 * Attempts to render public/google-play-badge.svg -> public/google-play-badge.png,
 * and falls back to a clearly labelled temporary placeholder badge button until
 * the official Google Play badge asset is added to public/.
 */
export const GooglePlayBanner: React.FC<GooglePlayBannerProps> = ({ compact = false }) => {
  const [badgeStep, setBadgeStep] = useState<'svg' | 'png' | 'placeholder'>('svg');

  const handleImageError = () => {
    setBadgeStep((prev) => (prev === 'svg' ? 'png' : 'placeholder'));
  };

  return (
    <aside
      className={`play-banner ${compact ? 'play-banner--compact' : ''}`}
      aria-label="Lutong Pinoy Demo — Get the real Android app on Google Play"
    >
      <div className="play-banner__meta">
        <span className="play-banner__pill">{siteConfig.demoLabel}</span>
        <span className="play-banner__copy">Try online · Get full Android app</span>
      </div>

      <a
        href={siteConfig.playStoreUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="play-banner__link"
        title="Get Lutong Pinoy on Google Play"
      >
        {badgeStep !== 'placeholder' ? (
          <img
            src={badgeStep === 'svg' ? '/google-play-badge.svg' : '/google-play-badge.png'}
            alt="Get it on Google Play"
            className="play-banner__official-img"
            onError={handleImageError}
          />
        ) : (
          <span className="play-banner__placeholder-btn">
            <Play size={14} fill="currentColor" aria-hidden="true" />
            <span className="play-banner__placeholder-text">
              <span className="play-banner__placeholder-eyebrow">GET IT ON (PLACEHOLDER)</span>
              <span className="play-banner__placeholder-title">Google Play</span>
            </span>
            <ExternalLink size={12} aria-hidden="true" className="play-banner__ext-icon" />
          </span>
        )}
      </a>
    </aside>
  );
};
