import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Circle,
  Copy,
  Edit3,
  Heart,
  Lightbulb,
  Minus,
  Play,
  Plus,
  Share2,
  Timer
} from 'lucide-react';
import { useDemoStore } from '../state/DemoStoreContext';
import {
  BUDGET_LABELS,
  COURSE_LABELS,
  DIFFICULTY_LABELS,
  NOTE_TYPE_LABELS,
  NoteType,
  REGION_LABELS
} from '../types/models';
import {
  formatDurationMinutes,
  formatStepTimer,
  mondayOfWeek,
  toIsoDate
} from '../utils/formatters';
import {
  buildRecipeShareText,
  formatIngredientLine,
  scaleIngredients
} from '../utils/kitchenUseCases';
import { RecipeImage } from '../components/RecipeImage';

interface RecipeDetailScreenProps {
  recipeId: string;
  onBack: () => void;
  onStartCookingMode: (recipeId: string, servings: number) => void;
}

export const RecipeDetailScreen: React.FC<RecipeDetailScreenProps> = ({
  recipeId,
  onBack,
  onStartCookingMode
}) => {
  const {
    recipesById,
    state,
    toggleFavorite,
    addRecipeToPlan,
    startTimer,
    saveNote,
    showToast
  } = useDemoStore();

  const recipe = recipesById.get(recipeId);
  const [servings, setServings] = useState<number>(recipe?.defaultServings ?? 4);
  const [checkedIngs, setCheckedIngs] = useState<Set<string>>(() => new Set());
  const [showShareSheet, setShowShareSheet] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteType, setNoteType] = useState<NoteType>('TWEAK');

  const scaledIngredients = useMemo(() => {
    if (!recipe) return [];
    return scaleIngredients(recipe.ingredients, recipe.defaultServings, servings);
  }, [recipe, servings]);

  const linkedNotes = useMemo(
    () => state.notes.filter((n) => n.recipeId === recipeId),
    [state.notes, recipeId]
  );

  if (!recipe) {
    return (
      <div className="screen-scroll">
        <div className="screen-inner">
          <button type="button" className="btn btn--ghost" onClick={onBack}>
            <ArrowLeft size={16} /> Back
          </button>
          <p>Recipe not found.</p>
        </div>
      </div>
    );
  }

  const isFav = state.favoriteIds.includes(recipe.id);
  const shareText = buildRecipeShareText(recipe, scaledIngredients);

  const toggleIngredient = (id: string) => {
    setCheckedIngs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Recipe copied to clipboard');
      setShowShareSheet(false);
    } catch {
      showToast('Select and copy the recipe text manually');
    }
  };

  const handleWebShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: recipe.title, text: shareText });
        setShowShareSheet(false);
        return;
      } catch {
        // User dismissed native share sheet
      }
    }
    await handleCopyShare();
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteBody.trim()) return;
    saveNote({
      recipeId: recipe.id,
      title: noteTitle.trim() || `${recipe.title} tweak`,
      body: noteBody.trim(),
      noteType,
      checklistLines: [],
      isPinned: false
    });
    setNoteTitle('');
    setNoteBody('');
    setShowNoteModal(false);
  };

  return (
    <>
      <header className="top-bar">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <div className="top-bar__title-wrap">
          <h1 className="top-bar__title">{recipe.title}</h1>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => toggleFavorite(recipe.id)}
          aria-label="Favorite"
          style={{ color: isFav ? 'var(--lp-primary)' : undefined }}
        >
          <Heart size={20} fill={isFav ? 'currentColor' : 'none'} />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => setShowShareSheet(true)}
          aria-label="Share Recipe"
        >
          <Share2 size={19} />
        </button>
      </header>

      <div className="screen-scroll">
        <div className="screen-inner">
          {/* Responsive Two-Pane Layout (matches 03_unfolded_4x3_recipe_detail_two_pane.png) */}
          <div className="two-pane">
            {/* LEFT PANE: Photo, Overview, Nutrition, Utensils, Scaled Ingredients */}
            <div>
              <div className="detail-hero">
                <RecipeImage
                  imageAsset={recipe.imageAsset}
                  title={recipe.title}
                  course={recipe.course}
                />
              </div>

              <h2 className="serif-headline" style={{ fontSize: 28, marginBottom: 8 }}>
                {recipe.title}
              </h2>
              <p style={{ margin: '0 0 12px', fontSize: 14.5, lineHeight: 1.5, color: 'var(--lp-on-surface-variant)' }}>
                {recipe.description}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                <span className="chip chip--meta">{COURSE_LABELS[recipe.course]}</span>
                <span className="chip chip--meta">Prep {formatDurationMinutes(recipe.prepMinutes)}</span>
                <span className="chip chip--meta">Cook {formatDurationMinutes(recipe.cookMinutes)}</span>
                <span className="chip chip--meta">{REGION_LABELS[recipe.region]}</span>
                <span className="chip chip--meta">{DIFFICULTY_LABELS[recipe.difficulty]}</span>
                <span className="chip chip--meta">{BUDGET_LABELS[recipe.budgetTier]}</span>
              </div>

              {/* Nutrition Facts */}
              <div className="lp-card" style={{ marginBottom: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>Nutrition per Serving</div>
                <div className="nutrition-grid">
                  <div className="nutrition-cell">
                    <span className="nutrition-cell__val" style={{ color: 'var(--lp-calorie)' }}>
                      {recipe.nutrition.caloriesKcal}
                    </span>
                    <span className="nutrition-cell__label">Calories</span>
                  </div>
                  <div className="nutrition-cell">
                    <span className="nutrition-cell__val" style={{ color: 'var(--lp-protein)' }}>
                      {recipe.nutrition.proteinGrams}g
                    </span>
                    <span className="nutrition-cell__label">Protein</span>
                  </div>
                  <div className="nutrition-cell">
                    <span className="nutrition-cell__val" style={{ color: 'var(--lp-carbs)' }}>
                      {recipe.nutrition.carbsGrams}g
                    </span>
                    <span className="nutrition-cell__label">Carbs</span>
                  </div>
                  <div className="nutrition-cell">
                    <span className="nutrition-cell__val" style={{ color: 'var(--lp-fat)' }}>
                      {recipe.nutrition.fatGrams}g
                    </span>
                    <span className="nutrition-cell__label">Fat</span>
                  </div>
                  <div className="nutrition-cell">
                    <span className="nutrition-cell__val">{recipe.nutrition.fiberGrams}g</span>
                    <span className="nutrition-cell__label">Fiber</span>
                  </div>
                  <div className="nutrition-cell">
                    <span className="nutrition-cell__val">{recipe.nutrition.sodiumMg}mg</span>
                    <span className="nutrition-cell__label">Sodium</span>
                  </div>
                </div>
              </div>

              {/* Utensils */}
              {recipe.utensils.length > 0 && (
                <div className="lp-card" style={{ marginBottom: 14 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>Kitchen Utensils</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {recipe.utensils.map((u) => (
                      <span key={u} className="chip chip--meta">
                        {u}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Ingredients + Serving Scaler */}
              <div className="lp-card">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginBottom: 8
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>Ingredients</div>
                    <div className="muted-text" style={{ fontSize: 12 }}>
                      Tap items as you prep
                    </div>
                  </div>
                  <div className="stepper">
                    <button
                      type="button"
                      className="stepper__btn"
                      aria-label="Decrease servings"
                      onClick={() => setServings((s) => Math.max(1, s - 1))}
                    >
                      <Minus size={14} />
                    </button>
                    <span style={{ fontWeight: 700, fontSize: 13.5, minWidth: 54, textAlign: 'center' }}>
                      {servings} srv
                    </span>
                    <button
                      type="button"
                      className="stepper__btn"
                      aria-label="Increase servings"
                      onClick={() => setServings((s) => Math.min(24, s + 1))}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div>
                  {scaledIngredients.map((ing) => {
                    const checked = checkedIngs.has(ing.id);
                    return (
                      <button
                        key={ing.id}
                        type="button"
                        className={`ingredient-row ${checked ? 'ingredient-row--checked' : ''}`}
                        onClick={() => toggleIngredient(ing.id)}
                      >
                        {checked ? (
                          <CheckCircle2 size={18} color="var(--lp-secondary)" style={{ flexShrink: 0, marginTop: 1 }} />
                        ) : (
                          <Circle size={18} color="var(--lp-outline)" style={{ flexShrink: 0, marginTop: 1 }} />
                        )}
                        <span style={{ fontSize: 14.5, lineHeight: 1.35 }}>
                          {formatIngredientLine(ing)}
                          {ing.isOptional && (
                            <span style={{ color: 'var(--lp-on-surface-variant)', fontSize: 12 }}>
                              {' '}
                              · optional
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT PANE: Cooking Steps & Linked Notes */}
            <div>
              <h3 className="section-heading" style={{ marginBottom: 12 }}>
                Cooking Steps
              </h3>

              {recipe.steps.map((step) => (
                <div key={step.stepNumber} className="step-card">
                  <div className="step-card__title">
                    Step {step.stepNumber} · {step.title}
                  </div>
                  <p className="step-card__text">{step.instruction}</p>

                  {step.tipNote && (
                    <div className="kusina-tip-box">
                      <Lightbulb size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>
                        <strong>Kusina tip:</strong> {step.tipNote}
                      </span>
                    </div>
                  )}

                  {step.suggestedTimerSeconds && step.suggestedTimerSeconds > 0 && (
                    <div style={{ marginTop: 12 }}>
                      <button
                        type="button"
                        className="btn btn--tonal btn--sm"
                        onClick={() =>
                          startTimer({
                            label: `${recipe.title}: ${step.timerLabel || step.title}`,
                            timerKind: 'COOK',
                            durationSeconds: step.suggestedTimerSeconds!,
                            recipeId: recipe.id,
                            stepNumber: step.stepNumber
                          })
                        }
                      >
                        <Timer size={15} />
                        Start Timer ({formatStepTimer(step.suggestedTimerSeconds)})
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {/* Linked Kusina Notes */}
              <div className="lp-card" style={{ marginTop: 14 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 8
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 15 }}>Kusina Notes for this Dish</div>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => setShowNoteModal(true)}
                  >
                    <Edit3 size={14} /> Add Note
                  </button>
                </div>

                {linkedNotes.length === 0 ? (
                  <p className="muted-text" style={{ fontSize: 13 }}>
                    No notes for this dish yet. Save spice adjustments, preferred cuts, or Lola&apos;s
                    secret tweaks here.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {linkedNotes.map((note) => (
                      <div
                        key={note.id}
                        style={{
                          background: 'var(--lp-surface)',
                          borderRadius: 12,
                          padding: 10,
                          border: '1px solid var(--lp-outline-variant)'
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: 13.5 }}>{note.title}</div>
                        <p className="muted-text" style={{ fontSize: 12.5, marginTop: 3 }}>
                          {note.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="sticky-action-bar">
        <div className="sticky-action-bar__inner">
          <button
            type="button"
            className="btn btn--tonal"
            onClick={() =>
              addRecipeToPlan(recipe, toIsoDate(mondayOfWeek()), null, 'POOL', servings)
            }
          >
            <Calendar size={17} />
            Add to Plan
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => onStartCookingMode(recipe.id, servings)}
          >
            <Play size={17} fill="currentColor" />
            Cook Mode
          </button>
        </div>
      </div>

      {/* Share Modal */}
      {showShareSheet && (
        <div className="modal-backdrop" onClick={() => setShowShareSheet(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <h3 className="serif-title" style={{ fontSize: 21, marginBottom: 6 }}>
              Share {recipe.title}
            </h3>
            <p className="muted-text" style={{ marginBottom: 12, fontSize: 13 }}>
              Scaled for {servings} servings. (Photo card JPEG sharing is available in the Android
              app.)
            </p>
            <pre
              style={{
                background: 'var(--lp-surface-low)',
                borderRadius: 12,
                padding: 12,
                fontSize: 12.5,
                maxHeight: 200,
                overflow: 'auto',
                whiteSpace: 'pre-wrap',
                margin: '0 0 14px',
                fontFamily: 'inherit'
              }}
            >
              {shareText}
            </pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--primary" style={{ flex: 1 }} onClick={handleCopyShare}>
                <Copy size={15} /> Copy Text
              </button>
              {typeof navigator !== 'undefined' && 'share' in navigator && (
                <button type="button" className="btn btn--tonal" style={{ flex: 1 }} onClick={handleWebShare}>
                  <Share2 size={15} /> Share
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Note Modal */}
      {showNoteModal && (
        <div className="modal-backdrop" onClick={() => setShowNoteModal(false)}>
          <form className="modal-sheet" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveNote}>
            <h3 className="serif-title" style={{ fontSize: 21, marginBottom: 12 }}>
              Add Note for {recipe.title}
            </h3>
            <div className="chip-row" style={{ marginBottom: 12 }}>
              {(['TWEAK', 'FAMILY_PREF', 'PREP_CHECKLIST', 'REMINDER'] as NoteType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`chip ${noteType === t ? 'chip--selected' : ''}`}
                  onClick={() => setNoteType(t)}
                >
                  {NOTE_TYPE_LABELS[t]}
                </button>
              ))}
            </div>
            <div className="form-field">
              <label htmlFor="detail-note-title">Title</label>
              <input
                id="detail-note-title"
                className="form-input"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="e.g., Less patis for Tatay"
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="detail-note-body">Note</label>
              <textarea
                id="detail-note-body"
                className="form-input"
                rows={3}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Write your family taste tweak or prep tip..."
              />
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn--ghost" onClick={() => setShowNoteModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                Save Note
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};
