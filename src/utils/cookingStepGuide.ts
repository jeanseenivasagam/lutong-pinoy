import { RecipeIngredient, RecipeStep } from '../types/models';

export type CookingTechnique =
  | 'PREP'
  | 'MARINATE'
  | 'SAUTE'
  | 'BOIL_SIMMER'
  | 'BRAISE'
  | 'FRY'
  | 'GRILL'
  | 'STEAM'
  | 'BAKE'
  | 'MIX_CHILL'
  | 'SERVE';

export interface TechniqueMeta {
  tagalogLabel: string;
  englishLabel: string;
}

export const TECHNIQUE_META: Record<CookingTechnique, TechniqueMeta> = {
  PREP: { tagalogLabel: 'Hiwa at Handa', englishLabel: 'Prep & Chop' },
  MARINATE: { tagalogLabel: 'Babad', englishLabel: 'Marinate' },
  SAUTE: { tagalogLabel: 'Gisa', englishLabel: 'Sauté & Aromatics' },
  BOIL_SIMMER: { tagalogLabel: 'Pakulo', englishLabel: 'Boil & Simmer' },
  BRAISE: { tagalogLabel: 'Palambutin', englishLabel: 'Slow Braise' },
  FRY: { tagalogLabel: 'Prito', englishLabel: 'Fry & Sear' },
  GRILL: { tagalogLabel: 'Ihaw', englishLabel: 'Grill & Char' },
  STEAM: { tagalogLabel: 'Pasingaw', englishLabel: 'Steam' },
  BAKE: { tagalogLabel: 'Hurno', englishLabel: 'Bake' },
  MIX_CHILL: { tagalogLabel: 'Halo at Palamig', englishLabel: 'Mix & Chill' },
  SERVE: { tagalogLabel: 'Ihain', englishLabel: 'Plate & Serve' }
};

export interface HeatLevel {
  flames: 0 | 1 | 2 | 3;
  label: string;
}

export interface StepVisualGuide {
  technique: CookingTechnique;
  heatLevel: HeatLevel;
  keyIngredients: RecipeIngredient[];
  stepUtensils: string[];
  visualCue: string;
}

const containsAny = (text: string, ...needles: string[]) =>
  needles.some((needle) => text.includes(needle));

function detectTechnique(titleLower: string, fullLower: string): CookingTechnique {
  if (containsAny(titleLower, 'marinat', 'babad', 'brine', 'cure')) return 'MARINATE';
  if (
    containsAny(titleLower, 'serve', 'plate', 'garnish', 'assemble', 'finish') &&
    !containsAny(fullLower, 'simmer', 'boil', 'fry', 'saute', 'sauté')
  ) {
    return 'SERVE';
  }
  if (containsAny(titleLower, 'grill', 'ihaw', 'char', 'broil', 'roast over')) return 'GRILL';
  if (containsAny(titleLower, 'steam', 'pasingaw')) return 'STEAM';
  if (containsAny(titleLower, 'bake', 'oven', 'preheat')) return 'BAKE';
  if (containsAny(titleLower, 'gisa', 'saute', 'sauté', 'aromatics', 'stir-fry', 'stir fry'))
    return 'SAUTE';
  if (containsAny(titleLower, 'fry', 'prito', 'sear', 'brown', 'crisp')) return 'FRY';
  if (containsAny(titleLower, 'brais', 'simmer tender', 'reduce', 'glaze', 'stew')) return 'BRAISE';
  if (containsAny(titleLower, 'boil', 'simmer', 'broth', 'stock', 'blanch', 'poach'))
    return 'BOIL_SIMMER';
  if (
    containsAny(titleLower, 'chill', 'freeze', 'cool', 'mix', 'whisk', 'blend', 'combine', 'batter')
  ) {
    return 'MIX_CHILL';
  }
  if (containsAny(titleLower, 'prep', 'chop', 'slice', 'dice', 'wash', 'rinse', 'soak', 'clean'))
    return 'PREP';

  if (containsAny(fullLower, 'marinate', 'marinating', 'babad', 'soak overnight')) return 'MARINATE';
  if (containsAny(fullLower, 'grill', 'charcoal', 'ihaw', 'broil', 'char the skin')) return 'GRILL';
  if (containsAny(fullLower, 'steamer', 'steam for', 'steam until', 'pasingaw')) return 'STEAM';
  if (containsAny(fullLower, 'preheat oven', 'bake for', 'bake until', 'in the oven')) return 'BAKE';
  if (
    containsAny(
      fullLower,
      'deep-fry',
      'deep fry',
      'pan-fry',
      'pan fry',
      'fry until',
      'sear ',
      'golden brown and crispy',
      'crispy skin'
    )
  ) {
    return 'FRY';
  }
  if (
    containsAny(
      fullLower,
      'saute',
      'sauté',
      'gisa',
      'stir-fry',
      'stir fry',
      'sweat the onions',
      'until fragrant'
    )
  ) {
    return 'SAUTE';
  }
  if (
    containsAny(
      fullLower,
      'braise',
      'fork-tender',
      'fork tender',
      'reduce the sauce',
      'thickens into a glaze'
    )
  ) {
    return 'BRAISE';
  }
  if (
    containsAny(fullLower, 'bring to a boil', 'rolling boil', 'simmer', 'skim the scum', 'broth')
  ) {
    return 'BOIL_SIMMER';
  }
  if (containsAny(fullLower, 'refrigerate', 'chill ', 'freeze', 'whisk together', 'mix thoroughly'))
    return 'MIX_CHILL';
  if (containsAny(fullLower, 'serve hot', 'serve warm', 'serve with', 'garnish with', 'top with'))
    return 'SERVE';
  return 'PREP';
}

