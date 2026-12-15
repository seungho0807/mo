import { useCallback, useEffect, useMemo, useState } from 'react';
import { FOOD_CATALOG, getRankInfo } from '../data/catalog';
import type {
  CustomFoodInput,
  DrawResult,
  FoodCategory,
  FoodItem,
  GameState,
  MoodId,
  ZoneId,
} from '../types/food';

const STORAGE_KEY = 'momeokji_game_state_v1';
const MAX_ENERGY = 5;

const CATEGORY_DEFAULT_IMAGES: Record<Exclude<FoodCategory, 'all'>, string> = {
  korean: '/src/assets/images/food_tteokbokki_1796783766130.jpg',
  japanese: '/src/assets/images/food_ramen_1796783766134.jpg',
  western: '/src/assets/images/food_burger_1796783766757.jpg',
  dessert: '/src/assets/images/food_croffle_1796782331495.jpg',
};

function buildInitialCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const food of FOOD_CATALOG) {
    if (food.initialCount && food.initialCount > 0) {
      counts[food.id] = food.initialCount;
    }
  }
  return counts;
}

function getDefaultState(): GameState {
  return {
    energy: 4,
    maxEnergy: MAX_ENERGY,
    counts: buildInitialCounts(),
    favorites: ['tteokbokki'],
    customFoods: [],
    confirmedMeals: [],
  };
}

function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const defaults = getDefaultState();
    return {
      energy:
        typeof parsed.energy === 'number'
          ? Math.max(0, Math.min(MAX_ENERGY, parsed.energy))
          : defaults.energy,
      maxEnergy: MAX_ENERGY,
      counts:
        parsed.counts && typeof parsed.counts === 'object'
          ? { ...defaults.counts, ...parsed.counts }
          : defaults.counts,
      favorites: Array.isArray(parsed.favorites)
        ? parsed.favorites
        : defaults.favorites,
      customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
      confirmedMeals: Array.isArray(parsed.confirmedMeals)
        ? parsed.confirmedMeals
        : [],
    };
  } catch {
    return getDefaultState();
  }
}

