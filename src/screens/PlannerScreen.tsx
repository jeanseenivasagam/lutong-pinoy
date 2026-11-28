import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Minus,
  Plus,
  ShoppingBasket,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { useDemoStore } from '../state/DemoStoreContext';
import { MEAL_SLOT_LABELS, MealPlanItem, MealSlot, Recipe } from '../types/models';
import {
  addDays,
  formatMonthYear,
  formatShortDate,
  mondayOfWeek,
  monthGridDays,
  parseIsoDate,
  toIsoDate
} from '../utils/formatters';
import { RecipeImage } from '../components/RecipeImage';

interface PlannerScreenProps {
  onOpenRecipe: (recipeId: string) => void;
  onOpenPalengke: () => void;
}

const DAY_SLOTS: MealSlot[] = ['BREAKFAST', 'LUNCH', 'MERIENDA', 'DINNER'];

export const PlannerScreen: React.FC<PlannerScreenProps> = ({
  onOpenRecipe,
  onOpenPalengke
}) => {
  const {
    recipes,
    recipesById,
    state,
    setWeeklyCookGoal,
    addRecipeToPlan,
    adjustMealServings,
    adjustMealLeftovers,
    removeMealPlanItem,
    rescheduleMealItem,
    markMealCooked,
    applyMealPlanTemplate,
    deleteMealPlanTemplate,
    saveWeekAsTemplate,
    rebuildPalengkeList
  } = useDemoStore();

  const todayIso = useMemo(() => toIsoDate(new Date()), []);
  const [selectedDateIso, setSelectedDateIso] = useState(todayIso);
  const [monthExpanded, setMonthExpanded] = useState(true);
  const [viewYearMonth, setViewYearMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  // Modals
  const [addModalMode, setAddModalMode] = useState<'day' | 'pool' | null>(null);
  const [addSlot, setAddSlot] = useState<MealSlot>('DINNER');
  const [addSearch, setAddSearch] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);
  const [showSaveTpl, setShowSaveTpl] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplDesc, setTplDesc] = useState('');
  const [rescheduleTarget, setRescheduleTarget] = useState<MealPlanItem | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState(todayIso);
  const [rescheduleSlot, setRescheduleSlot] = useState<MealSlot>('DINNER');
  const [cookedTarget, setCookedTarget] = useState<MealPlanItem | null>(null);
  const [cookedLeftovers, setCookedLeftovers] = useState(0);

  const selectedDateObj = useMemo(() => parseIsoDate(selectedDateIso), [selectedDateIso]);
  const weekStart = useMemo(() => mondayOfWeek(selectedDateObj), [selectedDateObj]);
  const weekStartIso = useMemo(() => toIsoDate(weekStart), [weekStart]);

  const weekMeals = useMemo(
    () => state.mealPlanItems.filter((m) => m.weekStartIso === weekStartIso),
    [state.mealPlanItems, weekStartIso]
  );

  const dayMeals = useMemo(
    () => weekMeals.filter((m) => m.plannedDateIso === selectedDateIso),
    [weekMeals, selectedDateIso]
  );

  const flexiblePool = useMemo(
    () => weekMeals.filter((m) => m.plannedDateIso === null && m.status !== 'COOKED'),
    [weekMeals]
  );

  const leftovers = useMemo(
    () => weekMeals.filter((m) => m.leftoverServings > 0),
    [weekMeals]
  );

  const cookedCount = useMemo(
    () => weekMeals.filter((m) => m.status === 'COOKED').length,
    [weekMeals]
  );

  const datesWithMeals = useMemo(() => {
    const set = new Set<string>();
    for (const m of state.mealPlanItems) {
      if (m.plannedDateIso) set.add(m.plannedDateIso);
    }
    return set;
  }, [state.mealPlanItems]);

  const calendarDays = useMemo(
    () => monthGridDays(viewYearMonth.year, viewYearMonth.month),
    [viewYearMonth]
  );

  const shiftWeek = (deltaWeeks: number) => {
    const next = addDays(selectedDateObj, deltaWeeks * 7);
    setSelectedDateIso(toIsoDate(next));
    setViewYearMonth({ year: next.getFullYear(), month: next.getMonth() });
  };

  const shiftMonth = (deltaMonths: number) => {
    const d = new Date(viewYearMonth.year, viewYearMonth.month + deltaMonths, 1);
    setViewYearMonth({ year: d.getFullYear(), month: d.getMonth() });
  };

  const jumpToToday = () => {
    const now = new Date();
    setSelectedDateIso(toIsoDate(now));
    setViewYearMonth({ year: now.getFullYear(), month: now.getMonth() });
  };

  const searchableRecipes = useMemo(() => {
    const q = addSearch.trim().toLowerCase();
    if (!q) return recipes.slice(0, 24);
    return recipes
      .filter((r) => `${r.title} ${r.subtitle}`.toLowerCase().includes(q))
      .slice(0, 24);
  }, [recipes, addSearch]);

  const progressPct = Math.min(100, Math.round((cookedCount / Math.max(1, state.weeklyCookGoal)) * 100));

  const renderMealCard = (item: MealPlanItem, isPool: boolean) => {
    const recipe = recipesById.get(item.recipeId);
    if (!recipe) return null;
    return (
      <div key={item.id} className="meal-card">
        <div className="meal-card__top">
          <div className="meal-card__thumb" onClick={() => onOpenRecipe(recipe.id)}>
            <RecipeImage imageAsset={recipe.imageAsset} title={recipe.title} course={recipe.course} />
          </div>
          <div style={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={() => onOpenRecipe(recipe.id)}>
            <div style={{ fontWeight: 700, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {recipe.title}
            </div>
            <div className="muted-text" style={{ fontSize: 12.5 }}>
              {MEAL_SLOT_LABELS[item.mealSlot]} · {recipe.nutrition.caloriesKcal} kcal/srv
              {item.status === 'COOKED' && ' · Cooked'}
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Remove meal"
            onClick={() => removeMealPlanItem(item.id)}
          >
            <Trash2 size={17} />
          </button>
        </div>

        <div className="meal-card__controls">
          <div className="stepper">
            <button
              type="button"
              className="stepper__btn"
              aria-label="Decrease servings"
              onClick={() => adjustMealServings(item.id, -1)}
            >
              <Minus size={13} />
            </button>
            <span style={{ fontSize: 13, fontWeight: 700, minWidth: 42, textAlign: 'center' }}>
              {item.plannedServings} srv
            </span>
            <button
              type="button"
              className="stepper__btn"
              aria-label="Increase servings"
              onClick={() => adjustMealServings(item.id, 1)}
            >
              <Plus size={13} />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                setRescheduleTarget(item);
                setRescheduleDate(item.plannedDateIso ?? selectedDateIso);
                setRescheduleSlot(item.mealSlot === 'POOL' ? 'DINNER' : item.mealSlot);
              }}
            >
              <Calendar size={14} />
              {isPool ? 'Schedule' : 'Move'}
            </button>
            {item.status !== 'COOKED' && (
              <button
                type="button"
                className="btn btn--tonal btn--sm"
                onClick={() => {
                  setCookedTarget(item);
                  setCookedLeftovers(0);
                }}
              >
                <CheckCircle2 size={14} />
                Cooked
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="screen-scroll">
      <div className="screen-inner">
        {/* Two-Pane Layout on Wide Screens (matches 05_unfolded_4x3_meal_planner_two_pane.png) */}
        <div className="two-pane">
          {/* LEFT PANE: Header, Month Calendar, Weekly Goal & Templates */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 8,
                marginBottom: 14
              }}
            >
              <div>
                <h1 className="serif-title">Flexible Meal Planner</h1>
                <p className="muted-text">Week of {formatShortDate(weekStartIso)}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <button type="button" className="btn btn--ghost btn--sm" onClick={jumpToToday}>
                  <Calendar size={14} /> Today
                </button>
                <button type="button" className="icon-btn" onClick={() => shiftWeek(-1)} aria-label="Previous week">
                  <ChevronLeft size={19} />
                </button>
                <button type="button" className="icon-btn" onClick={() => shiftWeek(1)} aria-label="Next week">
                  <ChevronRight size={19} />
                </button>
              </div>
            </div>

            {/* Collapsible Month Calendar */}
            <div className="lp-card" style={{ marginBottom: 14 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  style={{ color: 'var(--lp-on-surface)', paddingLeft: 0, fontSize: 15 }}
                  onClick={() => setMonthExpanded((v) => !v)}
                >
                  <Calendar size={16} color="var(--lp-primary)" />
                  {formatMonthYear(viewYearMonth.year, viewYearMonth.month)}
                  {monthExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                <div style={{ display: 'flex', gap: 2 }}>
                  <button type="button" className="icon-btn" onClick={() => shiftMonth(-1)} aria-label="Previous month">
                    <ChevronLeft size={18} />
                  </button>
                  <button type="button" className="icon-btn" onClick={() => shiftMonth(1)} aria-label="Next month">
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              {monthExpanded && (
                <div className="calendar-grid">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                    <div key={d} className="calendar-dow">
                      {d}
                    </div>
                  ))}
                  {calendarDays.map((day) => {
                    const iso = toIsoDate(day);
                    const isOther = day.getMonth() !== viewYearMonth.month;
                    const isSelected = iso === selectedDateIso;
                    const isToday = iso === todayIso;
                    const hasMeals = datesWithMeals.has(iso);
                    return (
                      <button
                        key={iso}
                        type="button"
                        className={[
                          'calendar-day',
                          isOther ? 'calendar-day--other' : '',
                          isSelected ? 'calendar-day--selected' : '',
                          isToday ? 'calendar-day--today' : ''
                        ].join(' ')}
                        onClick={() => {
                          setSelectedDateIso(iso);
                          if (isOther) {
                            setViewYearMonth({ year: day.getFullYear(), month: day.getMonth() });
                          }
                        }}
                      >
                        <span>{day.getDate()}</span>
                        {hasMeals && <span className="calendar-dot" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Weekly Cook Goal & Actions Card */}
            <div className="lp-card" style={{ marginBottom: 14 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 8
                }}
              >
                <span style={{ fontWeight: 700, fontSize: 15 }}>
                  Weekly Cook Goal: {cookedCount} / {state.weeklyCookGoal}
                </span>
                <div className="stepper">
                  <button
                    type="button"
                    className="stepper__btn"
                    aria-label="Decrease weekly goal"
                    onClick={() => setWeeklyCookGoal(state.weeklyCookGoal - 1)}
                  >
                    <Minus size={14} />
                  </button>
                  <button
                    type="button"
                    className="stepper__btn"
                    aria-label="Increase weekly goal"
                    onClick={() => setWeeklyCookGoal(state.weeklyCookGoal + 1)}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
              <div className="progress-track" style={{ marginBottom: 12 }}>
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn--outlined btn--sm"
                  onClick={() => setShowTemplates(true)}
                >
                  <Sparkles size={14} /> Templates ({state.mealPlanTemplates.length})
                </button>
                <button
                  type="button"
                  className="btn btn--outlined btn--sm"
                  disabled={weekMeals.length === 0}
                  onClick={() => setShowSaveTpl(true)}
                >
                  Save Week
                </button>
                <button
                  type="button"
                  className="btn btn--tonal btn--sm"
                  onClick={() => {
                    rebuildPalengkeList(weekStartIso);
                    onOpenPalengke();
                  }}
                >
                  <ShoppingBasket size={14} /> Sync Palengke
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT PANE: Selected Day Meals, Flexible Pool, Leftovers */}
          <div>
            {/* Selected Day Section */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                marginBottom: 10
              }}
            >
              <div>
                <h2 className="section-heading">
                  {selectedDateIso === todayIso ? `Today · ${formatShortDate(selectedDateIso)}` : formatShortDate(selectedDateIso)}
                </h2>
                <p className="muted-text" style={{ fontSize: 12.5 }}>
                  {dayMeals.length} scheduled {dayMeals.length === 1 ? 'dish' : 'dishes'}
                </p>
              </div>
              <button
                type="button"
                className="btn btn--tonal btn--sm"
                onClick={() => {
                  setAddSlot('DINNER');
                  setAddSearch('');
                  setAddModalMode('day');
                }}
              >
                <Plus size={15} /> Add to Day
              </button>
            </div>

            {dayMeals.length === 0 ? (
              <div className="lp-card" style={{ marginBottom: 18 }}>
                <p className="muted-text">
                  No dishes pinned to this day yet. Add a dish above or schedule one from your
                  Flexible Pool below.
                </p>
              </div>
            ) : (
              <div style={{ marginBottom: 18 }}>
                {dayMeals.map((item) => renderMealCard(item, false))}
              </div>
            )}

            {/* Flexible Weekly Pool */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                marginBottom: 6
              }}
            >
              <h2 className="section-heading">This Week&apos;s Flexible Pool</h2>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  setAddSearch('');
                  setAddModalMode('pool');
                }}
              >
                <Plus size={15} /> Add Dish
              </button>
            </div>
            <p className="muted-text" style={{ marginBottom: 10, fontSize: 13 }}>
              No rigid schedule needed. Cook any dish when it fits your day, or pin it to any
              calendar date.
            </p>

            {flexiblePool.length === 0 ? (
              <div className="lp-card" style={{ marginBottom: 18 }}>
                <p className="muted-text">
                  Your weekly pool is empty. Tap <strong>Add Dish</strong> or apply a Filipino
                  weekly template!
                </p>
              </div>
            ) : (
              <div style={{ marginBottom: 18 }}>
                {flexiblePool.map((item) => renderMealCard(item, true))}
              </div>
            )}

            {/* Leftovers Tracker */}
            {leftovers.length > 0 && (
              <div>
                <h2 className="section-heading" style={{ marginBottom: 8 }}>
                  Fridge Leftovers
                </h2>
                {leftovers.map((item) => {
                  const recipe = recipesById.get(item.recipeId);
                  if (!recipe) return null;
                  return (
                    <div key={`left_${item.id}`} className="meal-card">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14.5 }}>{recipe.title}</div>
                          <div className="muted-text" style={{ fontSize: 12.5 }}>
                            {item.leftoverServings} leftover servings in fridge
                          </div>
                        </div>
                        <div className="stepper">
                          <button
                            type="button"
                            className="stepper__btn"
                            onClick={() => adjustMealLeftovers(item.id, -1)}
                            aria-label="Eat 1 leftover serving"
                          >
                            <Minus size={13} />
                          </button>
                          <span style={{ fontWeight: 700, minWidth: 22, textAlign: 'center' }}>
                            {item.leftoverServings}
                          </span>
                          <button
                            type="button"
                            className="stepper__btn"
                            onClick={() => adjustMealLeftovers(item.id, 1)}
                            aria-label="Add 1 leftover serving"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Dish Modal */}
      {addModalMode && (
        <div className="modal-backdrop" onClick={() => setAddModalMode(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 className="serif-title" style={{ fontSize: 20 }}>
                {addModalMode === 'day'
                  ? `Add to ${formatShortDate(selectedDateIso)}`
                  : 'Add to Flexible Pool'}
              </h3>
              <button type="button" className="icon-btn" aria-label="Close" onClick={() => setAddModalMode(null)}>
                <X size={18} />
              </button>
            </div>

            {addModalMode === 'day' && (
              <div className="chip-row" style={{ marginBottom: 10 }}>
                {DAY_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`chip ${addSlot === slot ? 'chip--selected' : ''}`}
                    onClick={() => setAddSlot(slot)}
                  >
                    {MEAL_SLOT_LABELS[slot]}
                  </button>
                ))}
              </div>
            )}

            <input
              type="search"
              className="form-input"
              style={{ marginBottom: 10 }}
              placeholder="Search 110 Filipino recipes..."
              value={addSearch}
              onChange={(e) => setAddSearch(e.target.value)}
            />

            <div style={{ maxHeight: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {searchableRecipes.map((r: Recipe) => (
                <button
                  key={r.id}
                  type="button"
                  className="lp-card"
                  style={{
                    padding: 10,
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    textAlign: 'left',
                    width: '100%'
                  }}
                  onClick={() => {
                    addRecipeToPlan(
                      r,
                      weekStartIso,
                      addModalMode === 'day' ? selectedDateIso : null,
                      addModalMode === 'day' ? addSlot : 'POOL',
                      r.defaultServings
                    );
                    setAddModalMode(null);
                  }}
                >
                  <div style={{ width: 44, height: 44, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
                    <RecipeImage imageAsset={r.imageAsset} title={r.title} course={r.course} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{r.title}</div>
                    <div className="muted-text" style={{ fontSize: 12 }}>
                      {r.defaultServings} servings · {r.nutrition.caloriesKcal} kcal
                    </div>
                  </div>
                  <Plus size={18} color="var(--lp-primary)" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Templates Sheet */}
      {showTemplates && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Filipino Weekly Templates" onClick={() => setShowTemplates(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 className="serif-title" style={{ fontSize: 20 }}>
                Filipino Weekly Templates
              </h3>
              <button type="button" className="icon-btn" aria-label="Close templates" onClick={() => setShowTemplates(false)}>
                <X size={18} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {state.mealPlanTemplates.map((tpl) => (
                <div key={tpl.id} className="lp-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{tpl.name}</div>
                      <p className="muted-text" style={{ fontSize: 12.5, marginTop: 2 }}>
                        {tpl.description}
                      </p>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--lp-primary)', marginTop: 4 }}>
                        {tpl.items.length} dishes · Goal {tpl.weeklyCookGoal} meals
                      </div>
                    </div>
                    {!tpl.id.startsWith('tpl_') && (
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Delete template"
                        onClick={() => deleteMealPlanTemplate(tpl.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                    <button
                      type="button"
                      className="btn btn--tonal btn--sm"
                      onClick={() => {
                        applyMealPlanTemplate(tpl.id, weekStartIso, null);
                        setShowTemplates(false);
                      }}
                    >
                      Apply to Weekly Pool
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Save Current Week as Template */}
      {showSaveTpl && (
        <div className="modal-backdrop" onClick={() => setShowSaveTpl(false)}>
          <form
            className="modal-sheet"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!tplName.trim()) return;
              saveWeekAsTemplate(weekStartIso, tplName, tplDesc);
              setTplName('');
              setTplDesc('');
              setShowSaveTpl(false);
            }}
          >
            <h3 className="serif-title" style={{ fontSize: 20, marginBottom: 12 }}>
              Save Week as Template
            </h3>
            <div className="form-field">
              <label htmlFor="tpl-name">Template Name</label>
              <input
                id="tpl-name"
                className="form-input"
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="e.g., Payday Fiesta Week"
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="tpl-desc">Description</label>
              <input
                id="tpl-desc"
                className="form-input"
                value={tplDesc}
                onChange={(e) => setTplDesc(e.target.value)}
                placeholder="Optional short note"
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn btn--ghost" onClick={() => setShowSaveTpl(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                Save Template
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reschedule / Move Modal */}
      {rescheduleTarget && (
        <div className="modal-backdrop" onClick={() => setRescheduleTarget(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <h3 className="serif-title" style={{ fontSize: 20, marginBottom: 12 }}>
              Schedule Meal
            </h3>
            <div className="form-field">
              <label htmlFor="resched-date">Calendar Date</label>
              <input
                id="resched-date"
                type="date"
                className="form-input"
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
              />
            </div>
            <div className="chip-row" style={{ marginBottom: 14 }}>
              {DAY_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={`chip ${rescheduleSlot === slot ? 'chip--selected' : ''}`}
                  onClick={() => setRescheduleSlot(slot)}
                >
                  {MEAL_SLOT_LABELS[slot]}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn--outlined btn--sm"
                onClick={() => {
                  rescheduleMealItem(rescheduleTarget.id, null, 'POOL');
                  setRescheduleTarget(null);
                }}
              >
                Move to Flexible Pool
              </button>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => {
                  rescheduleMealItem(rescheduleTarget.id, rescheduleDate, rescheduleSlot);
                  setRescheduleTarget(null);
                }}
              >
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mark Cooked Dialog */}
      {cookedTarget && (
        <div className="modal-backdrop" onClick={() => setCookedTarget(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <h3 className="serif-title" style={{ fontSize: 20, marginBottom: 6 }}>
              Mark Meal as Cooked
            </h3>
            <p className="muted-text" style={{ marginBottom: 12 }}>
              Any leftover servings to track in the fridge?
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <span style={{ fontWeight: 600 }}>Leftover servings</span>
              <div className="stepper">
                <button
                  type="button"
                  className="stepper__btn"
                  onClick={() => setCookedLeftovers((n) => Math.max(0, n - 1))}
                >
                  <Minus size={14} />
                </button>
                <span style={{ fontWeight: 700, minWidth: 26, textAlign: 'center' }}>
                  {cookedLeftovers}
                </span>
                <button
                  type="button"
                  className="stepper__btn"
                  onClick={() => setCookedLeftovers((n) => Math.min(20, n + 1))}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn btn--ghost" onClick={() => setCookedTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  markMealCooked(cookedTarget.id, cookedLeftovers);
                  setCookedTarget(null);
                }}
              >
                Confirm Cooked
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
