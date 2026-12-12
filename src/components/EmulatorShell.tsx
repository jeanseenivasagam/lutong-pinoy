import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FoldHorizontal,
  Maximize2,
  RotateCcw,
  RotateCw,
  Smartphone,
  Tablet,
  UnfoldHorizontal
} from 'lucide-react';
import devicesConfig from '../../devices.json';
import { DevicePreset } from '../types/models';
import { DEMO_STORAGE_KEY } from '../state/DemoStoreContext';
import { ComingSoonPlayBadge } from './ComingSoonPlayBadge';
import { DeveloperProfileCard } from './DeveloperProfileCard';
import { ThemeToggle } from './ThemeToggle';

const ALL_DEVICES = devicesConfig.devices as DevicePreset[];
const BEZEL_PADDING = 12;

type DeviceCategory = 'phone' | 'tablet' | 'foldable';

const CATEGORY_DEFAULTS: Record<DeviceCategory, string> = {
  phone: 'phone-standard',
  tablet: 'tablet-8',
  foldable: 'foldable-unfolded'
};

export const EmulatorShell: React.FC = () => {
  const [deviceId, setDeviceId] = useState<string>(devicesConfig.defaultDeviceId);
  const [landscape, setLandscape] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [canvasSize, setCanvasSize] = useState({ width: 960, height: 820 });
  const canvasRef = useRef<HTMLDivElement | null>(null);

  const device = useMemo(
    () => ALL_DEVICES.find((d) => d.id === deviceId) ?? ALL_DEVICES[0],
    [deviceId]
  );

  const screenWidth = landscape ? device.height : device.width;
  const screenHeight = landscape ? device.width : device.height;
  const frameWidth = screenWidth + BEZEL_PADDING * 2;
  const frameHeight = screenHeight + BEZEL_PADDING * 2;

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const isDesktop = window.innerWidth >= 1024;
      const availW = Math.max(240, rect.width - 16);
      const availH = isDesktop
        ? Math.max(360, rect.height - 12)
        : Math.max(480, Math.min(window.innerHeight - 140, 740));
      setCanvasSize({ width: availW, height: availH });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  const scale = useMemo(() => {
    return Math.min(1, canvasSize.width / frameWidth, canvasSize.height / frameHeight);
  }, [canvasSize, frameWidth, frameHeight]);

  const scaledHeight = Math.round(frameHeight * scale);
  const scaledWidth = Math.round(frameWidth * scale);

  const categoryDevices = useMemo(
    () => ALL_DEVICES.filter((d) => d.category === device.category),
    [device.category]
  );

  const switchCategory = (cat: DeviceCategory) => {
    if (device.category === cat) return;
    setDeviceId(CATEGORY_DEFAULTS[cat]);
    setLandscape(false);
  };

  const handleFoldToggle = () => {
    if (device.foldToggleToId) {
      setDeviceId(device.foldToggleToId);
      setLandscape(false);
    }
  };

  const handleResetDemo = () => {
    try {
      localStorage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setIframeKey((k) => k + 1);
  };

  const openFullApp = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.history.pushState({}, '', '/app');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const isTablet = device.category === 'tablet';
  const showVerticalCrease =
    (device.hasCenterCrease && !landscape) || (device.hasHorizontalCrease && landscape);
  const showHorizontalCrease =
    (device.hasHorizontalCrease && !landscape) || (device.hasCenterCrease && landscape);

  const cameraClass =
    device.cameraStyle === 'pill'
      ? 'hw-cutout--pill'
      : device.cameraStyle === 'bezel-dot'
        ? 'hw-cutout--bezel-dot'
        : 'hw-cutout--punch-hole';

  return (
    <div className="showcase-page">
      <div className="showcase-layout">
        {/* COMPACT LEFT SIDEBAR (~26-28% width, 336px): App Overview, SINGLE Play Badge, Developer Card */}
        <aside className="showcase-left">
          <div className="showcase-intro">
            <div className="showcase-brand-row">
              <img
                src="/assets/lola-mascot.png"
                alt="Lutong Pinoy mascot"
                className="showcase-brand-icon"
              />
              <div className="showcase-brand-text">
                <span className="showcase-demo-pill">Interactive Web Demo</span>
                <h1 className="showcase-title">Lutong Pinoy</h1>
              </div>
              <ThemeToggle />
            </div>

            <p className="showcase-pitch">
              110 authentic Filipino recipes with a flexible weekly meal planner, smart Palengke
              grocery list, and hands-free Cooking Mode.
            </p>

            {/* STRICTLY SINGLE Google Play Badge on the entire screen */}
            <div className="showcase-play-cta">
              <ComingSoonPlayBadge size="md" popoverAlign="left" />
              <p className="showcase-disclaimer">
                Note: This is an interactive web demo preview. For full features, offline access,
                and the best experience, get the official Lutong Pinoy app on Google Play (Coming
                Soon).
              </p>
            </div>
          </div>

          <div className="showcase-dev-wrap">
            <DeveloperProfileCard />
          </div>
        </aside>

        {/* EXPANSIVE RIGHT DEVICE STAGE (~72-74% width, full viewport height) */}
        <main className="showcase-right">
          {/* Sleek Single-Row Compact Device Toolbar (h ~40px) */}
          <div className="showcase-dock" role="toolbar" aria-label="Device preview controls">
            <div className="dock-segment" role="group" aria-label="Device category">
              <button
                type="button"
                className={`dock-segment__btn ${device.category === 'phone' ? 'dock-segment__btn--active' : ''}`}
                onClick={() => switchCategory('phone')}
              >
                <Smartphone size={13} />
                <span>Phone</span>
              </button>
              <button
                type="button"
                className={`dock-segment__btn ${device.category === 'tablet' ? 'dock-segment__btn--active' : ''}`}
                onClick={() => switchCategory('tablet')}
              >
                <Tablet size={13} />
                <span>Tablet</span>
              </button>
              <button
                type="button"
                className={`dock-segment__btn ${device.category === 'foldable' ? 'dock-segment__btn--active' : ''}`}
                onClick={() => switchCategory('foldable')}
              >
                <FoldHorizontal size={13} />
                <span>Foldable</span>
              </button>
            </div>

            <span className="dock-divider" aria-hidden="true" />

            <label htmlFor="device-preset-select" className="sr-only">
              Select device size preset
            </label>
            <select
              id="device-preset-select"
              className="dock-select"
              value={device.id}
              onChange={(e) => {
                setDeviceId(e.target.value);
                setLandscape(false);
              }}
            >
              {categoryDevices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.width}×{d.height})
                </option>
              ))}
            </select>

            <button
              type="button"
              className={`dock-btn ${landscape ? 'dock-btn--active' : ''}`}
              onClick={() => setLandscape((v) => !v)}
              title="Rotate Portrait / Landscape"
            >
              <RotateCw size={13} />
              <span className="dock-btn__label">{landscape ? 'Landscape' : 'Portrait'}</span>
            </button>

            {device.category === 'foldable' && device.foldToggleToId && (
              <button
                type="button"
                className="dock-btn dock-btn--accent"
                onClick={handleFoldToggle}
                title="Toggle Fold / Unfold"
              >
                <UnfoldHorizontal size={13} />
                <span>{device.foldState === 'folded' ? 'Unfold' : 'Fold'}</span>
              </button>
            )}

            <button
              type="button"
              className="dock-btn"
              onClick={handleResetDemo}
              title="Reset all demo data in localStorage"
            >
              <RotateCcw size={13} />
              <span className="dock-btn__label">Reset</span>
            </button>

            <a
              href="/app"
              className="dock-btn dock-btn--primary"
              onClick={openFullApp}
              title="Open standalone app without device frame"
            >
              <Maximize2 size={12} />
              <span>Full App</span>
            </a>
          </div>

          {/* Maximized Dynamic Auto-Fit Mockup Canvas */}
          <div className="showcase-canvas" ref={canvasRef}>
            <div
              className="device-scaled-box"
              style={{ width: scaledWidth, height: scaledHeight }}
            >
              <div
                className="device-frame-scaler"
                style={{
                  width: frameWidth,
                  height: frameHeight,
                  transform: `scale(${scale})`
                }}
              >
                <div
                  className={`hw-chassis ${isTablet ? 'hw-chassis--tablet' : 'hw-chassis--phone'}`}
                  style={{
                    width: frameWidth,
                    height: frameHeight,
                    borderRadius: device.bezelRadius
                  }}
                >
                  {!landscape ? (
                    <>
                      <span className="hw-btn hw-btn--vol-up" aria-hidden="true" />
                      <span className="hw-btn hw-btn--vol-down" aria-hidden="true" />
                      <span className="hw-btn hw-btn--power" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      <span className="hw-btn-top hw-btn-top--vol-up" aria-hidden="true" />
                      <span className="hw-btn-top hw-btn-top--vol-down" aria-hidden="true" />
                      <span className="hw-btn-top hw-btn-top--power" aria-hidden="true" />
                    </>
                  )}

                  {showVerticalCrease && (
                    <>
                      <span className="hw-hinge-cap hw-hinge-cap--top" aria-hidden="true" />
                      <span className="hw-hinge-cap hw-hinge-cap--bottom" aria-hidden="true" />
                    </>
                  )}
                  {showHorizontalCrease && (
                    <>
                      <span className="hw-hinge-cap hw-hinge-cap--left" aria-hidden="true" />
                      <span className="hw-hinge-cap hw-hinge-cap--right" aria-hidden="true" />
                    </>
                  )}

                  {device.cameraStyle === 'bezel-dot' && (
                    <div className="hw-cutout hw-cutout--bezel-dot" aria-hidden="true" />
                  )}

                  <div
                    className="hw-screen"
                    style={{
                      borderRadius: device.screenRadius,
                      clipPath: `inset(0 round ${device.screenRadius}px)`
                    }}
                  >
                    <div
                      className={`hw-statusbar ${device.cameraStyle === 'bezel-dot' ? 'hw-statusbar--tablet' : ''}`}
                      aria-hidden="true"
                    >
                      <span className="hw-statusbar__time">10:00</span>

                      {device.cameraStyle !== 'bezel-dot' && (
                        <span className={`hw-cutout ${cameraClass}`}>
                          <span className="hw-cutout__lens" />
                        </span>
                      )}

                      <span className="hw-statusbar__icons">
                        <svg width="14" height="10" viewBox="0 0 14 10" fill="currentColor">
                          <rect x="0" y="7" width="2.2" height="3" rx="0.7" />
                          <rect x="3.4" y="5" width="2.2" height="5" rx="0.7" />
                          <rect x="6.8" y="2.8" width="2.2" height="7.2" rx="0.7" />
                          <rect x="10.2" y="0.5" width="2.2" height="9.5" rx="0.7" />
                        </svg>
                        <svg width="13" height="10" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                          <path d="M1.5 4.2C5.2 0.9 10.8 0.9 14.5 4.2" />
                          <path d="M4.2 7C6.4 5 9.6 5 11.8 7" />
                          <circle cx="8" cy="10" r="1.2" fill="currentColor" stroke="none" />
                        </svg>
                        <svg width="20" height="10" viewBox="0 0 22 11" fill="none">
                          <rect x="0.75" y="1" width="18" height="9" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
                          <rect x="2.6" y="2.8" width="13.5" height="5.4" rx="1.2" fill="currentColor" />
                          <path d="M20.2 3.8V7.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                        </svg>
                      </span>
                    </div>

                    <div className="device-iframe-host">
                      {showVerticalCrease && <div className="fold-crease-v" aria-hidden="true" />}
                      {showHorizontalCrease && <div className="fold-crease-h" aria-hidden="true" />}

                      <iframe
                        key={iframeKey}
                        src="/app?embedded=1"
                        title={`Lutong Pinoy Demo — ${device.name}`}
                        className="device-iframe"
                      />
                    </div>

                    <div className="hw-gesture-bar" aria-hidden="true">
                      <span className="hw-gesture-bar__pill" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="showcase-caption">
            <span>
              <strong>{device.name}</strong> · {screenWidth} × {screenHeight} px
            </span>
            <span aria-hidden="true">·</span>
            <span>{landscape ? 'Landscape' : 'Portrait'}</span>
            <span aria-hidden="true">·</span>
            <span>Scale {Math.round(scale * 100)}%</span>
          </div>
        </main>
      </div>
    </div>
  );
};
