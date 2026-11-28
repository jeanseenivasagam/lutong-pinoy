import {
  DemoPersistedState,
  MealPlanTemplate,
  PalengkeTemplate,
  Recipe
} from '../types/models';
import { mondayOfWeek, toIsoDate } from '../utils/formatters';
import { consolidatePalengkeList } from '../utils/kitchenUseCases';

export const STARTER_MEAL_PLAN_TEMPLATES: MealPlanTemplate[] = [
  {
    id: 'tpl_tipid',
    name: 'Tipid Weeknight Rotation',
    description: 'Budget-friendly everyday Filipino ulam that stretches across the workweek.',
    weeklyCookGoal: 4,
    items: [
      { recipeId: 'chicken_adobo', mealSlot: 'POOL', servings: 4 },
      { recipeId: 'ginisang_monggo', mealSlot: 'POOL', servings: 6 },
      { recipeId: 'chicken_tinola', mealSlot: 'POOL', servings: 5 },
      { recipeId: 'tortang_talong', mealSlot: 'POOL', servings: 2 },
      { recipeId: 'pinakbet', mealSlot: 'POOL', servings: 6 }
    ]
  },
  {
    id: 'tpl_batch',
    name: 'Sunday Batch-Prep Ulam',
    description: 'Cook twice on Sunday for heat-and-eat lunches and quick silog mornings.',
    weeklyCookGoal: 5,
    items: [
      { recipeId: 'pork_menudo', mealSlot: 'POOL', servings: 6 },
      { recipeId: 'tapsilog', mealSlot: 'POOL', servings: 4 },
      { recipeId: 'lumpiang_shanghai', mealSlot: 'POOL', servings: 6 },
      { recipeId: 'bicol_express', mealSlot: 'POOL', servings: 5 }
    ]
  },
  {
    id: 'tpl_rainy',
    name: 'Rainy Day Comfort Week',
    description: 'Steaming soups, warm lugaw, and cozy afternoon merienda bowls.',
    weeklyCookGoal: 4,
    items: [
      { recipeId: 'pork_sinigang', mealSlot: 'POOL', servings: 6 },
      { recipeId: 'arroz_caldo', mealSlot: 'POOL', servings: 6 },
      { recipeId: 'beef_bulalo', mealSlot: 'POOL', servings: 4 },
      { recipeId: 'champorado', mealSlot: 'POOL', servings: 4 },
      { recipeId: 'ginataang_bilo_bilo', mealSlot: 'POOL', servings: 6 }
    ]
  }
];

export const STARTER_PALENGKE_TEMPLATES: PalengkeTemplate[] = [
  {
    id: 'ptpl_staples',
    name: 'Weekly Wet Market Staples',
    description: 'Fresh aromatics, eggs, bigas, and everyday cooking essentials for a Filipino kitchen.',
    items: [
      { name: 'Garlic', quantity: 2, unit: 'head', palengkeCategory: 'GULAY' },
      { name: 'Red onion', quantity: 0.5, unit: 'kg', palengkeCategory: 'GULAY' },
      { name: 'Fresh ginger', quantity: 150, unit: 'g', palengkeCategory: 'GULAY' },
      { name: 'Calamansi', quantity: 0.25, unit: 'kg', palengkeCategory: 'GULAY' },
      { name: 'Eggs', quantity: 12, unit: 'pcs', palengkeCategory: 'KARNE_ISDA' },
      { name: 'Jasmine rice (Bigas)', quantity: 5, unit: 'kg', palengkeCategory: 'BIGAS_NOODLES' },
      { name: 'Cooking oil', quantity: 1, unit: 'bottle', palengkeCategory: 'PANTRY' }
    ]
  },
  {
    id: 'ptpl_sawsawan',
    name: 'Pantry & Sawsawan Restock',
    description: 'Core Filipino condiments, aromatics, and dipping sauces to keep the cupboard ready.',
    items: [
      { name: 'Soy sauce (Toyo)', quantity: 1, unit: 'bottle', palengkeCategory: 'PAMPALASA' },
      { name: 'Cane vinegar (Suka)', quantity: 1, unit: 'bottle', palengkeCategory: 'PAMPALASA' },
      { name: 'Fish sauce (Patis)', quantity: 1, unit: 'bottle', palengkeCategory: 'PAMPALASA' },
      { name: 'Oyster sauce', quantity: 1, unit: 'bottle', palengkeCategory: 'PAMPALASA' },
      { name: 'Banana ketchup', quantity: 1, unit: 'bottle', palengkeCategory: 'PAMPALASA' },
      { name: 'Bay leaves (Laurel)', quantity: 1, unit: 'pack', palengkeCategory: 'PAMPALASA' },
      { name: 'Whole black peppercorns', quantity: 1, unit: 'pack', palengkeCategory: 'PAMPALASA' },
      { name: 'Brown sugar', quantity: 0.5, unit: 'kg', palengkeCategory: 'PANTRY' }
    ]
  },
  {
    id: 'ptpl_silog',
    name: 'Silog Breakfast Run',
    description: 'Quick almusal favorites for crispy garlic rice plates and weekend mornings.',
    items: [
      { name: 'Eggs', quantity: 6, unit: 'pcs', palengkeCategory: 'KARNE_ISDA' },
      { name: 'Garlic', quantity: 1, unit: 'head', palengkeCategory: 'GULAY' },
      { name: 'Tomatoes', quantity: 4, unit: 'pcs', palengkeCategory: 'GULAY' },
      { name: 'Pork tocino', quantity: 500, unit: 'g', palengkeCategory: 'KARNE_ISDA' },
      { name: 'Beef tapa', quantity: 500, unit: 'g', palengkeCategory: 'KARNE_ISDA' },
      { name: 'Longganisa', quantity: 1, unit: 'pack', palengkeCategory: 'KARNE_ISDA' },
      { name: 'Spiced vinegar (Sinamak)', quantity: 1, unit: 'bottle', palengkeCategory: 'PAMPALASA' }
    ]
  }
];

