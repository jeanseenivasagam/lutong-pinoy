import React, { useState } from 'react';
import siteConfig from '../../site.config.json';

interface GooglePlayBadgeProps {
  size?: 'sm' | 'md';
}

/**
 * Official "GET IT ON Google Play" badge linking to the Lutong Pinoy store listing.
 * Falls back to a styled text badge if the badge image fails to load.
 */
export const GooglePlayBadge: React.FC<GooglePlayBadgeProps> = ({ size = 'md' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <a
      href={siteConfig.playStoreUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`gp-badge-link gp-badge-link--${size}`}
      title="Download Lutong Pinoy on Google Play"
      aria-label="Get it on Google Play"
    >
      {!imgFailed ? (
        <img
          src="/google-play-badge.png"
          alt="Get it on Google Play"
          className={`gp-official-img gp-official-img--${size}`}
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span className={`gp-text-badge gp-text-badge--${size}`}>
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
          <span className="gp-text-badge__text">
            <span className="gp-text-badge__eyebrow">GET IT ON</span>
            <span className="gp-text-badge__title">Google Play</span>
          </span>
        </span>
      )}
    </a>
  );
};
