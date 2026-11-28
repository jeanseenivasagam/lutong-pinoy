import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  ExternalLink,
  Heart,
  Info,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Timer
} from 'lucide-react';
import siteConfig from '../../site.config.json';
import { useDemoStore } from '../state/DemoStoreContext';
import { BUDGET_LABELS, Recipe } from '../types/models';
import { formatDurationMinutes, mondayOfWeek, toIsoDate } from '../utils/formatters';
import { RecipeImage } from '../components/RecipeImage';

interface HomeScreenProps {
  onOpenRecipe: (recipeId: string) => void;
  onOpenDiscover: () => void;
  onOpenPlanner: () => void;
  onOpenPalengke: () => void;
  onOpenTimers: () => void;
}

const FEATURED_SLUGS = [
  'chicken_adobo',
  'pork_sinigang',
  'arroz_caldo',
  'tapsilog',
  'oxtail_kare_kare',
  'sizzling_sisig',
  'beef_bulalo'
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onOpenRecipe,
  onOpenDiscover,
  onOpenPlanner,
  onOpenPalengke,
  onOpenTimers
}) => {
  const { recipes, state, toggleFavorite, resetDemoData } = useDemoStore();
  const [showAbout, setShowAbout] = useState(false);

  const currentWeekIso = useMemo(() => toIsoDate(mondayOfWeek()), []);

  const weekPlan = useMemo(
    () => state.mealPlanItems.filter((m) => m.weekStartIso === currentWeekIso),
    [state.mealPlanItems, currentWeekIso]
  );

  const cookedThisWeek = useMemo(
    () => weekPlan.filter((m) => m.status === 'COOKED').length,
    [weekPlan]
  );

  const flexiblePoolCount = useMemo(
    () => weekPlan.filter((m) => m.plannedDateIso === null).length,
    [weekPlan]
  );

  const runningTimers = useMemo(
    () => state.timers.filter((t) => t.state === 'RUNNING'),
    [state.timers]
  );

  const featuredDishes = useMemo(() => {
    const bySlug = new Map(recipes.map((r) => [r.slug, r]));
    const picked = FEATURED_SLUGS.map((s) => bySlug.get(s)).filter(Boolean) as Recipe[];
    return picked.length > 0 ? picked : recipes.slice(0, 6);
  }, [recipes]);

  const batchPrepPicks = useMemo(
    () => recipes.filter((r) => r.isBatchPrepFriendly && r.course === 'LUNCH_DINNER').slice(0, 8),
    [recipes]
  );

  const tipidPicks = useMemo(
    () => recipes.filter((r) => r.budgetTier === 'TIPID').slice(0, 8),
    [recipes]
  );

  const meriendaPicks = useMemo(
    () => recipes.filter((r) => r.course === 'MERIENDA' || r.course === 'DESSERT').slice(0, 8),
    [recipes]
  );

  const progressPct = Math.min(100, Math.round((cookedThisWeek / Math.max(1, state.weeklyCookGoal)) * 100));

  return (
    <div className="screen-scroll">
      <div className="screen-inner">
        {/* Brand Header */}
        <header className="brand-header">
          <div className="brand-header__left">
            <img
              src="/assets/lola-mascot.png"
              alt="Lutong Pinoy Lola mascot"
              className="brand-mascot"
            />
            <div style={{ minWidth: 0 }}>
              <h1 className="brand-name">Lutong Pinoy</h1>
              <p className="brand-sub">{recipes.length} home-cooked Filipino recipes</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setShowAbout(true)}
              aria-label="About & Privacy Policy"
              title="About & Reset Demo Data"
            >
              <Info size={21} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={onOpenTimers}
              aria-label="Cooking Timers"
              title="Smart Prep & Cooking Timers"
              style={{ color: runningTimers.length > 0 ? 'var(--lp-primary)' : undefined }}
            >
              <Timer size={21} />
              {runningTimers.length > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: 7,
                    right: 7,
                    width: 9,
                    height: 9,
                    borderRadius: '50%',
                    background: 'var(--lp-primary)'
                  }}
                />
              )}
            </button>
          </div>
        </header>

        {/* Responsive Hero Dashboard (1 col on phone, 2 cols on expanded tablet/desktop) */}
        <div className="home-hero-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button type="button" className="quick-search-pill" onClick={onOpenDiscover}>
              <Search size={18} />
              <span>Search dish or ingredient (e.g., adobo, kangkong, saba)...</span>
            </button>

            {runningTimers.length > 0 && (
              <button type="button" className="active-timer-banner" onClick={onOpenTimers}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Timer size={20} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                      {runningTimers.length} active kitchen {runningTimers.length === 1 ? 'timer' : 'timers'}
                    </div>
                    <div style={{ fontSize: 12, opacity: 0.88 }}>{runningTimers[0].label}</div>
                  </div>
                </div>
                <span style={{ fontSize: 12.5, fontWeight: 700 }}>Open</span>
              </button>
            )}
          </div>

          <section className="lp-card" aria-label="This Week's Kusina Goal">
            <div style={{ fontWeight: 700, fontSize: 16 }}>This Week&apos;s Kusina Goal</div>
            <p className="muted-text" style={{ marginTop: 3, marginBottom: 10 }}>
              {cookedThisWeek} of {state.weeklyCookGoal} meals cooked · {flexiblePoolCount} in flexible pool
            </p>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="goal-card__actions">
              <button type="button" className="btn btn--tonal" onClick={onOpenPlanner}>
                <Calendar size={16} />
                Meal Plan
              </button>
              <button type="button" className="btn btn--tonal" onClick={onOpenPalengke}>
                <ShoppingBasket size={16} />
                Palengke
              </button>
            </div>
          </section>
        </div>

        {/* Featured Filipino Classics */}
        <section className="carousel-section">
          <div className="carousel-header">
            <h2 className="section-heading">Lola&apos;s Kitchen Favorites</h2>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onOpenDiscover}>
              See all
            </button>
          </div>
          <div className="carousel-track">
            {featuredDishes.map((recipe) => {
              const isFav = state.favoriteIds.includes(recipe.id);
              return (
                <div
                  key={recipe.id}
                  className="featured-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => onOpenRecipe(recipe.id)}
                  onKeyDown={(e) => e.key === 'Enter' && onOpenRecipe(recipe.id)}
                >
                  <div className="featured-card__media">
                    <RecipeImage
                      imageAsset={recipe.imageAsset}
                      title={recipe.title}
                      course={recipe.course}
                    />
                    <span className="kcal-badge">{recipe.nutrition.caloriesKcal} kcal</span>
                    <button
                      type="button"
                      className={`fav-fab ${isFav ? 'fav-fab--active' : ''}`}
                      aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(recipe.id);
                      }}
                    >
                      <Heart size={17} fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="featured-card__body">
                    <h3 className="featured-card__title">{recipe.title}</h3>
                    <p className="featured-card__sub">{recipe.subtitle}</p>
                    <div className="featured-card__meta">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={13} color="var(--lp-primary)" />
                        {formatDurationMinutes(recipe.prepMinutes + recipe.cookMinutes)}
                      </span>
                      <span style={{ color: 'var(--lp-secondary)' }}>
                        • {BUDGET_LABELS[recipe.budgetTier]}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Compact Carousels */}
        <CompactCarousel
          title="Batch-Prep & Baon Ready"
          recipes={batchPrepPicks}
          onSeeAll={onOpenDiscover}
          onOpenRecipe={onOpenRecipe}
        />
        <CompactCarousel
          title="Tipid Everyday Ulam"
          recipes={tipidPicks}
          onSeeAll={onOpenDiscover}
          onOpenRecipe={onOpenRecipe}
        />
        <CompactCarousel
          title="Merienda & Panghimagas"
          recipes={meriendaPicks}
          onSeeAll={onOpenDiscover}
          onOpenRecipe={onOpenRecipe}
        />

        {/* About & Demo Footer Card */}
        <section className="lp-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <ShieldCheck size={22} color="var(--lp-secondary)" style={{ flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>About, Demo Controls &amp; Privacy</div>
            <p className="muted-text" style={{ fontSize: 12 }}>
              100% offline local storage · No accounts, trackers, or ads
            </p>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShowAbout(true)}>
            Open
          </button>
        </section>
      </div>

      {showAbout && (
        <div className="modal-backdrop" onClick={() => setShowAbout(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <h2 className="serif-title" style={{ marginBottom: 6 }}>
              About Lutong Pinoy (Web Demo)
            </h2>
            <p className="muted-text" style={{ marginBottom: 14 }}>
              Interactive PWA recreation of the native Android app ({recipes.length} Filipino
              recipes, flexible weekly meal planner, Palengke grocery consolidation, Kusina notes,
              and hands-free Cooking Mode).
            </p>
            <div className="lp-card" style={{ marginBottom: 14, fontSize: 13 }}>
              <strong>Demo scope note:</strong> All meal plans, favorites, lists, and notes are
              saved locally in your browser&apos;s <code>localStorage</code>. Background Android
              timer alarms, exact-alarm notifications, and native share cards require the Google
              Play Android app.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {siteConfig.showPlayBadge && (
                <a
                  href={siteConfig.playStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--primary"
                  style={{ textDecoration: 'none' }}
                >
                  Get the Real Android App on Google Play
                  <ExternalLink size={15} />
                </a>
              )}
              <button
                type="button"
                className="btn btn--outlined"
                onClick={() => {
                  resetDemoData();
                  setShowAbout(false);
                }}
              >
                <RotateCcw size={15} />
                Reset Demo Data
              </button>
              <a
                href={siteConfig.privacyPolicyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--ghost"
                style={{ textDecoration: 'none' }}
              >
                Privacy Policy <ExternalLink size={14} />
              </a>
              <button type="button" className="btn btn--ghost" onClick={() => setShowAbout(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface CompactCarouselProps {
  title: string;
  recipes: Recipe[];
  onSeeAll: () => void;
  onOpenRecipe: (id: string) => void;
}

const CompactCarousel: React.FC<CompactCarouselProps> = ({
  title,
  recipes,
  onSeeAll,
  onOpenRecipe
}) => {
  if (recipes.length === 0) return null;
  return (
    <section className="carousel-section">
      <div className="carousel-header">
        <h2 className="section-heading">{title}</h2>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onSeeAll}>
          See all
        </button>
      </div>
      <div className="carousel-track">
        {recipes.map((recipe) => (
          <button
            key={recipe.id}
            type="button"
            className="compact-card"
            onClick={() => onOpenRecipe(recipe.id)}
          >
            <div className="compact-card__media">
              <RecipeImage
                imageAsset={recipe.imageAsset}
                title={recipe.title}
                course={recipe.course}
              />
            </div>
            <div className="compact-card__body">
              <div className="compact-card__title">{recipe.title}</div>
              <div className="compact-card__meta">
                {formatDurationMinutes(recipe.prepMinutes + recipe.cookMinutes)} ·{' '}
                {recipe.nutrition.caloriesKcal} kcal
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
