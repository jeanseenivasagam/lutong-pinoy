import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  CookingTimer,
  DemoPersistedState,
  GroceryItem,
  MealPlanItem,
  MealPlanTemplate,
  MealPlanTemplateItem,
  MealSlot,
  NoteType,
  PalengkeCategory,
  PalengkeTemplate,
  PalengkeTemplateItem,
  Recipe,
  RecipeNote,
  TimerKind
} from '../types/models';
import { createInitialDemoState } from '../data/seedData';
import { mondayOfWeek, toIsoDate } from '../utils/formatters';
import { consolidatePalengkeList } from '../utils/kitchenUseCases';

export const DEMO_STORAGE_KEY = 'lutong_pinoy_demo_state_v1';

interface RawRecipeJson {
  recipes: Array<Omit<Recipe, 'ingredients'> & {
    ingredients: Array<Omit<Recipe['ingredients'][number], 'id'>>;
  }>;
}

interface DemoStoreContextValue {
  recipes: Recipe[];
  recipesById: Map<string, Recipe>;
  loading: boolean;
  error: string | null;
  state: DemoPersistedState;
  ringingTimerLabels: string[];
  stopTimerChime: () => void;
  toggleFavorite: (recipeId: string) => void;
  setWeeklyCookGoal: (goal: number) => void;
  addRecipeToPlan: (
    recipe: Recipe,
    weekStartIso: string,
    plannedDateIso: string | null,
    mealSlot: MealSlot,
    servings?: number
  ) => void;
  adjustMealServings: (mealId: string, delta: number) => void;
  adjustMealLeftovers: (mealId: string, delta: number) => void;
  removeMealPlanItem: (mealId: string) => void;
  rescheduleMealItem: (mealId: string, newDateIso: string | null, newSlot: MealSlot) => void;
  markMealCooked: (mealId: string, leftoverServings: number) => void;
  applyMealPlanTemplate: (templateId: string, weekStartIso: string, targetDateIso: string | null) => void;
  createMealPlanTemplate: (
    name: string,
    description: string,
    weeklyCookGoal: number,
    items: MealPlanTemplateItem[]
  ) => void;
  deleteMealPlanTemplate: (templateId: string) => void;
  saveWeekAsTemplate: (weekStartIso: string, name: string, description: string) => void;
  rebuildPalengkeList: (weekStartIso: string) => number;
  toggleGroceryItem: (itemId: string) => void;
  addManualGroceryItem: (
    weekStartIso: string,
    name: string,
    quantity: number,
    unit: string,
    category: PalengkeCategory
  ) => void;
  updateGroceryItem: (
    itemId: string,
    name: string,
    quantity: number,
    unit: string,
    category: PalengkeCategory
  ) => void;
  deleteGroceryItem: (itemId: string) => void;
  clearCheckedGroceryItems: (weekStartIso: string) => void;
  applyPalengkeTemplate: (templateId: string, weekStartIso: string) => number;
  createPalengkeTemplate: (name: string, description: string, items: PalengkeTemplateItem[]) => void;
  saveGroceryListAsTemplate: (weekStartIso: string, name: string, description: string) => void;
  deletePalengkeTemplate: (templateId: string) => void;
  saveNote: (input: {
    recipeId: string | null;
    title: string;
    body: string;
    noteType: NoteType;
    checklistLines: string[];
    isPinned: boolean;
  }) => void;
  toggleNotePin: (noteId: string) => void;
  toggleNoteChecklistItem: (noteId: string, index: number) => void;
  deleteNote: (noteId: string) => void;
  startTimer: (input: {
    label: string;
    timerKind: TimerKind;
    durationSeconds: number;
    recipeId?: string | null;
    stepNumber?: number | null;
  }) => void;
  pauseTimer: (timerId: string) => void;
  resumeTimer: (timerId: string) => void;
  boostTimerFiveMinutes: (timerId: string) => void;
  deleteTimer: (timerId: string) => void;
  clearCompletedTimers: () => void;
  resetDemoData: () => void;
  toastMessage: string | null;
  showToast: (message: string) => void;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function loadSavedState(recipes: Recipe[]): DemoPersistedState {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoPersistedState>;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.mealPlanItems)) {
        const fallback = createInitialDemoState(recipes);
        return {
          ...fallback,
          ...parsed,
          favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds : fallback.favoriteIds,
          mealPlanTemplates: Array.isArray(parsed.mealPlanTemplates)
            ? parsed.mealPlanTemplates
            : fallback.mealPlanTemplates,
          palengkeTemplates: Array.isArray(parsed.palengkeTemplates)
            ? parsed.palengkeTemplates
            : fallback.palengkeTemplates,
          groceryItems: Array.isArray(parsed.groceryItems) ? parsed.groceryItems : fallback.groceryItems,
          notes: Array.isArray(parsed.notes) ? parsed.notes : fallback.notes,
          timers: Array.isArray(parsed.timers) ? parsed.timers : []
        };
      }
    }
  } catch {
    // Ignore corrupt localStorage and re-seed cleanly
  }
  return createInitialDemoState(recipes);
}

