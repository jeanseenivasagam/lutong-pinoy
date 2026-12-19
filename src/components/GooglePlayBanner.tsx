import React from 'react';
import siteConfig from '../../site.config.json';
import { GooglePlayBadge } from './GooglePlayBadge';
import { ThemeToggle } from './ThemeToggle';

interface GooglePlayBannerProps {
  compact?: boolean;
}

/**
 * Persistent top banner shown on every screen in "/app" (and visible inside the
 * emulated device viewport on "/"), with the official Google Play badge.
 */
export const GooglePlayBanner: React.FC<GooglePlayBannerProps> = ({ compact = false }) => {
  return (
    <aside
      className={`play-banner ${compact ? 'play-banner--compact' : ''}`}
      aria-label="Lutong Pinoy Demo banner"
    >
      <div className="play-banner__meta">
        <span className="play-banner__pill">{siteConfig.demoLabel}</span>
        <span className="play-banner__copy">
          Get the full Android app
        </span>
      </div>

      <ThemeToggle />
      <GooglePlayBadge size="sm" />
    </aside>
  );
};