function detectHeatLevel(fullLower: string, technique: CookingTechnique): HeatLevel {
  if (
    containsAny(
      fullLower,
      'remove from heat',
      'off the heat',
      'turn off the heat',
      'no heat',
      'refrigerate',
      'chill for',
      'chill until'
    ) &&
    !containsAny(fullLower, 'low heat', 'medium heat', 'high heat', 'boil', 'fry')
  ) {
    return { flames: 0, label: 'No Heat' };
  }
  if (
    containsAny(
      fullLower,
      'low heat',
      'lowest heat',
      'very low',
      'gentle simmer',
      'barely bubbling',
      'medium-low',
      'medium low'
    )
  ) {
    return { flames: 1, label: 'Low Heat' };
  }
  if (
    containsAny(
      fullLower,
      'high heat',
      'medium-high',
      'medium high',
      'rolling boil',
      'smoking hot',
      'very hot oil',
      'hot charcoal',
      'direct flame'
    )
  ) {
    return { flames: 3, label: 'High Heat' };
  }
  if (containsAny(fullLower, 'medium heat', 'moderate heat', '350°f', '350f', '180°c', '180c')) {
    return { flames: 2, label: 'Medium Heat' };
  }

  switch (technique) {
    case 'PREP':
    case 'MARINATE':
    case 'MIX_CHILL':
    case 'SERVE':
      return { flames: 0, label: 'No Heat' };
    case 'BRAISE':
      return { flames: 1, label: 'Low Heat' };
    case 'FRY':
    case 'GRILL':
      return { flames: 3, label: 'High Heat' };
    default:
      return { flames: 2, label: 'Medium Heat' };
  }
}

const STOP_WORDS = new Set([
  'fresh', 'large', 'small', 'medium', 'whole', 'ground', 'sliced', 'chopped',
  'minced', 'diced', 'crushed', 'grated', 'peeled', 'boneless', 'skinless',
  'optional', 'warm', 'cold', 'hot', 'water', 'with', 'into', 'from', 'plus',
  'taste', 'divided', 'lean', 'ripe', 'young', 'dried', 'sweet', 'dark', 'light',
  'white', 'brown', 'yellow', 'red', 'green', 'black', 'cooking', 'vegetable'
]);

function extractStepIngredients(
  fullLower: string,
  scaledIngredients: RecipeIngredient[]
): RecipeIngredient[] {
  const matched = scaledIngredients.filter((ing) => {
    const cleanName = ing.name
      .toLowerCase()
      .replace(/[()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleanName && fullLower.includes(cleanName)) return true;

    const tokens = cleanName
      .split(/[\s,/&-]+/)
      .filter((t) => t.length >= 4 && !STOP_WORDS.has(t));
    return tokens.some((tok) => {
      const stem = tok.endsWith('s') && tok.length > 4 ? tok.slice(0, -1) : tok;
      return fullLower.includes(tok) || fullLower.includes(stem);
    });
  });

  return matched.slice(0, 8);
}

function extractStepUtensils(
  fullLower: string,
  technique: CookingTechnique,
  recipeUtensils: string[]
): string[] {
  const matched = recipeUtensils.filter((u) => {
    const words = u.toLowerCase().split(/\s+/).filter((w) => w.length >= 3);
    return words.some((w) => fullLower.includes(w));
  });
  if (matched.length > 0) return matched.slice(0, 3);
  if (technique === 'MARINATE' && fullLower.includes('bowl')) return ['Mixing bowl'];
  return recipeUtensils.slice(0, 2);
}

function extractVisualCue(instruction: string, technique: CookingTechnique): string {
  const untilMatch = instruction.match(/until\s+([^.;]+)/i);
  if (untilMatch && untilMatch[1]) {
    const phrase = untilMatch[1].trim();
    return `Look for: ${phrase.charAt(0).toUpperCase()}${phrase.slice(1)}.`;
  }

  switch (technique) {
    case 'MARINATE':
      return 'Every piece is evenly coated in the marinade before resting.';
    case 'SAUTE':
      return 'Aromatics turn fragrant and onions soften without scorching.';
    case 'BOIL_SIMMER':
      return 'Steady gentle bubbles around the edges and clear, savory broth.';
    case 'BRAISE':
      return 'Meat turns fork-tender and the sauce reduces into a glossy glaze.';
    case 'FRY':
      return 'Even golden-brown crust with crisp edges; drain well on paper towels.';
    case 'GRILL':
      return 'Light smoky char marks and juices running clear.';
    case 'STEAM':
      return 'Steamer stays tightly covered until cooked through and tender.';
    case 'BAKE':
      return 'Top turns golden and a toothpick inserted in the center comes out clean.';
    case 'MIX_CHILL':
      return 'Mixture is smooth, evenly blended, and well chilled before serving.';
    case 'SERVE':
      return 'Taste for salt, acidity, or heat, then plate warm with fresh garnishes.';
    default:
      return 'Ingredients are evenly cut so everything cooks at the same pace.';
  }
}

export function analyzeCookingStep(
  step: RecipeStep,
  scaledIngredients: RecipeIngredient[],
  recipeUtensils: string[]
): StepVisualGuide {
  const combined = `${step.title}. ${step.instruction}`;
  const lower = combined.toLowerCase();
  const titleLower = step.title.toLowerCase();

  const technique = detectTechnique(titleLower, lower);
  const heatLevel = detectHeatLevel(lower, technique);
  const keyIngredients = extractStepIngredients(lower, scaledIngredients);
  const stepUtensils = extractStepUtensils(lower, technique, recipeUtensils);
  const visualCue = extractVisualCue(step.instruction, technique);

  return { technique, heatLevel, keyIngredients, stepUtensils, visualCue };
}
