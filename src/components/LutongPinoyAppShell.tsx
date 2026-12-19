import React, { useState } from 'react';
import {
  BellOff,
  BellRing,
  Calendar,
  FileEdit,
  Home,
  Search,
  ShoppingBasket
} from 'lucide-react';
import { useDemoStore } from '../state/DemoStoreContext';
import { AppScreen } from '../types/models';
import { GooglePlayBanner } from './GooglePlayBanner';
import { HomeScreen } from '../screens/HomeScreen';
import { DiscoverScreen } from '../screens/DiscoverScreen';
import { PlannerScreen } from '../screens/PlannerScreen';
import { PalengkeScreen } from '../screens/PalengkeScreen';
import { NotesScreen } from '../screens/NotesScreen';
import { RecipeDetailScreen } from '../screens/RecipeDetailScreen';
import { CookingModeScreen } from '../screens/CookingModeScreen';
import { TimersScreen } from '../screens/TimersScreen';

type TabName = 'home' | 'discover' | 'planner' | 'palengke' | 'notes';

const TABS: Array<{ id: TabName; label: string; Icon: React.ComponentType<{ size?: number }> }> = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'discover', label: 'Discover', Icon: Search },
  { id: 'planner', label: 'Plan', Icon: Calendar },
  { id: 'palengke', label: 'Palengke', Icon: ShoppingBasket },
  { id: 'notes', label: 'Notes', Icon: FileEdit }
];

export const LutongPinoyAppShell: React.FC = () => {
  const { loading, error, ringingTimerLabels, stopTimerChime, toastMessage } = useDemoStore();
  const [stack, setStack] = useState<AppScreen[]>([{ name: 'home' }]);

  // When embedded inside the "/" showcase iframe (?embedded=1), the single Google Play
  // badge is rendered in the left showcase column so it never duplicates inside the bezel.
  const isEmbeddedShowcase =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('embedded') === '1';

  const current = stack[stack.length - 1];
  const isTopLevel =
    current.name === 'home' ||
    current.name === 'discover' ||
    current.name === 'planner' ||
    current.name === 'palengke' ||
    current.name === 'notes';

  const switchTab = (tab: TabName) => {
    setStack([{ name: tab }]);
  };

  const pushScreen = (screen: AppScreen) => {
    setStack((prev) => [...prev, screen]);
  };

  const popScreen = () => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : [{ name: 'home' }]));
  };

  const openRecipe = (recipeId: string) => pushScreen({ name: 'recipeDetail', recipeId });
  const openTimers = () => pushScreen({ name: 'timers' });
  const startCookingMode = (recipeId: string, servings: number) =>
    pushScreen({ name: 'cookingMode', recipeId, servings });

  return (
    <div className="app-viewport">
      {/* Persistent Top Google Play Banner on standalone /app route */}
      {!isEmbeddedShowcase && <GooglePlayBanner compact />}

      {/* Global Floating Stop Chime Banner when any timer finishes */}
      {ringingTimerLabels.length > 0 && (
        <div
          className="ringing-banner"
          role="alert"
          onClick={() => pushScreen({ name: 'timers' })}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <BellRing size={20} style={{ flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                {ringingTimerLabels.length > 1
                  ? `${ringingTimerLabels.length} Timers Finished!`
                  : 'Timer Done!'}
              </div>
              <div
                style={{
                  fontSize: 12,
                  opacity: 0.9,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}
              >
                {ringingTimerLabels.join(' · ')}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn--sm"
            style={{ background: 'var(--lp-on-primary)', color: 'var(--lp-primary)', flexShrink: 0 }}
            onClick={(e) => {
              e.stopPropagation();
              stopTimerChime();
            }}
          >
            <BellOff size={14} /> Stop Chime
          </button>
        </div>
      )}

      {loading ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            padding: 24
          }}
        >
          <img
            src="/assets/icon-512.png"
            alt="Lutong Pinoy"
            style={{ width: 68, height: 68, borderRadius: '50%', background: '#FFFFFF', objectFit: 'contain' }}
          />
          <div className="serif-title" style={{ color: 'var(--lp-primary)' }}>
            Lutong Pinoy
          </div>
          <p className="muted-text">Preparing 110 Filipino recipes...</p>
        </div>
      ) : error ? (
        <div style={{ flex: 1, padding: 24, textAlign: 'center' }}>
          <h2 className="serif-title">Could not load recipes</h2>
          <p className="muted-text" style={{ marginTop: 8 }}>
            {error}
          </p>
        </div>
      ) : (
        <div className={`app-body ${isTopLevel ? 'app-body--with-rail' : ''}`}>
          {/* Adaptive Navigation Rail (>= 600px) */}
          {isTopLevel && (
            <nav className="nav-rail" aria-label="Main navigation">
              {TABS.map(({ id, label, Icon }) => {
                const active = current.name === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`nav-rail__btn ${active ? 'nav-rail__btn--active' : ''}`}
                    onClick={() => switchTab(id)}
                    aria-current={active ? 'page' : undefined}
                  >
                    <span className="nav-rail__pill">
                      <Icon size={20} />
                    </span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          {/* Active Screen */}
          <main style={{ flex: 1, minHeight: 0, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
            {current.name === 'home' && (
              <HomeScreen
                onOpenRecipe={openRecipe}
                onOpenDiscover={() => switchTab('discover')}
                onOpenPlanner={() => switchTab('planner')}
                onOpenPalengke={() => switchTab('palengke')}
                onOpenTimers={openTimers}
              />
            )}
            {current.name === 'discover' && <DiscoverScreen onOpenRecipe={openRecipe} />}
            {current.name === 'planner' && (
              <PlannerScreen
                onOpenRecipe={openRecipe}
                onOpenPalengke={() => switchTab('palengke')}
              />
            )}
            {current.name === 'palengke' && <PalengkeScreen />}
            {current.name === 'notes' && <NotesScreen onOpenRecipe={openRecipe} />}
            {current.name === 'timers' && (
              <TimersScreen onBack={popScreen} onOpenRecipe={openRecipe} />
            )}
            {current.name === 'recipeDetail' && (
              <RecipeDetailScreen
                recipeId={current.recipeId}
                onBack={popScreen}
                onStartCookingMode={startCookingMode}
              />
            )}
            {current.name === 'cookingMode' && (
              <CookingModeScreen
                recipeId={current.recipeId}
                servings={current.servings}
                onClose={popScreen}
              />
            )}
          </main>

          {/* Compact Bottom Navigation Bar (< 600px) */}
          {isTopLevel && (
            <nav className="bottom-nav" aria-label="Main navigation">
              {TABS.map(({ id, label, Icon }) => {
                const active = current.name === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`bottom-nav__btn ${active ? 'bottom-nav__btn--active' : ''}`}
                    onClick={() => switchTab(id)}
                    aria-current={active ? 'page' : undefined}
                  >
                    <span className="bottom-nav__pill">
                      <Icon size={19} />
                    </span>
                    <span className="bottom-nav__label">{label}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      )}

      {toastMessage && (
        <div className="toast-pill" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  );
};
