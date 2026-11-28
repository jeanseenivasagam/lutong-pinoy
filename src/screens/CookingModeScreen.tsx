import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Droplets,
  Eye,
  Flame,
  Lightbulb,
  List,
  Soup,
  Timer,
  Utensils,
  X
} from 'lucide-react';
import { useDemoStore } from '../state/DemoStoreContext';
import { analyzeCookingStep, TECHNIQUE_META } from '../utils/cookingStepGuide';
import { formatStepTimer, formatTimerMillis } from '../utils/formatters';
import { formatIngredientLine, scaleIngredients } from '../utils/kitchenUseCases';
import { RecipeImage } from '../components/RecipeImage';

interface CookingModeScreenProps {
  recipeId: string;
  servings: number;
  onClose: () => void;
}

export const CookingModeScreen: React.FC<CookingModeScreenProps> = ({
  recipeId,
  servings,
  onClose
}) => {
  const { recipesById, state, startTimer } = useDemoStore();
  const recipe = recipesById.get(recipeId);
  const [stepIndex, setStepIndex] = useState(0);
  const [checkedIngs, setCheckedIngs] = useState<Set<string>>(() => new Set());
  const [showAllIngredients, setShowAllIngredients] = useState(false);
  const [nowMs, setNowMs] = useState(Date.now());

  const scaledIngredients = useMemo(() => {
    if (!recipe) return [];
    return scaleIngredients(recipe.ingredients, recipe.defaultServings, servings);
  }, [recipe, servings]);

  const activeRecipeTimers = useMemo(
    () => state.timers.filter((t) => t.recipeId === recipeId && t.state === 'RUNNING'),
    [state.timers, recipeId]
  );

  useEffect(() => {
    if (activeRecipeTimers.length === 0) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeRecipeTimers.length]);

  const steps = recipe?.steps ?? [];
  const safeIdx = Math.max(0, Math.min(stepIndex, Math.max(0, steps.length - 1)));
  const currentStep = steps[safeIdx];

  const visualGuide = useMemo(() => {
    if (!currentStep || !recipe) return null;
    return analyzeCookingStep(currentStep, scaledIngredients, recipe.utensils);
  }, [currentStep, scaledIngredients, recipe]);

  if (!recipe || !currentStep || !visualGuide) {
    return (
      <div className="screen-scroll">
        <div className="screen-inner">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            <X size={16} /> Close
          </button>
          <p>Cooking steps unavailable.</p>
        </div>
      </div>
    );
  }

  const pct = Math.round(((safeIdx + 1) / steps.length) * 100);
  const techMeta = TECHNIQUE_META[visualGuide.technique];
  const stepIngredients =
    visualGuide.keyIngredients.length > 0 ? visualGuide.keyIngredients : scaledIngredients;

  const toggleIng = (id: string) => {
    setCheckedIngs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <>
      <header className="top-bar">
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Exit Cooking Mode">
          <X size={21} />
        </button>
        <div className="top-bar__title-wrap">
          <h1 className="top-bar__title">{recipe.title}</h1>
          <p className="top-bar__subtitle">Hands-free guide · Serves {servings}</p>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => setShowAllIngredients(true)}
          aria-label="All Ingredients"
          title="All Ingredients"
        >
          <List size={21} />
        </button>
      </header>

      <div className="screen-scroll">
        <div className="screen-inner">
          {/* Responsive Two-Pane on unfolded foldables & tablets (matches 04_unfolded_4x3_cooking_mode.png) */}
          <div className="two-pane">
            {/* LEFT PANE: Step progress, visual guide, step text, cues, timer */}
            <div>
              <div className="cook-progress-row">
                <div className="cook-thumb">
                  <RecipeImage
                    imageAsset={recipe.imageAsset}
                    title={recipe.title}
                    course={recipe.course}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 8
                    }}
                  >
                    <span className="step-pill">
                      STEP {safeIdx + 1} OF {steps.length}
                    </span>
                    <span style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--lp-primary)' }}>
                      {pct}%
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>

              {/* Beginner Visual Technique & Heat Card */}
              <div className="visual-guide-card">
                <div className="visual-guide-top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="technique-badge">
                      {visualGuide.technique === 'MARINATE' ? (
                        <Droplets size={20} />
                      ) : visualGuide.heatLevel.flames > 0 ? (
                        <Flame size={20} />
                      ) : (
                        <Soup size={20} />
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--lp-primary)' }}>
                        {techMeta.tagalogLabel}
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--lp-on-surface-variant)' }}>
                        {techMeta.englishLabel}
                      </div>
                    </div>
                  </div>

                  <div className="heat-pill">
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 2, marginBottom: 2 }}>
                      {[1, 2, 3].map((idx) => (
                        <Flame
                          key={idx}
                          size={13}
                          color={
                            idx <= visualGuide.heatLevel.flames
                              ? 'var(--lp-primary)'
                              : 'var(--lp-outline-variant)'
                          }
                          fill={
                            idx <= visualGuide.heatLevel.flames ? 'var(--lp-primary)' : 'none'
                          }
                        />
                      ))}
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--lp-on-surface-variant)' }}>
                      {visualGuide.heatLevel.label}
                    </div>
                  </div>
                </div>

                {visualGuide.stepUtensils.length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 6,
                      marginTop: 12,
                      paddingTop: 10,
                      borderTop: '1px solid var(--lp-outline-variant)'
                    }}
                  >
                    {visualGuide.stepUtensils.map((u) => (
                      <span
                        key={u}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          fontSize: 12,
                          fontWeight: 600,
                          padding: '4px 10px',
                          borderRadius: 999,
                          background: 'var(--lp-surface-high)',
                          color: 'var(--lp-on-surface)'
                        }}
                      >
                        <Utensils size={12} /> {u}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Main Step Title & Instruction */}
              <h2 className="serif-headline" style={{ fontSize: 27 }}>
                {currentStep.title}
              </h2>
              <p className="cook-step-instruction">{currentStep.instruction}</p>

              {/* Inline Step Timer Button & Active Recipe Timers */}
              {currentStep.suggestedTimerSeconds && currentStep.suggestedTimerSeconds > 0 && (
                <div style={{ marginTop: 16 }}>
                  <button
                    type="button"
                    className="btn btn--tonal"
                    onClick={() =>
                      startTimer({
                        label: `${recipe.title}: ${currentStep.timerLabel || currentStep.title}`,
                        timerKind: 'COOK',
                        durationSeconds: currentStep.suggestedTimerSeconds!,
                        recipeId: recipe.id,
                        stepNumber: currentStep.stepNumber
                      })
                    }
                  >
                    <Timer size={16} />
                    Start Step Timer ({formatStepTimer(currentStep.suggestedTimerSeconds)})
                  </button>
                </div>
              )}

              {activeRecipeTimers.length > 0 && (
                <div
                  className="lp-card"
                  style={{
                    marginTop: 12,
                    background: 'var(--lp-primary-container)',
                    color: 'var(--lp-on-primary-container)'
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>
                    Running Recipe Timers
                  </div>
                  {activeRecipeTimers.map((t) => (
                    <div
                      key={t.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 13.5,
                        fontWeight: 600
                      }}
                    >
                      <span>{t.label}</span>
                      <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                        {formatTimerMillis(t.triggerAtEpochMs - nowMs)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Sensory "What to look for" Cue */}
              <div className="visual-cue-box">
                <Eye size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 700, marginBottom: 2 }}>What to look for</div>
                  <div>{visualGuide.visualCue}</div>
                </div>
              </div>

              {/* Kusina Tip */}
              {currentStep.tipNote && (
                <div className="kusina-tip-box">
                  <Lightbulb size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: 2 }}>Kusina Tip</div>
                    <div>{currentStep.tipNote}</div>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT PANE: Step Ingredients Checklist */}
            <div className="lp-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 8
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--lp-primary)' }}>
                  Needed for This Step
                </div>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setShowAllIngredients(true)}
                >
                  All ({scaledIngredients.length})
                </button>
              </div>
              {stepIngredients.map((ing) => {
                const checked = checkedIngs.has(ing.id);
                return (
                  <button
                    key={ing.id}
                    type="button"
                    className={`ingredient-row ${checked ? 'ingredient-row--checked' : ''}`}
                    onClick={() => toggleIng(ing.id)}
                  >
                    {checked ? (
                      <CheckCircle2 size={18} color="var(--lp-secondary)" style={{ flexShrink: 0, marginTop: 1 }} />
                    ) : (
                      <Circle size={18} color="var(--lp-outline)" style={{ flexShrink: 0, marginTop: 1 }} />
                    )}
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: 600, fontSize: 14.5 }}>
                        {formatIngredientLine({ ...ing, prepNote: '' })}
                      </div>
                      {ing.prepNote && (
                        <div className="muted-text" style={{ fontSize: 12 }}>
                          {ing.prepNote}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Step Controls */}
      <div className="sticky-action-bar">
        <div className="sticky-action-bar__inner">
          <button
            type="button"
            className="btn btn--outlined btn--lg"
            disabled={safeIdx === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft size={17} />
            Previous
          </button>
          {safeIdx < steps.length - 1 ? (
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
            >
              Next Step
              <ArrowRight size={17} />
            </button>
          ) : (
            <button type="button" className="btn btn--primary btn--lg" onClick={onClose}>
              <CheckCircle2 size={17} />
              Done Cooking
            </button>
          )}
        </div>
      </div>

      {/* All Ingredients Sheet */}
      {showAllIngredients && (
        <div className="modal-backdrop" onClick={() => setShowAllIngredients(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10
              }}
            >
              <h3 className="serif-title" style={{ fontSize: 20 }}>
                All Ingredients (Serves {servings})
              </h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowAllIngredients(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            {scaledIngredients.map((ing) => {
              const checked = checkedIngs.has(ing.id);
              return (
                <button
                  key={ing.id}
                  type="button"
                  className={`ingredient-row ${checked ? 'ingredient-row--checked' : ''}`}
                  onClick={() => toggleIng(ing.id)}
                >
                  {checked ? (
                    <CheckCircle2 size={18} color="var(--lp-secondary)" style={{ flexShrink: 0 }} />
                  ) : (
                    <Circle size={18} color="var(--lp-outline)" style={{ flexShrink: 0 }} />
                  )}
                  <span style={{ fontSize: 14.5 }}>{formatIngredientLine(ing)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};
