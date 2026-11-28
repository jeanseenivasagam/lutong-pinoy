import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Pause,
  Play,
  Plus,
  Timer,
  Trash2
} from 'lucide-react';
import { useDemoStore } from '../state/DemoStoreContext';
import { TIMER_KIND_LABELS, TimerKind } from '../types/models';
import { formatTimerMillis } from '../utils/formatters';

interface TimersScreenProps {
  onBack: () => void;
  onOpenRecipe: (recipeId: string) => void;
}

const PRESETS: Array<{ label: string; short: string; kind: TimerKind; minutes: number }> = [
  { label: 'Malasadong Itlog', short: '3m', kind: 'COOK', minutes: 3 },
  { label: 'Pakulo', short: '10m', kind: 'SIMMER', minutes: 10 },
  { label: 'Sinaing', short: '20m', kind: 'SIMMER', minutes: 20 },
  { label: 'Adobo Simmer', short: '45m', kind: 'SIMMER', minutes: 45 },
  { label: 'Nilaga', short: '1h', kind: 'SIMMER', minutes: 60 }
];

export const TimersScreen: React.FC<TimersScreenProps> = ({ onBack, onOpenRecipe }) => {
  const {
    state,
    recipesById,
    startTimer,
    pauseTimer,
    resumeTimer,
    boostTimerFiveMinutes,
    deleteTimer,
    clearCompletedTimers
  } = useDemoStore();

  const [nowMs, setNowMs] = useState(Date.now());
  const [showCreate, setShowCreate] = useState(false);
  const [customLabel, setCustomLabel] = useState('');
  const [customKind, setCustomKind] = useState<TimerKind>('SIMMER');
  const [customMinutes, setCustomMinutes] = useState('15');
  const [customSeconds, setCustomSeconds] = useState('0');

  const hasRunning = state.timers.some((t) => t.state === 'RUNNING');
  const hasCompleted = state.timers.some((t) => t.state === 'COMPLETED');

  useEffect(() => {
    setNowMs(Date.now());
    if (!hasRunning) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasRunning]);

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(0, Number.parseInt(customMinutes || '0', 10) || 0);
    const secs = Math.max(0, Number.parseInt(customSeconds || '0', 10) || 0);
    const total = mins * 60 + secs;
    if (total <= 0) return;
    startTimer({
      label: customLabel.trim() || `${TIMER_KIND_LABELS[customKind]} Timer`,
      timerKind: customKind,
      durationSeconds: total
    });
    setCustomLabel('');
    setCustomMinutes('15');
    setCustomSeconds('0');
    setShowCreate(false);
  };

  return (
    <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <header className="top-bar">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <div className="top-bar__title-wrap">
          <h1 className="top-bar__title">Smart Prep &amp; Cooking Timers</h1>
        </div>
        {hasCompleted && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={clearCompletedTimers}>
            Clear Done
          </button>
        )}
      </header>

      <div className="screen-scroll">
        <div className="screen-inner" style={{ paddingBottom: 88 }}>
          <h2 className="section-heading" style={{ fontSize: 16, marginBottom: 10 }}>
            Quick Kusina Presets
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className="chip"
                onClick={() =>
                  startTimer({
                    label: p.label,
                    timerKind: p.kind,
                    durationSeconds: p.minutes * 60
                  })
                }
              >
                <Timer size={15} color="var(--lp-primary)" />
                <span>
                  {p.short} {p.label}
                </span>
              </button>
            ))}
          </div>

          <div
            className="lp-card"
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              marginBottom: 16,
              fontSize: 13,
              color: 'var(--lp-on-surface-variant)'
            }}
          >
            <Bell size={18} color="var(--lp-primary)" style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              In-tab web timers count down live and chime while this tab stays open. Background
              lock-screen alarms &amp; exact notifications are available in the Android app.
            </span>
          </div>

          {state.timers.length === 0 ? (
            <div className="lp-card" style={{ textAlign: 'center', padding: 24 }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>No active timers</div>
              <p className="muted-text">
                Tap a Quick Kusina Preset above, start a step timer inside any recipe, or press +
                for a custom timer.
              </p>
            </div>
          ) : (
            <div className="stagger-grid">
              {state.timers.map((timer) => {
                const remaining =
                  timer.state === 'RUNNING'
                    ? Math.max(0, timer.triggerAtEpochMs - nowMs)
                    : timer.state === 'PAUSED'
                      ? timer.remainingMillis
                      : 0;
                const linkedRecipe = timer.recipeId ? recipesById.get(timer.recipeId) : null;
                return (
                  <article key={timer.id} className="lp-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div>
                        <div
                          style={{
                            fontSize: 11.5,
                            fontWeight: 700,
                            letterSpacing: '0.04em',
                            color: 'var(--lp-primary)',
                            textTransform: 'uppercase'
                          }}
                        >
                          {TIMER_KIND_LABELS[timer.timerKind]}
                          {timer.state === 'COMPLETED' ? ' · DONE' : ''}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 16, marginTop: 2 }}>{timer.label}</div>
                      </div>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Delete timer"
                        onClick={() => deleteTimer(timer.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <div className="timer-digits">{formatTimerMillis(remaining)}</div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {timer.state === 'RUNNING' && (
                        <button
                          type="button"
                          className="btn btn--tonal btn--sm"
                          onClick={() => pauseTimer(timer.id)}
                        >
                          <Pause size={14} /> Pause
                        </button>
                      )}
                      {timer.state === 'PAUSED' && (
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => resumeTimer(timer.id)}
                        >
                          <Play size={14} fill="currentColor" /> Resume
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn--outlined btn--sm"
                        onClick={() => boostTimerFiveMinutes(timer.id)}
                      >
                        +5 min
                      </button>
                      {linkedRecipe && (
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => onOpenRecipe(linkedRecipe.id)}
                        >
                          Open Recipe
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        className="fab fab--no-bottom-nav"
        aria-label="New Custom Timer"
        onClick={() => setShowCreate(true)}
      >
        <Plus size={24} />
      </button>

      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <form className="modal-sheet" onClick={(e) => e.stopPropagation()} onSubmit={handleCreateCustom}>
            <h3 className="serif-title" style={{ fontSize: 20, marginBottom: 12 }}>
              New Kitchen Timer
            </h3>
            <div className="chip-row" style={{ marginBottom: 12 }}>
              {(['MARINATE', 'PREP', 'SIMMER', 'COOK'] as TimerKind[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`chip ${customKind === k ? 'chip--selected' : ''}`}
                  onClick={() => setCustomKind(k)}
                >
                  {TIMER_KIND_LABELS[k]}
                </button>
              ))}
            </div>
            <div className="form-field">
              <label htmlFor="tmr-label">Label</label>
              <input
                id="tmr-label"
                className="form-input"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                placeholder="e.g., Pork Adobo Simmer"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-field">
                <label htmlFor="tmr-min">Minutes</label>
                <input
                  id="tmr-min"
                  type="number"
                  min="0"
                  max="720"
                  className="form-input"
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="tmr-sec">Seconds</label>
                <input
                  id="tmr-sec"
                  type="number"
                  min="0"
                  max="59"
                  className="form-input"
                  value={customSeconds}
                  onChange={(e) => setCustomSeconds(e.target.value)}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn btn--ghost" onClick={() => setShowCreate(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                Start Timer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
