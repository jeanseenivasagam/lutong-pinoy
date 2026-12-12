import React from 'react';
import siteConfig from '../../site.config.json';
import { ComingSoonPlayBadge } from './ComingSoonPlayBadge';
import { ThemeToggle } from './ThemeToggle';

interface GooglePlayBannerProps {
  compact?: boolean;
}

/**
 * Persistent top banner shown on every screen in "/app" (and visible inside the
 * emulated device viewport on "/"). Renders the Coming Soon badge while in closed
 * testing, or the official Google Play badge PNG once `showPlayBadge: true`.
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
          {siteConfig.showPlayBadge ? 'Get the full Android app' : 'Closed testing preview'}
        </span>
      </div>

      <ThemeToggle />
      <ComingSoonPlayBadge size="sm" popoverAlign="right" />
    </aside>
  );
};
