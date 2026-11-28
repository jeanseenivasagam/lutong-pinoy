import {
  GroceryItem,
  MealPlanItem,
  PALENGKE_META,
  PalengkeCategory,
  Recipe,
  RecipeIngredient
} from '../types/models';
import { formatQuantity } from './formatters';

const INVARIANT_S_WORDS = new Set([
  'patis', 'bangus', 'kamatis', 'sibuyas', 'bigas', 'gatas', 'calamansi',
  'tawas', 'atas', 'peas', 'oats', 'molasses', 'lemongrass', 'watercress',
  'asparagus', 'hummus', 'couscous', 'noodles', 'flakes', 'crumbs', 'greens',
  'beans', 'sprouts', 'seeds', 'chips', 'strips', 'wings', 'ribs', 'tails'
]);

export function scaleIngredients(
  ingredients: RecipeIngredient[],
  defaultServings: number,
  targetServings: number
): RecipeIngredient[] {
  if (defaultServings <= 0 || targetServings <= 0 || defaultServings === targetServings) {
    return ingredients;
  }
  const factor = targetServings / defaultServings;
  return ingredients.map((item) => ({
    ...item,
    quantity: item.quantity * factor
  }));
}

function singularizeWord(word: string): string {
  if (word.length <= 3 || INVARIANT_S_WORDS.has(word)) return word;
  if (word.endsWith('leaves')) return word.slice(0, -6) + 'leaf';
  if (word.endsWith('halves')) return word.slice(0, -6) + 'half';
  if (word.endsWith('berries')) return word.slice(0, -3) + 'y';
  if (word.endsWith('chilies')) return 'chili';
  if (word.endsWith('chiles')) return 'chile';
  if (word.endsWith('tomatoes') || word.endsWith('potatoes')) return word.slice(0, -2);
  if (word.endsWith('cloves')) return 'clove';
  if (word.endsWith('ss') || word.endsWith('us') || word.endsWith('is')) return word;
  if (word.endsWith('s')) return word.slice(0, -1);
  return word;
}

function normalizeIngredientName(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!cleaned) return cleaned;
  const words = cleaned.split(' ');
  words[words.length - 1] = singularizeWord(words[words.length - 1]);
  return words.join(' ');
}

export function normalizeUnit(raw: string): string {
  switch (raw.trim().toLowerCase()) {
    case 'tablespoon':
    case 'tablespoons':
    case 'tbs':
    case 'tbsp':
      return 'tbsp';
    case 'teaspoon':
    case 'teaspoons':
    case 'tsp':
      return 'tsp';
    case 'cup':
    case 'cups':
      return 'cup';
    case 'clove':
    case 'cloves':
      return 'cloves';
    case 'pc':
    case 'pcs':
    case 'piece':
    case 'pieces':
      return 'pcs';
    case 'stalk':
    case 'stalks':
      return 'stalks';
    case 'bunch':
    case 'bunches':
      return 'bunch';
    case 'can':
    case 'cans':
      return 'can';
    case 'pack':
    case 'packs':
      return 'pack';
    case 'g':
    case 'gram':
    case 'grams':
      return 'g';
    default:
      return raw.trim().toLowerCase();
  }
}

export function consolidatePalengkeList(
  weekStartIso: string,
  weekPlanItems: MealPlanItem[],
  recipesById: Map<string, Recipe>,
  existingItems: GroceryItem[] = []
): GroceryItem[] {
  const checkedKeys = new Set(
    existingItems
      .filter((item) => item.isChecked && !item.isManualItem)
      .map((item) => `${normalizeIngredientName(item.name)}|${normalizeUnit(item.unit)}`)
  );

  const buckets = new Map<
    string,
    {
      name: string;
      totalQuantity: number;
      unit: string;
      palengkeCategory: PalengkeCategory;
      sourceRecipeIds: Set<string>;
    }
  >();

  for (const meal of weekPlanItems) {
    if (meal.status === 'SKIPPED') continue;
    const recipe = recipesById.get(meal.recipeId);
    if (!recipe) continue;

    const scaled = scaleIngredients(
      recipe.ingredients,
      recipe.defaultServings,
      meal.plannedServings
    );

    for (const ing of scaled) {
      const normName = normalizeIngredientName(ing.name);
      if (normName === 'water' || normName === 'ice water') continue;
      const normUnit = normalizeUnit(ing.unit);
      const key = `${normName}|${normUnit}`;
      const existing = buckets.get(key);
      if (!existing) {
        buckets.set(key, {
          name: ing.name.trim(),
          totalQuantity: ing.quantity,
          unit: normUnit,
          palengkeCategory: ing.palengkeCategory,
          sourceRecipeIds: new Set([recipe.id])
        });
      } else {
        existing.totalQuantity += ing.quantity;
        existing.sourceRecipeIds.add(recipe.id);
      }
    }
  }

  const generated: GroceryItem[] = Array.from(buckets.entries()).map(([key, bucket]) => ({
    id: `auto_${weekStartIso}_${key}`,
    weekStartIso,
    name: bucket.name,
    totalQuantity: bucket.totalQuantity,
    unit: bucket.unit,
    palengkeCategory: bucket.palengkeCategory,
    isChecked: checkedKeys.has(key),
    isManualItem: false,
    sourceRecipeIds: Array.from(bucket.sourceRecipeIds)
  }));

  const manualItems = existingItems.filter((item) => item.isManualItem);

  return [...generated, ...manualItems].sort((a, b) => {
    const orderDiff =
      PALENGKE_META[a.palengkeCategory].sortOrder - PALENGKE_META[b.palengkeCategory].sortOrder;
    if (orderDiff !== 0) return orderDiff;
    return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  });
}

export function formatIngredientLine(ing: RecipeIngredient): string {
  const qty = formatQuantity(ing.quantity);
  const unit = ing.unit.trim();
  const lead = [qty, unit].filter(Boolean).join(' ');
  const note = ing.prepNote.trim() ? ` (${ing.prepNote.trim()})` : '';
  return lead ? `${lead} ${ing.name}${note}` : `${ing.name}${note}`;
}

export function buildRecipeShareText(
  recipe: Recipe,
  scaledIngredients: RecipeIngredient[]
): string {
  const lines: string[] = [
    recipe.title.trim(),
    '',
    recipe.description.trim().replace(/\s+/g, ' '),
    '',
    'Ingredients:'
  ];
  for (const ing of scaledIngredients) {
    lines.push(`• ${formatIngredientLine(ing)}`);
  }
  return lines.join('\n');
}