export function useGameState() {
  const [state, setState] = useState<GameState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota failures
    }
  }, [state]);

  const allFoods = useMemo(
    () => [...state.customFoods, ...FOOD_CATALOG],
    [state.customFoods]
  );

  const unlockedCount = useMemo(
    () => allFoods.filter((f) => (state.counts[f.id] ?? 0) > 0).length,
    [allFoods, state.counts]
  );

  const totalCount = allFoods.length;
  const progressPercent = Math.round((unlockedCount / totalCount) * 100);
  const rankInfo = useMemo(() => getRankInfo(unlockedCount), [unlockedCount]);

  const getZoneProgress = useCallback(
    (zoneId: ZoneId) => {
      const zoneFoods = FOOD_CATALOG.filter((f) => f.zoneId === zoneId);
      const collected = zoneFoods.filter((f) => (state.counts[f.id] ?? 0) > 0).length;
      return { collected, total: zoneFoods.length };
    },
    [state.counts]
  );

  const drawFromZone = useCallback(
    (zoneId: ZoneId, lastFoodId?: string): DrawResult | null => {
      if (state.energy <= 0) return null;

      const pool = FOOD_CATALOG.filter((f) => f.zoneId === zoneId);
      const uncollected = pool.filter((f) => (state.counts[f.id] ?? 0) === 0);

      let candidates: FoodItem[];
      if (uncollected.length > 0 && Math.random() < 0.65) {
        candidates = uncollected;
      } else {
        const nonRepeating = pool.filter((f) => f.id !== lastFoodId);
        candidates = nonRepeating.length > 0 ? nonRepeating : pool;
      }

      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      const prevCount = state.counts[chosen.id] ?? 0;
      const newCount = prevCount + 1;

      setState((prev) => ({
        ...prev,
        energy: Math.max(0, prev.energy - 1),
        counts: {
          ...prev.counts,
          [chosen.id]: (prev.counts[chosen.id] ?? 0) + 1,
        },
      }));

      return {
        food: chosen,
        isNew: prevCount === 0,
        newCount,
        drawKey: Date.now() + Math.random(),
      };
    },
    [state.energy, state.counts]
  );

  const rechargeEnergy = useCallback(() => {
    setState((prev) => ({
      ...prev,
      energy: prev.maxEnergy,
    }));
  }, []);

  const rechargeAndDrawFromZone = useCallback(
    (zoneId: ZoneId, lastFoodId?: string): DrawResult => {
      const pool = FOOD_CATALOG.filter((f) => f.zoneId === zoneId);
      const uncollected = pool.filter((f) => (state.counts[f.id] ?? 0) === 0);

      let candidates: FoodItem[];
      if (uncollected.length > 0 && Math.random() < 0.65) {
        candidates = uncollected;
      } else {
        const nonRepeating = pool.filter((f) => f.id !== lastFoodId);
        candidates = nonRepeating.length > 0 ? nonRepeating : pool;
      }

      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      const prevCount = state.counts[chosen.id] ?? 0;
      const newCount = prevCount + 1;

      setState((prev) => ({
        ...prev,
        energy: Math.max(0, prev.maxEnergy - 1),
        counts: {
          ...prev.counts,
          [chosen.id]: (prev.counts[chosen.id] ?? 0) + 1,
        },
      }));

      return {
        food: chosen,
        isNew: prevCount === 0,
        newCount,
        drawKey: Date.now() + Math.random(),
      };
    },
    [state.counts]
  );

  const toggleFavorite = useCallback((foodId: string) => {
    setState((prev) => {
      const exists = prev.favorites.includes(foodId);
      return {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((id) => id !== foodId)
          : [...prev.favorites, foodId],
      };
    });
  }, []);

  const addCustomFood = useCallback((input: CustomFoodInput) => {
    const id = `custom_${Date.now()}`;
    const trimmedTitle = input.title.trim();
    const trimmedShop = input.restaurantName.trim();
    const numStr = `MY`;
    const newFood: FoodItem = {
      id,
      number: numStr,
      title: trimmedTitle,
      shortTitle: trimmedTitle,
      restaurantName: trimmedShop,
      category: input.category,
      zoneId: 'snack_alley',
      rarity: '레어',
      description: `${trimmedShop}의 나만의 추천 메뉴.`,
      recommendDesc: {
        solo: `${trimmedShop}에서 즐기는 나만의 추천 메뉴.`,
        night: `${trimmedShop}의 밤에 더 당기는 단골 메뉴.`,
        spicy: `${trimmedShop}의 입맛 돋우는 단골 메뉴.`,
        sweet: `${trimmedShop}의 기분 좋아지는 단골 메뉴.`,
      },
      tags: ['#내맛집'],
      moods: [input.mood],
      matchScore: 99,
      hint: '내 등록',
      image: input.image || CATEGORY_DEFAULT_IMAGES[input.category],
      isCustom: true,
    };

    setState((prev) => ({
      ...prev,
      customFoods: [newFood, ...prev.customFoods],
      counts: {
        ...prev.counts,
        [id]: 1,
      },
      favorites: [...prev.favorites, id],
    }));

    return newFood;
  }, []);

  const removeCustomFood = useCallback((foodId: string) => {
    setState((prev) => {
      const nextCounts = { ...prev.counts };
      delete nextCounts[foodId];
      return {
        ...prev,
        customFoods: prev.customFoods.filter((f) => f.id !== foodId),
        favorites: prev.favorites.filter((id) => id !== foodId),
        counts: nextCounts,
      };
    });
  }, []);

  const confirmMeal = useCallback(
    (foodId: string, moodId: MoodId | 'worldcup') => {
      setState((prev) => ({
        ...prev,
        confirmedMeals: [
          { foodId, moodId, confirmedAt: new Date().toISOString() },
          ...prev.confirmedMeals.slice(0, 9),
        ],
      }));
    },
    []
  );

  const rateConfirmedMeal = useCallback((confirmedAt: string, rating: number) => {
    setState((prev) => ({
      ...prev,
      confirmedMeals: prev.confirmedMeals.map((m) =>
        m.confirmedAt === confirmedAt ? { ...m, rating } : m
      ),
    }));
  }, []);

  const resetCollection = useCallback(() => {
    setState(getDefaultState());
  }, []);

  return {
    state,
    allFoods,
    unlockedCount,
    totalCount,
    progressPercent,
    rankInfo,
    getZoneProgress,
    drawFromZone,
    rechargeEnergy,
    rechargeAndDrawFromZone,
    toggleFavorite,
    addCustomFood,
    removeCustomFood,
    confirmMeal,
    rateConfirmedMeal,
    resetCollection,
  };
}
