import React, { useMemo, useState } from 'react';
import { Clock, Heart, Search, X } from 'lucide-react';
import { useDemoStore } from '../state/DemoStoreContext';
import { BUDGET_LABELS, COURSE_LABELS, Course } from '../types/models';
import { formatDurationMinutes } from '../utils/formatters';
import { RecipeImage } from '../components/RecipeImage';

interface DiscoverScreenProps {
  onOpenRecipe: (recipeId: string) => void;
}

const COURSES: Course[] = ['BREAKFAST', 'LUNCH_DINNER', 'MERIENDA', 'DESSERT'];

export const DiscoverScreen: React.FC<DiscoverScreenProps> = ({ onOpenRecipe }) => {
  const { recipes, state, toggleFavorite } = useDemoStore();
  const [query, setQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [tipidOnly, setTipidOnly] = useState(false);
  const [quickOnly, setQuickOnly] = useState(false);
  const [highProteinOnly, setHighProteinOnly] = useState(false);
  const [batchPrepOnly, setBatchPrepOnly] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const hasFilters =
    selectedCourse !== null ||
    tipidOnly ||
    quickOnly ||
    highProteinOnly ||
    batchPrepOnly ||
    favoritesOnly;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes.filter((r) => {
      if (selectedCourse && r.course !== selectedCourse) return false;
      if (tipidOnly && r.budgetTier !== 'TIPID') return false;
      if (quickOnly && r.prepMinutes + r.cookMinutes > 30) return false;
      if (highProteinOnly && r.nutrition.proteinGrams < 20) return false;
      if (batchPrepOnly && !r.isBatchPrepFriendly) return false;
      if (favoritesOnly && !state.favoriteIds.includes(r.id)) return false;

      if (q) {
        const hay = [
          r.title,
          r.subtitle,
          r.region,
          ...r.dietaryTags,
          ...r.ingredients.map((i) => i.name)
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    recipes,
    query,
    selectedCourse,
    tipidOnly,
    quickOnly,
    highProteinOnly,
    batchPrepOnly,
    favoritesOnly,
    state.favoriteIds
  ]);

  const clearFilters = () => {
    setSelectedCourse(null);
    setTipidOnly(false);
    setQuickOnly(false);
    setHighProteinOnly(false);
    setBatchPrepOnly(false);
    setFavoritesOnly(false);
  };

  return (
    <div className="screen-scroll">
      <div className="screen-inner">
        <h1 className="serif-title">Discover Filipino Dishes</h1>

        <div className="search-input-wrap">
          <Search size={18} className="search-input__left" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dish or ingredient..."
            className="search-input"
            aria-label="Search dish or ingredient"
          />
          {query && (
            <button
              type="button"
              className="search-input__clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Course Chips */}
        <div className="chip-row" style={{ marginBottom: 8 }}>
          {COURSES.map((course) => (
            <button
              key={course}
              type="button"
              className={`chip ${selectedCourse === course ? 'chip--selected' : ''}`}
              onClick={() => setSelectedCourse((prev) => (prev === course ? null : course))}
            >
              {COURSE_LABELS[course]}
            </button>
          ))}
        </div>

        {/* Dietary / Budget / Time Chips */}
        <div className="chip-row" style={{ marginBottom: 8 }}>
          <button
            type="button"
            className={`chip ${tipidOnly ? 'chip--selected' : ''}`}
            onClick={() => setTipidOnly((v) => !v)}
          >
            Tipid
          </button>
          <button
            type="button"
            className={`chip ${quickOnly ? 'chip--selected' : ''}`}
            onClick={() => setQuickOnly((v) => !v)}
          >
            Under 30m
          </button>
          <button
            type="button"
            className={`chip ${highProteinOnly ? 'chip--selected' : ''}`}
            onClick={() => setHighProteinOnly((v) => !v)}
          >
            High Protein
          </button>
          <button
            type="button"
            className={`chip ${batchPrepOnly ? 'chip--selected' : ''}`}
            onClick={() => setBatchPrepOnly((v) => !v)}
          >
            Batch Prep
          </button>
          <button
            type="button"
            className={`chip ${favoritesOnly ? 'chip--selected' : ''}`}
            onClick={() => setFavoritesOnly((v) => !v)}
          >
            Favorites
          </button>
        </div>

        {/* Count + Reset */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 30
          }}
        >
          <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--lp-on-surface-variant)' }}>
            {filtered.length} recipes
          </span>
          {hasFilters && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={clearFilters}>
              Reset filters
            </button>
          )}
        </div>

        {/* Adaptive Recipe Grid */}
        {filtered.length === 0 ? (
          <div className="lp-card" style={{ marginTop: 12, textAlign: 'center', padding: 28 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>No dishes match your filters</div>
            <p className="muted-text" style={{ marginBottom: 12 }}>
              Try clearing a filter or searching by an ingredient like garlic, pork, or gata.
            </p>
            <button
              type="button"
              className="btn btn--tonal"
              onClick={() => {
                setQuery('');
                clearFilters();
              }}
            >
              Show all {recipes.length} recipes
            </button>
          </div>
        ) : (
          <div className="discover-grid">
            {filtered.map((recipe) => {
              const isFav = state.favoriteIds.includes(recipe.id);
              return (
                <article
                  key={recipe.id}
                  className="discover-tile"
                  onClick={() => onOpenRecipe(recipe.id)}
                >
                  <div className="discover-tile__media">
                    <RecipeImage
                      imageAsset={recipe.imageAsset}
                      title={recipe.title}
                      course={recipe.course}
                    />
                  </div>
                  <div className="discover-tile__body">
                    <div className="discover-tile__top">
                      <h2 className="discover-tile__title">{recipe.title}</h2>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{
                          width: 30,
                          height: 30,
                          color: isFav ? 'var(--lp-primary)' : 'var(--lp-on-surface-variant)'
                        }}
                        aria-label={isFav ? 'Remove favorite' : 'Add favorite'}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(recipe.id);
                        }}
                      >
                        <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    <p className="discover-tile__macro">
                      {recipe.nutrition.caloriesKcal} kcal · {Math.round(recipe.nutrition.proteinGrams)}g protein
                    </p>
                    <div className="discover-tile__meta">
                      <Clock size={12} />
                      <span>
                        {formatDurationMinutes(recipe.prepMinutes + recipe.cookMinutes)} ·{' '}
                        {BUDGET_LABELS[recipe.budgetTier]}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
