export type ScreenTab = 'explore' | 'encyclopedia' | 'recommend';

export type FoodCategory = 'all' | 'korean' | 'japanese' | 'western' | 'dessert';

export type ZoneId = 'snack_alley' | 'night_market';

export type MoodId = 'solo' | 'night' | 'spicy' | 'sweet';

export type Rarity = '일반' | '레어' | '슈퍼레어' | '히든';

export interface FoodItem {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  restaurantName: string;
  category: Exclude<FoodCategory, 'all'>;
  zoneId: ZoneId;
  rarity: Rarity;
  description: string;
  recommendDesc: Record<MoodId, string>;
  tags: string[];
  moods: MoodId[];
  matchScore: number;
  hint: string;
  image?: string;
  svgKind?: 'pizza' | 'churros';
  initialCount?: number;
  isCustom?: boolean;
}

export interface ZoneInfo {
  id: ZoneId;
  name: string;
  badgeText: string;
  badgeStyle: 'aqua' | 'warm';
  buttonText: string;
  buttonStyle: 'orange' | 'aqua';
  description: string;
  image: string;
  imageAlt: string;
}

export interface DrawResult {
  food: FoodItem;
  isNew: boolean;
  newCount: number;
  drawKey: number;
}

export interface ConfirmedMeal {
  foodId: string;
  moodId: MoodId | 'worldcup';
  confirmedAt: string;
  rating?: number;
}

export interface CustomFoodInput {
  title: string;
  restaurantName: string;
  category: Exclude<FoodCategory, 'all'>;
  mood: MoodId;
  image?: string;
}

export interface GameState {
  energy: number;
  maxEnergy: number;
  counts: Record<string, number>;
  favorites: string[];
  customFoods: FoodItem[];
  confirmedMeals: ConfirmedMeal[];
}