export const DemoStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<DemoPersistedState>(() => createInitialDemoState([]));
  const [ringingTimerLabels, setRingingTimerLabels] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recipesRef = useRef<Recipe[]>([]);

  const recipesById = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimeoutRef.current !== null) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  // Load bundled 110-recipe catalog
  useEffect(() => {
    let active = true;
    fetch('/data/recipes.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load recipes (${res.status})`);
        return res.json() as Promise<RawRecipeJson>;
      })
      .then((data) => {
        if (!active) return;
        const normalized: Recipe[] = data.recipes.map((r) => ({
          ...r,
          ingredients: r.ingredients.map((ing, idx) => ({
            ...ing,
            id: `${r.id}_ing_${idx}`
          }))
        }));
        recipesRef.current = normalized;
        setRecipes(normalized);
        const loaded = loadSavedState(normalized);
        setState(loaded);
        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(loaded));
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load recipe catalog');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Persist state to localStorage whenever it changes after initial load
  useEffect(() => {
    if (loading || recipes.length === 0) return;
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, loading, recipes.length]);

  // Listen for cross-window resets (e.g. emulator top bar "Reset demo data" button)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== DEMO_STORAGE_KEY || recipesRef.current.length === 0) return;
      if (e.newValue === null) {
        const fresh = createInitialDemoState(recipesRef.current);
        setState(fresh);
        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(fresh));
        showToast('Demo data reset to defaults');
      } else {
        setState(loadSavedState(recipesRef.current));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [showToast]);

  const stopTimerChime = useCallback(() => {
    setRingingTimerLabels([]);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, []);

  const playChime = useCallback(() => {
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio('/assets/kusina_timer_chime.ogg');
        audioRef.current.loop = true;
      }
      audioRef.current.currentTime = 0;
      void audioRef.current.play().catch(() => {
        // Autoplay policy may block sound until user interacts; banner still displays
      });
    } catch {
      // Ignore audio errors
    }
  }, []);

  // Foreground timer expiry watcher
  useEffect(() => {
    const hasRunning = state.timers.some((t) => t.state === 'RUNNING');
    if (!hasRunning) return;

    const interval = window.setInterval(() => {
      const now = Date.now();
      let expiredLabels: string[] = [];
      setState((prev) => {
        let changed = false;
        const nextTimers = prev.timers.map((t) => {
          if (t.state === 'RUNNING' && t.triggerAtEpochMs <= now) {
            changed = true;
            expiredLabels.push(t.label);
            return { ...t, state: 'COMPLETED' as const, remainingMillis: 0 };
          }
          return t;
        });
        return changed ? { ...prev, timers: nextTimers } : prev;
      });
      if (expiredLabels.length > 0) {
        setRingingTimerLabels((prev) => Array.from(new Set([...prev, ...expiredLabels])));
        playChime();
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [state.timers, playChime]);

  const toggleFavorite = useCallback((recipeId: string) => {
    setState((prev) => {
      const exists = prev.favoriteIds.includes(recipeId);
      const favoriteIds = exists
        ? prev.favoriteIds.filter((id) => id !== recipeId)
        : [...prev.favoriteIds, recipeId];
      return { ...prev, favoriteIds };
    });
  }, []);

  const setWeeklyCookGoal = useCallback((goal: number) => {
    const clamped = Math.max(1, Math.min(21, goal));
    setState((prev) => ({ ...prev, weeklyCookGoal: clamped }));
  }, []);

  const addRecipeToPlan = useCallback(
    (
      recipe: Recipe,
      weekStartIso: string,
      plannedDateIso: string | null,
      mealSlot: MealSlot,
      servings?: number
    ) => {
      const item: MealPlanItem = {
        id: uid('meal'),
        recipeId: recipe.id,
        weekStartIso,
        plannedDateIso,
        mealSlot,
        plannedServings: Math.max(1, servings ?? recipe.defaultServings),
        leftoverServings: 0,
        status: 'PLANNED'
      };
      setState((prev) => {
        const mealPlanItems = [...prev.mealPlanItems, item];
        const weekMeals = mealPlanItems.filter((m) => m.weekStartIso === weekStartIso);
        const otherGroceries = prev.groceryItems.filter((g) => g.weekStartIso !== weekStartIso);
        const currentWeekGroceries = prev.groceryItems.filter((g) => g.weekStartIso === weekStartIso);
        const rebuilt = consolidatePalengkeList(
          weekStartIso,
          weekMeals,
          recipesById,
          currentWeekGroceries
        );
        return {
          ...prev,
          mealPlanItems,
          groceryItems: [...otherGroceries, ...rebuilt]
        };
      });
      showToast(
        plannedDateIso
          ? `Added ${recipe.title} to your day plan`
          : `Added ${recipe.title} to This Week's Flexible Pool`
      );
    },
    [recipesById, showToast]
  );

  const adjustMealServings = useCallback((mealId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      mealPlanItems: prev.mealPlanItems.map((m) =>
        m.id === mealId ? { ...m, plannedServings: Math.max(1, Math.min(24, m.plannedServings + delta)) } : m
      )
    }));
  }, []);

  const adjustMealLeftovers = useCallback((mealId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      mealPlanItems: prev.mealPlanItems.map((m) =>
        m.id === mealId
          ? { ...m, leftoverServings: Math.max(0, Math.min(24, m.leftoverServings + delta)) }
          : m
      )
    }));
  }, []);

  const removeMealPlanItem = useCallback((mealId: string) => {
    setState((prev) => ({
      ...prev,
      mealPlanItems: prev.mealPlanItems.filter((m) => m.id !== mealId)
    }));
  }, []);

  const rescheduleMealItem = useCallback(
    (mealId: string, newDateIso: string | null, newSlot: MealSlot) => {
      setState((prev) => ({
        ...prev,
        mealPlanItems: prev.mealPlanItems.map((m) =>
          m.id === mealId
            ? {
                ...m,
                plannedDateIso: newDateIso,
                mealSlot: newDateIso ? newSlot : 'POOL',
                weekStartIso: newDateIso
                  ? toIsoDate(mondayOfWeek(new Date(newDateIso + 'T00:00:00')))
                  : m.weekStartIso
              }
            : m
        )
      }));
      showToast(newDateIso ? 'Meal rescheduled' : 'Moved to Flexible Pool');
    },
    [showToast]
  );

  const markMealCooked = useCallback(
    (mealId: string, leftoverServings: number) => {
      setState((prev) => ({
        ...prev,
        mealPlanItems: prev.mealPlanItems.map((m) =>
          m.id === mealId
            ? { ...m, status: 'COOKED', leftoverServings: Math.max(0, leftoverServings) }
            : m
        )
      }));
      showToast('Marked as cooked!');
    },
    [showToast]
  );

  const applyMealPlanTemplate = useCallback(
    (templateId: string, weekStartIso: string, targetDateIso: string | null) => {
      setState((prev) => {
        const tpl = prev.mealPlanTemplates.find((t) => t.id === templateId);
        if (!tpl) return prev;
        const added: MealPlanItem[] = tpl.items
          .filter((item) => recipesById.has(item.recipeId))
          .map((item) => ({
            id: uid('meal'),
            recipeId: item.recipeId,
            weekStartIso,
            plannedDateIso: targetDateIso,
            mealSlot: targetDateIso ? (item.mealSlot === 'POOL' ? 'DINNER' : item.mealSlot) : 'POOL',
            plannedServings: item.servings,
            leftoverServings: 0,
            status: 'PLANNED'
          }));
        const mealPlanItems = [...prev.mealPlanItems, ...added];
        const weekMeals = mealPlanItems.filter((m) => m.weekStartIso === weekStartIso);
        const otherGroceries = prev.groceryItems.filter((g) => g.weekStartIso !== weekStartIso);
        const currentWeekGroceries = prev.groceryItems.filter((g) => g.weekStartIso === weekStartIso);
        const rebuilt = consolidatePalengkeList(
          weekStartIso,
          weekMeals,
          recipesById,
          currentWeekGroceries
        );
        return {
          ...prev,
          weeklyCookGoal: tpl.weeklyCookGoal,
          mealPlanItems,
          groceryItems: [...otherGroceries, ...rebuilt]
        };
      });
      showToast('Template applied & Palengke list updated');
    },
    [recipesById, showToast]
  );

  const createMealPlanTemplate = useCallback(
    (
      name: string,
      description: string,
      weeklyCookGoal: number,
      items: MealPlanTemplateItem[]
    ) => {
      const tpl: MealPlanTemplate = {
        id: uid('tpl'),
        name: name.trim(),
        description: description.trim() || 'Custom Filipino weekly rotation',
        weeklyCookGoal: Math.max(1, weeklyCookGoal),
        items
      };
      setState((prev) => ({
        ...prev,
        mealPlanTemplates: [tpl, ...prev.mealPlanTemplates]
      }));
      showToast(`Saved template "${tpl.name}"`);
    },
    [showToast]
  );

  const deleteMealPlanTemplate = useCallback(
    (templateId: string) => {
      setState((prev) => ({
        ...prev,
        mealPlanTemplates: prev.mealPlanTemplates.filter((t) => t.id !== templateId)
      }));
      showToast('Template deleted');
    },
    [showToast]
  );

  const saveWeekAsTemplate = useCallback(
    (weekStartIso: string, name: string, description: string) => {
      setState((prev) => {
        const weekItems = prev.mealPlanItems.filter((m) => m.weekStartIso === weekStartIso);
        if (weekItems.length === 0) return prev;
        const tpl: MealPlanTemplate = {
          id: uid('tpl'),
          name: name.trim(),
          description: description.trim() || 'Saved from weekly meal plan',
          weeklyCookGoal: prev.weeklyCookGoal,
          items: weekItems.map((m) => ({
            recipeId: m.recipeId,
            mealSlot: m.mealSlot,
            servings: m.plannedServings
          }))
        };
        return {
          ...prev,
          mealPlanTemplates: [tpl, ...prev.mealPlanTemplates]
        };
      });
      showToast(`Saved "${name.trim()}" template`);
    },
    [showToast]
  );

  const rebuildPalengkeList = useCallback(
    (weekStartIso: string): number => {
      let count = 0;
      setState((prev) => {
        const weekMeals = prev.mealPlanItems.filter((m) => m.weekStartIso === weekStartIso);
        const otherGroceries = prev.groceryItems.filter((g) => g.weekStartIso !== weekStartIso);
        const currentWeekGroceries = prev.groceryItems.filter((g) => g.weekStartIso === weekStartIso);
        const rebuilt = consolidatePalengkeList(
          weekStartIso,
          weekMeals,
          recipesById,
          currentWeekGroceries
        );
        count = rebuilt.length;
        return {
          ...prev,
          groceryItems: [...otherGroceries, ...rebuilt]
        };
      });
      showToast('Palengke list synced from Meal Plan');
      return count;
    },
    [recipesById, showToast]
  );

  const toggleGroceryItem = useCallback((itemId: string) => {
    setState((prev) => ({
      ...prev,
      groceryItems: prev.groceryItems.map((g) =>
        g.id === itemId ? { ...g, isChecked: !g.isChecked } : g
      )
    }));
  }, []);

  const addManualGroceryItem = useCallback(
    (
      weekStartIso: string,
      name: string,
      quantity: number,
      unit: string,
      category: PalengkeCategory
    ) => {
      const item: GroceryItem = {
        id: uid('groc'),
        weekStartIso,
        name: name.trim(),
        totalQuantity: Math.max(0.1, quantity),
        unit: unit.trim(),
        palengkeCategory: category,
        isChecked: false,
        isManualItem: true,
        sourceRecipeIds: []
      };
      setState((prev) => ({
        ...prev,
        groceryItems: [...prev.groceryItems, item]
      }));
      showToast(`Added ${item.name} to Palengke list`);
    },
    [showToast]
  );

  const updateGroceryItem = useCallback(
    (
      itemId: string,
      name: string,
      quantity: number,
      unit: string,
      category: PalengkeCategory
    ) => {
      setState((prev) => ({
        ...prev,
        groceryItems: prev.groceryItems.map((g) =>
          g.id === itemId
            ? {
                ...g,
                name: name.trim(),
                totalQuantity: Math.max(0.1, quantity),
                unit: unit.trim(),
                palengkeCategory: category
              }
            : g
        )
      }));
    },
    []
  );

  const deleteGroceryItem = useCallback((itemId: string) => {
    setState((prev) => ({
      ...prev,
      groceryItems: prev.groceryItems.filter((g) => g.id !== itemId)
    }));
  }, []);

  const clearCheckedGroceryItems = useCallback(
    (weekStartIso: string) => {
      setState((prev) => ({
        ...prev,
        groceryItems: prev.groceryItems.filter(
          (g) => !(g.weekStartIso === weekStartIso && g.isChecked)
        )
      }));
      showToast('Cleared checked basket items');
    },
    [showToast]
  );

  const applyPalengkeTemplate = useCallback(
    (templateId: string, weekStartIso: string): number => {
      let addedCount = 0;
      setState((prev) => {
        const tpl = prev.palengkeTemplates.find((t) => t.id === templateId);
        if (!tpl) return prev;
        const newItems: GroceryItem[] = tpl.items.map((item) => ({
          id: uid('groc'),
          weekStartIso,
          name: item.name,
          totalQuantity: item.quantity,
          unit: item.unit,
          palengkeCategory: item.palengkeCategory,
          isChecked: false,
          isManualItem: true,
          sourceRecipeIds: []
        }));
        addedCount = newItems.length;
        return {
          ...prev,
          groceryItems: [...prev.groceryItems, ...newItems]
        };
      });
      showToast('Added Palengke template items');
      return addedCount;
    },
    [showToast]
  );

  const createPalengkeTemplate = useCallback(
    (name: string, description: string, items: PalengkeTemplateItem[]) => {
      const tpl: PalengkeTemplate = {
        id: uid('ptpl'),
        name: name.trim(),
        description: description.trim() || 'Custom Palengke staple pack',
        items
      };
      setState((prev) => ({
        ...prev,
        palengkeTemplates: [tpl, ...prev.palengkeTemplates]
      }));
      showToast(`Saved Palengke template "${tpl.name}"`);
    },
    [showToast]
  );

  const saveGroceryListAsTemplate = useCallback(
    (weekStartIso: string, name: string, description: string) => {
      setState((prev) => {
        const weekItems = prev.groceryItems.filter((g) => g.weekStartIso === weekStartIso);
        if (weekItems.length === 0) return prev;
        const tpl: PalengkeTemplate = {
          id: uid('ptpl'),
          name: name.trim(),
          description: description.trim() || 'Saved from current Palengke list',
          items: weekItems.map((g) => ({
            name: g.name,
            quantity: g.totalQuantity,
            unit: g.unit,
            palengkeCategory: g.palengkeCategory
          }))
        };
        return {
          ...prev,
          palengkeTemplates: [tpl, ...prev.palengkeTemplates]
        };
      });
      showToast(`Saved "${name.trim()}"`);
    },
    [showToast]
  );

  const deletePalengkeTemplate = useCallback(
    (templateId: string) => {
      setState((prev) => ({
        ...prev,
        palengkeTemplates: prev.palengkeTemplates.filter((t) => t.id !== templateId)
      }));
      showToast('Palengke template deleted');
    },
    [showToast]
  );

  const saveNote = useCallback(
    (input: {
      recipeId: string | null;
      title: string;
      body: string;
      noteType: NoteType;
      checklistLines: string[];
      isPinned: boolean;
    }) => {
      const note: RecipeNote = {
        id: uid('note'),
        recipeId: input.recipeId,
        title: input.title.trim() || 'Kitchen Note',
        body: input.body.trim(),
        noteType: input.noteType,
        checklist: input.checklistLines
          .map((line) => line.trim())
          .filter(Boolean)
          .map((text) => ({ text, isChecked: false })),
        isPinned: input.isPinned,
        updatedAtEpochMs: Date.now()
      };
      setState((prev) => ({ ...prev, notes: [note, ...prev.notes] }));
      showToast('Kusina note saved');
    },
    [showToast]
  );

  const toggleNotePin = useCallback((noteId: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === noteId ? { ...n, isPinned: !n.isPinned } : n))
    }));
  }, []);

  const toggleNoteChecklistItem = useCallback((noteId: string, index: number) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => {
        if (n.id !== noteId) return n;
        const checklist = n.checklist.map((item, idx) =>
          idx === index ? { ...item, isChecked: !item.isChecked } : item
        );
        return { ...n, checklist };
      })
    }));
  }, []);

  const deleteNote = useCallback(
    (noteId: string) => {
      setState((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== noteId)
      }));
      showToast('Note deleted');
    },
    [showToast]
  );

  const startTimer = useCallback(
    (input: {
      label: string;
      timerKind: TimerKind;
      durationSeconds: number;
      recipeId?: string | null;
      stepNumber?: number | null;
    }) => {
      const durationMillis = Math.max(1000, Math.round(input.durationSeconds * 1000));
      const now = Date.now();
      const timer: CookingTimer = {
        id: uid('tmr'),
        recipeId: input.recipeId ?? null,
        stepNumber: input.stepNumber ?? null,
        label: input.label.trim() || 'Kitchen Timer',
        timerKind: input.timerKind,
        durationMillis,
        triggerAtEpochMs: now + durationMillis,
        remainingMillis: durationMillis,
        state: 'RUNNING'
      };
      setState((prev) => ({ ...prev, timers: [timer, ...prev.timers] }));
      showToast(`Timer started: ${timer.label}`);
    },
    [showToast]
  );

  const pauseTimer = useCallback((timerId: string) => {
    const now = Date.now();
    setState((prev) => ({
      ...prev,
      timers: prev.timers.map((t) =>
        t.id === timerId && t.state === 'RUNNING'
          ? {
              ...t,
              state: 'PAUSED',
              remainingMillis: Math.max(0, t.triggerAtEpochMs - now)
            }
          : t
      )
    }));
  }, []);

  const resumeTimer = useCallback((timerId: string) => {
    const now = Date.now();
    setState((prev) => ({
      ...prev,
      timers: prev.timers.map((t) =>
        t.id === timerId && t.state === 'PAUSED'
          ? {
              ...t,
              state: 'RUNNING',
              triggerAtEpochMs: now + Math.max(1000, t.remainingMillis)
            }
          : t
      )
    }));
  }, []);

  const boostTimerFiveMinutes = useCallback((timerId: string) => {
    const extra = 5 * 60 * 1000;
    const now = Date.now();
    setState((prev) => ({
      ...prev,
      timers: prev.timers.map((t) => {
        if (t.id !== timerId) return t;
        if (t.state === 'RUNNING') {
          return {
            ...t,
            durationMillis: t.durationMillis + extra,
            triggerAtEpochMs: t.triggerAtEpochMs + extra
          };
        }
        if (t.state === 'PAUSED') {
          return {
            ...t,
            durationMillis: t.durationMillis + extra,
            remainingMillis: t.remainingMillis + extra
          };
        }
        return {
          ...t,
          state: 'RUNNING',
          durationMillis: extra,
          remainingMillis: extra,
          triggerAtEpochMs: now + extra
        };
      })
    }));
  }, []);

  const deleteTimer = useCallback((timerId: string) => {
    setState((prev) => ({
      ...prev,
      timers: prev.timers.filter((t) => t.id !== timerId)
    }));
  }, []);

  const clearCompletedTimers = useCallback(() => {
    stopTimerChime();
    setState((prev) => ({
      ...prev,
      timers: prev.timers.filter((t) => t.state !== 'COMPLETED')
    }));
  }, [stopTimerChime]);

  const resetDemoData = useCallback(() => {
    stopTimerChime();
    const fresh = createInitialDemoState(recipesRef.current);
    setState(fresh);
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
    showToast('Demo data reset to defaults');
  }, [stopTimerChime, showToast]);

  const value: DemoStoreContextValue = {
    recipes,
    recipesById,
    loading,
    error,
    state,
    ringingTimerLabels,
    stopTimerChime,
    toggleFavorite,
    setWeeklyCookGoal,
    addRecipeToPlan,
    adjustMealServings,
    adjustMealLeftovers,
    removeMealPlanItem,
    rescheduleMealItem,
    markMealCooked,
    applyMealPlanTemplate,
    createMealPlanTemplate,
    deleteMealPlanTemplate,
    saveWeekAsTemplate,
    rebuildPalengkeList,
    toggleGroceryItem,
    addManualGroceryItem,
    updateGroceryItem,
    deleteGroceryItem,
    clearCheckedGroceryItems,
    applyPalengkeTemplate,
    createPalengkeTemplate,
    saveGroceryListAsTemplate,
    deletePalengkeTemplate,
    saveNote,
    toggleNotePin,
    toggleNoteChecklistItem,
    deleteNote,
    startTimer,
    pauseTimer,
    resumeTimer,
    boostTimerFiveMinutes,
    deleteTimer,
    clearCompletedTimers,
    resetDemoData,
    toastMessage,
    showToast
  };

  return <DemoStoreContext.Provider value={value}>{children}</DemoStoreContext.Provider>;
};

export function useDemoStore(): DemoStoreContextValue {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) throw new Error('useDemoStore must be used inside DemoStoreProvider');
  return ctx;
}
