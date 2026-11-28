import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Maximize2,
  RotateCcw,
  RotateCw,
  Smartphone,
  UnfoldHorizontal
} from 'lucide-react';
import devicesConfig from '../../devices.json';
import { DevicePreset } from '../types/models';
import { DEMO_STORAGE_KEY } from '../state/DemoStoreContext';

const ALL_DEVICES = devicesConfig.devices as DevicePreset[];
const BEZEL_PADDING = 14;

export const EmulatorShell: React.FC = () => {
  const [deviceId, setDeviceId] = useState<string>(devicesConfig.defaultDeviceId);
  const [landscape, setLandscape] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [stageSize, setStageSize] = useState({ width: 1000, height: 800 });
  const stageRef = useRef<HTMLDivElement | null>(null);

  const device = useMemo(
    () => ALL_DEVICES.find((d) => d.id === deviceId) ?? ALL_DEVICES[0],
    [deviceId]
  );

  const screenWidth = landscape ? device.height : device.width;
  const screenHeight = landscape ? device.width : device.height;
  const frameWidth = screenWidth + BEZEL_PADDING * 2;
  const frameHeight = screenHeight + BEZEL_PADDING * 2;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({ width: rect.width, height: rect.height });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scale = useMemo(() => {
    const availW = Math.max(160, stageSize.width - 28);
    const availH = Math.max(160, stageSize.height - 28);
    return Math.min(1, availW / frameWidth, availH / frameHeight);
  }, [stageSize, frameWidth, frameHeight]);

  const phones = useMemo(() => ALL_DEVICES.filter((d) => d.category === 'phone'), []);
  const tablets = useMemo(() => ALL_DEVICES.filter((d) => d.category === 'tablet'), []);
  const foldables = useMemo(() => ALL_DEVICES.filter((d) => d.category === 'foldable'), []);

  const handleFoldToggle = () => {
    if (device.foldToggleToId) {
      setDeviceId(device.foldToggleToId);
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

  const cameraClass =
    device.cameraStyle === 'pill'
      ? 'device-camera-cutout--pill'
      : device.cameraStyle === 'bezel-dot'
        ? 'device-camera-cutout--bezel-dot'
        : 'device-camera-cutout--punch-hole';

  return (
    <div className="emulator-page">
      {/* Emulator Controls Toolbar */}
      <header className="emulator-toolbar">
        <div className="emulator-brand">
          <img src="/assets/lola-mascot.png" alt="Lutong Pinoy" />
          <div>
            <h1 className="emulator-brand__title">Lutong Pinoy · Device Preview</h1>
            <p className="emulator-brand__sub">
              Interactive PWA Demo · Switch phones, tablets &amp; foldables
            </p>
          </div>
        </div>

        <div className="emulator-controls">
          <label htmlFor="device-preset-select" style={{ position: 'absolute', left: -9999 }}>
            Select device preset
          </label>
          <select
            id="device-preset-select"
            className="device-select"
            value={device.id}
            onChange={(e) => {
              setDeviceId(e.target.value);
              setLandscape(false);
            }}
          >
            <optgroup label="Phones">
              {phones.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.width}×{d.height})
                </option>
              ))}
            </optgroup>
            <optgroup label="Tablets">
              {tablets.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.width}×{d.height})
                </option>
              ))}
            </optgroup>
            <optgroup label="Foldables">
              {foldables.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.width}×{d.height})
                </option>
              ))}
            </optgroup>
          </select>

          <button
            type="button"
            className={`emu-btn ${landscape ? 'emu-btn--active' : ''}`}
            onClick={() => setLandscape((v) => !v)}
            title="Rotate Portrait / Landscape"
          >
            <RotateCw size={15} />
            {landscape ? 'Landscape' : 'Portrait'}
          </button>

          {device.category === 'foldable' && device.foldToggleToId && (
            <button
              type="button"
              className="emu-btn emu-btn--active"
              onClick={handleFoldToggle}
              title="Toggle Fold / Unfold"
            >
              <UnfoldHorizontal size={15} />
              {device.foldState === 'folded' ? 'Unfold' : 'Fold'}
            </button>
          )}

          <button
            type="button"
            className="emu-btn"
            onClick={handleResetDemo}
            title="Reset all demo data in localStorage"
          >
            <RotateCcw size={14} />
            Reset Demo
          </button>

          <a href="/app" className="emu-btn" onClick={openFullApp} title="Open app without device frame">
            <Maximize2 size={14} />
            App Only (/app)
          </a>
        </div>
      </header>

      {/* Scaled Realistic Device Frame Stage */}
      <div className="emulator-stage" ref={stageRef}>
        <div
          className="device-frame-scaler"
          style={{
            width: frameWidth,
            height: frameHeight,
            transform: `scale(${scale})`
          }}
        >
          <div
            className="device-bezel"
            style={{
              width: frameWidth,
              height: frameHeight,
              borderRadius: device.bezelRadius
            }}
          >
            {device.cameraStyle === 'bezel-dot' && (
              <div className="device-camera-cutout device-camera-cutout--bezel-dot" aria-hidden="true" />
            )}
            <div
              className="device-screen-wrap"
              style={{
                borderRadius: device.screenRadius
              }}
            >
              {device.cameraStyle !== 'bezel-dot' && (
                <div className="device-status-strip" aria-hidden="true">
                  <span className="device-status-strip__time">10:00</span>
                  <span className={`device-status-cutout ${cameraClass}`} />
                  <span className="device-status-strip__icons">5G · 100%</span>
                </div>
              )}
              <div className="device-iframe-host">
                {device.hasCenterCrease && !landscape && <div className="fold-crease-v" aria-hidden="true" />}
                {device.hasCenterCrease && landscape && <div className="fold-crease-h" aria-hidden="true" />}
                {device.hasHorizontalCrease && !landscape && <div className="fold-crease-h" aria-hidden="true" />}
                {device.hasHorizontalCrease && landscape && <div className="fold-crease-v" aria-hidden="true" />}

                <iframe
                  key={iframeKey}
                  src="/app"
                  title={`Lutong Pinoy Demo — ${device.name}`}
                  className="device-iframe"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Emulator Info Bar */}
      <footer className="emulator-status-bar">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Smartphone size={14} />
          <strong>{device.name}</strong>
        </span>
        <span>
          {screenWidth} × {screenHeight} px ({landscape ? 'Landscape' : 'Portrait'})
        </span>
        <span>Scale {Math.round(scale * 100)}%</span>
        <span>
          {screenWidth >= 640
            ? 'Adaptive: Two-Pane + Nav Rail'
            : screenWidth >= 600
              ? 'Adaptive: Nav Rail'
              : 'Adaptive: Compact Bottom Nav'}
        </span>
      </footer>
    </div>
  );
};
