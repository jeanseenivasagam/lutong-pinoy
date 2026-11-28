export type Course = 'BREAKFAST' | 'LUNCH_DINNER' | 'MERIENDA' | 'DESSERT';
export type Region = 'NATIONAL' | 'LUZON' | 'VISAYAS' | 'MINDANAO';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type BudgetTier = 'TIPID' | 'EVERYDAY' | 'HANDAAN';
export type PalengkeCategory =
  | 'KARNE_ISDA'
  | 'GULAY'
  | 'BIGAS_NOODLES'
  | 'PAMPALASA'
  | 'PANTRY'
  | 'BAKING_SWEETS';
export type MealSlot = 'POOL' | 'BREAKFAST' | 'LUNCH' | 'MERIENDA' | 'DINNER';
export type MealPlanStatus = 'PLANNED' | 'PREPPED' | 'COOKED' | 'LEFTOVER' | 'SKIPPED';
export type NoteType = 'TWEAK' | 'FAMILY_PREF' | 'PREP_CHECKLIST' | 'REMINDER';
export type TimerKind = 'MARINATE' | 'PREP' | 'SIMMER' | 'COOK' | 'MEAL_REMINDER';
export type TimerState = 'RUNNING' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';

export const COURSE_LABELS: Record<Course, string> = {
  BREAKFAST: 'Breakfast',
  LUNCH_DINNER: 'Lunch & Dinner',
  MERIENDA: 'Merienda',
  DESSERT: 'Desserts'
};

export const REGION_LABELS: Record<Region, string> = {
  NATIONAL: 'Nationwide',
  LUZON: 'Luzon',
  VISAYAS: 'Visayas',
  MINDANAO: 'Mindanao'
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Showstopper'
};

export const BUDGET_LABELS: Record<BudgetTier, string> = {
  TIPID: 'Tipid',
  EVERYDAY: 'Everyday',
  HANDAAN: 'Handaan'
};

export const PALENGKE_META: Record<PalengkeCategory, { label: string; sortOrder: number }> = {
  KARNE_ISDA: { label: 'Karne & Isda (Meat & Seafood)', sortOrder: 0 },
  GULAY: { label: 'Gulay & Prutas (Produce)', sortOrder: 1 },
  BIGAS_NOODLES: { label: 'Bigas & Noodles', sortOrder: 2 },
  PAMPALASA: { label: 'Pampalasa & Sawsawan', sortOrder: 3 },
  PANTRY: { label: 'Pantry & De-Lata', sortOrder: 4 },
  BAKING_SWEETS: { label: 'Kakanin & Sweets', sortOrder: 5 }
};

export const MEAL_SLOT_LABELS: Record<MealSlot, string> = {
  POOL: 'Weekly Pool',
  BREAKFAST: 'Almusal',
  LUNCH: 'Tanghalian',
  MERIENDA: 'Merienda',
  DINNER: 'Hapunan'
};

export const NOTE_TYPE_LABELS: Record<NoteType, string> = {
  TWEAK: 'Recipe Tweak',
  FAMILY_PREF: 'Family Taste',
  PREP_CHECKLIST: 'Prep Checklist',
  REMINDER: 'Kitchen Reminder'
};

export const TIMER_KIND_LABELS: Record<TimerKind, string> = {
  MARINATE: 'Marinate',
  PREP: 'Prep',
  SIMMER: 'Simmer',
  COOK: 'Cook',
  MEAL_REMINDER: 'Meal Reminder'
};

export interface NutritionFacts {
  caloriesKcal: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  sodiumMg: number;
  fiberGrams: number;
}

export interface RecipeIngredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  prepNote: string;
  palengkeCategory: PalengkeCategory;
  isOptional: boolean;
}

export interface RecipeStep {
  stepNumber: number;
  title: string;
  instruction: string;
  suggestedTimerSeconds: number | null;
  timerLabel: string | null;
  tipNote: string | null;
}

export interface Recipe {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  course: Course;
  region: Region;
  difficulty: Difficulty;
  budgetTier: BudgetTier;
  prepMinutes: number;
  cookMinutes: number;
  defaultServings: number;
  utensils: string[];
  imageAsset: string;
  nutrition: NutritionFacts;
  dietaryTags: string[];
  isBatchPrepFriendly: boolean;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
}

export interface MealPlanItem {
  id: string;
  recipeId: string;
  weekStartIso: string;
  plannedDateIso: string | null; // null = Flexible Weekly Pool
  mealSlot: MealSlot;
  plannedServings: number;
  leftoverServings: number;
  status: MealPlanStatus;
}

export interface MealPlanTemplateItem {
  recipeId: string;
  mealSlot: MealSlot;
  servings: number;
}

export interface MealPlanTemplate {
  id: string;
  name: string;
  description: string;
  weeklyCookGoal: number;
  items: MealPlanTemplateItem[];
}

export interface GroceryItem {
  id: string;
  weekStartIso: string;
  name: string;
  totalQuantity: number;
  unit: string;
  palengkeCategory: PalengkeCategory;
  isChecked: boolean;
  isManualItem: boolean;
  sourceRecipeIds: string[];
}

export interface PalengkeTemplateItem {
  name: string;
  quantity: number;
  unit: string;
  palengkeCategory: PalengkeCategory;
}

export interface PalengkeTemplate {
  id: string;
  name: string;
  description: string;
  items: PalengkeTemplateItem[];
}

export interface NoteChecklistItem {
  text: string;
  isChecked: boolean;
}

export interface RecipeNote {
  id: string;
  recipeId: string | null;
  title: string;
  body: string;
  noteType: NoteType;
  checklist: NoteChecklistItem[];
  isPinned: boolean;
  updatedAtEpochMs: number;
}

export interface CookingTimer {
  id: string;
  recipeId: string | null;
  stepNumber: number | null;
  label: string;
  timerKind: TimerKind;
  durationMillis: number;
  triggerAtEpochMs: number;
  remainingMillis: number;
  state: TimerState;
}

export interface DemoPersistedState {
  version: number;
  favoriteIds: string[];
  weeklyCookGoal: number;
  mealPlanItems: MealPlanItem[];
  mealPlanTemplates: MealPlanTemplate[];
  groceryItems: GroceryItem[];
  palengkeTemplates: PalengkeTemplate[];
  notes: RecipeNote[];
  timers: CookingTimer[];
}

export type AppScreen =
  | { name: 'home' }
  | { name: 'discover'; initialQuery?: string }
  | { name: 'planner' }
  | { name: 'palengke' }
  | { name: 'notes' }
  | { name: 'timers' }
  | { name: 'recipeDetail'; recipeId: string }
  | { name: 'cookingMode'; recipeId: string; servings: number };

export interface DevicePreset {
  id: string;
  name: string;
  category: 'phone' | 'tablet' | 'foldable';
  width: number;
  height: number;
  bezelRadius: number;
  screenRadius: number;
  cameraStyle: 'punch-hole' | 'pill' | 'bezel-dot';
  foldState?: 'folded' | 'unfolded';
  foldToggleToId?: string;
  hasCenterCrease?: boolean;
  hasHorizontalCrease?: boolean;
}