export function createInitialDemoState(recipes: Recipe[]): DemoPersistedState {
  const today = new Date();
  const todayIso = toIsoDate(today);
  const weekStartIso = toIsoDate(mondayOfWeek(today));
  const recipesById = new Map(recipes.map((r) => [r.id, r]));

  const mealPlanItems = [
    {
      id: 'seed_meal_1',
      recipeId: 'pork_sinigang',
      weekStartIso,
      plannedDateIso: todayIso,
      mealSlot: 'DINNER' as const,
      plannedServings: 6,
      leftoverServings: 0,
      status: 'PLANNED' as const
    },
    {
      id: 'seed_meal_2',
      recipeId: 'chicken_adobo',
      weekStartIso,
      plannedDateIso: null,
      mealSlot: 'POOL' as const,
      plannedServings: 4,
      leftoverServings: 0,
      status: 'PLANNED' as const
    },
    {
      id: 'seed_meal_3',
      recipeId: 'arroz_caldo',
      weekStartIso,
      plannedDateIso: null,
      mealSlot: 'POOL' as const,
      plannedServings: 6,
      leftoverServings: 0,
      status: 'PLANNED' as const
    },
    {
      id: 'seed_meal_4',
      recipeId: 'beef_bulalo',
      weekStartIso,
      plannedDateIso: null,
      mealSlot: 'POOL' as const,
      plannedServings: 4,
      leftoverServings: 0,
      status: 'PLANNED' as const
    }
  ].filter((m) => recipesById.has(m.recipeId));

  const groceryItems = consolidatePalengkeList(weekStartIso, mealPlanItems, recipesById, []);

  return {
    version: 1,
    favoriteIds: ['chicken_adobo', 'pork_sinigang'],
    weeklyCookGoal: 5,
    mealPlanItems,
    mealPlanTemplates: STARTER_MEAL_PLAN_TEMPLATES.map((t) => ({
      ...t,
      items: [...t.items]
    })),
    groceryItems,
    palengkeTemplates: STARTER_PALENGKE_TEMPLATES.map((t) => ({
      ...t,
      items: [...t.items]
    })),
    notes: [
      {
        id: 'seed_note_1',
        recipeId: 'chicken_adobo',
        title: "Lola's Adobo Ratio",
        body: 'Add 1 tbsp muscovado sugar at the end for a deeper glossy glaze, and let the vinegar boil uncovered for 3 minutes before stirring.',
        noteType: 'TWEAK',
        checklist: [],
        isPinned: true,
        updatedAtEpochMs: Date.now() - 86_400_000
      },
      {
        id: 'seed_note_2',
        recipeId: null,
        title: 'Sunday Morning Palengke Prep',
        body: 'Wash and portion meats right after market run so weeknight cooking stays under 30 minutes.',
        noteType: 'PREP_CHECKLIST',
        checklist: [
          { text: 'Peel & mince 2 heads of garlic for sinangag', isChecked: true },
          { text: 'Marinate chicken adobo batch in airtight container', isChecked: false },
          { text: 'Wash kangkong & trim sitaw stems', isChecked: false }
        ],
        isPinned: false,
        updatedAtEpochMs: Date.now() - 3_600_000
      }
    ],
    timers: []
  };
}
