import { useMemo, useState } from 'react';
import { MOOD_OPTIONS } from '../data/catalog';
import type { ConfirmedMeal, FoodItem, MoodId } from '../types/food';
import { FoodVisual } from './FoodVisual';

interface WhatToEatScreenProps {
  foods: FoodItem[];
  counts: Record<string, number>;
  favorites: string[];
  initialFoodId?: string | null;
  confirmedMeals: ConfirmedMeal[];
  onToggleFavorite: (foodId: string) => void;
  onConfirmMeal: (foodId: string, moodId: MoodId | 'worldcup') => void;
  onRateConfirmedMeal: (confirmedAt: string, rating: number) => void;
}

type ScreenMode = 'mood' | 'worldcup';
type PoolScope = 'all' | 'owned' | 'favorites';

function pickFourContenders(
  foods: FoodItem[],
  counts: Record<string, number>,
  favorites: string[]
): FoodItem[] {
  const unlocked = foods.filter((f) => (counts[f.id] ?? 0) > 0);
  const pool = unlocked.length >= 4 ? [...unlocked] : [...foods];
  // Shuffle with slight preference for favorites first, then randomize
  const shuffled = [...pool].sort((a, b) => {
    const aFav = favorites.includes(a.id) ? 0.2 : 0;
    const bFav = favorites.includes(b.id) ? 0.2 : 0;
    return Math.random() - aFav - (Math.random() - bFav);
  });
  return shuffled.slice(0, 4);
}

export function WhatToEatScreen({
  foods,
  counts,
  favorites,
  initialFoodId,
  confirmedMeals,
  onToggleFavorite,
  onConfirmMeal,
  onRateConfirmedMeal,
}: WhatToEatScreenProps) {
  const initialFood = useMemo(
    () => (initialFoodId ? foods.find((f) => f.id === initialFoodId) : undefined),
    [foods, initialFoodId]
  );

  const [mode, setMode] = useState<ScreenMode>('mood');
  const [selectedMood, setSelectedMood] = useState<MoodId>(
    initialFood?.moods[0] ?? 'solo'
  );
  const [poolScope, setPoolScope] = useState<PoolScope>('all');
  const [rerollIndex, setRerollIndex] = useState<number>(0);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);
  const [pinnedFoodId, setPinnedFoodId] = useState<string | null>(
    initialFood?.id ?? null
  );
  const [isConfirmed, setIsConfirmed] = useState<boolean>(false);

  // Menu World Cup state (4강 -> 결승 -> 우승)
  const [contenders, setContenders] = useState<FoodItem[]>(() =>
    pickFourContenders(foods, counts, favorites)
  );
  const [semiWinners, setSemiWinners] = useState<FoodItem[]>([]);
  const [champion, setChampion] = useState<FoodItem | null>(null);
  const [cupConfirmed, setCupConfirmed] = useState(false);

  const moodMeta =
    MOOD_OPTIONS.find((m) => m.id === selectedMood) ?? MOOD_OPTIONS[0];

  const matchingPool = useMemo(() => {
    let base = foods.filter((f) => f.moods.includes(selectedMood));
    if (poolScope === 'owned') {
      base = base.filter((f) => (counts[f.id] ?? 0) > 0);
    } else if (poolScope === 'favorites') {
      base = base.filter((f) => favorites.includes(f.id));
    }

    const active = base.filter((f) => !skippedIds.includes(f.id));
    const finalPool = active.length > 0 ? active : base;

    // Sort favorites & collected items first
    return [...finalPool].sort((a, b) => {
      const aFav = favorites.includes(a.id) ? 0 : 1;
      const bFav = favorites.includes(b.id) ? 0 : 1;
      if (aFav !== bFav) return aFav - bFav;
      const aOwned = (counts[a.id] ?? 0) > 0 ? 0 : 1;
      const bOwned = (counts[b.id] ?? 0) > 0 ? 0 : 1;
      return aOwned - bOwned;
    });
  }, [foods, selectedMood, poolScope, counts, favorites, skippedIds]);

  const currentFood: FoodItem | null = useMemo(() => {
    if (pinnedFoodId) {
      const found = foods.find((f) => f.id === pinnedFoodId);
      if (found) return found;
    }
    if (matchingPool.length === 0) return null;
    return matchingPool[rerollIndex % matchingPool.length];
  }, [foods, pinnedFoodId, matchingPool, rerollIndex]);

  const ownedCount = currentFood ? counts[currentFood.id] ?? 0 : 0;
  const isCurrentFav = currentFood ? favorites.includes(currentFood.id) : false;

  const handleSelectMood = (mood: MoodId) => {
    setSelectedMood(mood);
    setPinnedFoodId(null);
    setRerollIndex(0);
    setSkippedIds([]);
    setIsConfirmed(false);
  };

  const handleSelectScope = (scope: PoolScope) => {
    setPoolScope(scope);
    setPinnedFoodId(null);
    setRerollIndex(0);
    setSkippedIds([]);
    setIsConfirmed(false);
  };

  const handleReroll = () => {
    setPinnedFoodId(null);
    setRerollIndex((prev) => prev + 1);
    setIsConfirmed(false);
  };

  const handleSkipToday = () => {
    if (!currentFood) return;
    setPinnedFoodId(null);
    setSkippedIds((prev) => [...prev, currentFood.id]);
    setRerollIndex(0);
    setIsConfirmed(false);
  };

  const handleConfirm = () => {
    if (!currentFood) return;
    setIsConfirmed(true);
    onConfirmMeal(currentFood.id, selectedMood);
  };

  // World Cup handlers
  const handleRestartWorldCup = () => {
    setContenders(pickFourContenders(foods, counts, favorites));
    setSemiWinners([]);
    setChampion(null);
    setCupConfirmed(false);
  };

  const handlePickWinner = (chosen: FoodItem) => {
    if (semiWinners.length < 2) {
      setSemiWinners((prev) => [...prev, chosen]);
    } else {
      setChampion(chosen);
      setCupConfirmed(false);
    }
  };

  const currentMatchup: [FoodItem, FoodItem] | null = useMemo(() => {
    if (champion) return null;
    if (semiWinners.length === 0 && contenders.length >= 2) {
      return [contenders[0], contenders[1]];
    }
    if (semiWinners.length === 1 && contenders.length >= 4) {
      return [contenders[2], contenders[3]];
    }
    if (semiWinners.length === 2) {
      return [semiWinners[0], semiWinners[1]];
    }
    return null;
  }, [champion, semiWinners, contenders]);

  const roundLabel =
    semiWinners.length === 0
      ? '4강 · 1/2'
      : semiWinners.length === 1
      ? '4강 · 2/2'
      : '결승전';

  return (
    <div className="flex flex-col gap-5 max-w-2xl mx-auto w-full">
      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="메뉴 결정 방식"
        className="grid grid-cols-2 gap-2 p-1.5 rounded-full bg-light-surface-container-low border-2 border-light-on-surface"
      >
        <button
          role="tab"
          type="button"
          aria-selected={mode === 'mood'}
          onClick={() => setMode('mood')}
          className={`min-h-[40px] rounded-full font-label text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            mode === 'mood'
              ? 'bg-light-primary-container text-light-on-primary-container border-2 border-light-on-surface shadow-[0_2px_0_0_#1E1C08]'
              : 'text-light-on-surface-variant hover:text-light-on-surface border-2 border-transparent'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
            casino
          </span>
          <span>맞춤 추천</span>
        </button>

        <button
          role="tab"
          type="button"
          aria-selected={mode === 'worldcup'}
          onClick={() => setMode('worldcup')}
          className={`min-h-[40px] rounded-full font-label text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            mode === 'worldcup'
              ? 'bg-light-secondary-container text-light-on-secondary-container border-2 border-light-on-surface shadow-[0_2px_0_0_#1E1C08]'
              : 'text-light-on-surface-variant hover:text-light-on-surface border-2 border-transparent'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
            emoji_events
          </span>
          <span>메뉴 월드컵</span>
        </button>
      </div>

      {mode === 'mood' ? (
        <>
          {/* Mood / Situation Selector */}
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <h1 className="font-headline text-[20px] leading-7 font-bold text-light-on-surface">
                지금 기분은?
              </h1>
              {/* Scope Filter */}
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'all', label: '전체' },
                    { id: 'owned', label: '보유' },
                    { id: 'favorites', label: '찜' },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={poolScope === s.id}
                    onClick={() => handleSelectScope(s.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-label font-bold border cursor-pointer whitespace-nowrap ${
                      poolScope === s.id
                        ? 'bg-light-on-surface text-light-surface-container-lowest border-light-on-surface'
                        : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {MOOD_OPTIONS.map((mood) => {
                const isSelected = selectedMood === mood.id;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectMood(mood.id)}
                    className={`inline-flex items-center px-4 py-2 min-h-[40px] rounded-full border-2 border-light-on-surface cursor-pointer whitespace-nowrap transition-transform duration-120 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface ${
                      isSelected
                        ? 'bg-light-secondary-container text-light-on-secondary-container shadow-[0_2px_0_0_#1E1C08]'
                        : 'bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span className="font-label text-[13px] leading-4 font-semibold">
                      {mood.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Recommended Menu Result Card */}
          {currentFood ? (
            <>
              <article
                key={`${currentFood.id}-${selectedMood}-${rerollIndex}`}
                className="animate-card-pop rounded-[24px] bg-light-surface-container-lowest border-2 border-light-on-surface shadow-[0_6px_0_0_#1E1C08] p-4 md:p-5 flex flex-col gap-3"
              >
                <header className="flex items-center justify-between gap-2">
                  <span className="font-label text-[12px] leading-4 font-semibold px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-on-surface">
                    {moodMeta.badge}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[12px] leading-4 font-semibold text-light-on-surface-variant tabular-nums">
                      {currentFood.matchScore}% 매칭
                    </span>
                    <button
                      type="button"
                      aria-pressed={isCurrentFav}
                      aria-label={isCurrentFav ? '찜 해제' : '맛집 찜하기'}
                      onClick={() => onToggleFavorite(currentFood.id)}
                      className={`w-8 h-8 rounded-full border-2 border-light-on-surface flex items-center justify-center cursor-pointer transition-transform active:scale-90 ${
                        isCurrentFav
                          ? 'bg-light-error-container text-light-error'
                          : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-error'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[16px] ${
                          isCurrentFav ? 'material-symbols-filled' : ''
                        }`}
                      >
                        favorite
                      </span>
                    </button>
                  </div>
                </header>

                <div className="w-full h-52 md:h-64 rounded-[20px] bg-light-surface-container-low border-2 border-light-on-surface overflow-hidden">
                  <FoodVisual food={currentFood} />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1 text-light-secondary">
                    <span
                      className="material-symbols-outlined text-[15px] shrink-0"
                      aria-hidden="true"
                    >
                      storefront
                    </span>
                    <span className="font-label text-[13px] leading-4 font-bold truncate">
                      {currentFood.restaurantName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-headline text-[24px] leading-8 font-extrabold text-light-on-surface">
                      {currentFood.title}
                    </h2>
                    <span className="font-mono text-[12px] leading-4 font-semibold text-light-primary tabular-nums whitespace-nowrap">
                      {ownedCount > 0 ? `보유 x${ownedCount}` : '미수집'}
                    </span>
                  </div>
                  <p className="font-body text-[13px] leading-5 text-light-on-surface-variant text-pretty">
                    {currentFood.recommendDesc[selectedMood]}
                  </p>
                </div>

                {isConfirmed && (
                  <div className="rounded-[16px] bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-on-surface p-3 flex items-center gap-2">
                    <span
                      className="material-symbols-outlined text-[18px] shrink-0"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span className="font-label text-[14px] leading-5 font-bold">
                      오늘의 메뉴 확정! 맛있게 드세요!
                    </span>
                  </div>
                )}
              </article>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 min-h-[48px] rounded-full bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-on-surface shadow-[0_3px_0_0_#1E1C08] active:translate-y-0.5 active:shadow-none transition-transform duration-120 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    check_circle
                  </span>
                  <span className="font-label text-[14px] leading-5 font-bold">
                    메뉴 확정
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleReroll}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 min-h-[48px] rounded-full bg-light-primary-container text-light-on-primary-container border-2 border-light-on-surface shadow-[0_3px_0_0_#1E1C08] active:translate-y-0.5 active:shadow-none transition-transform duration-120 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    refresh
                  </span>
                  <span className="font-label text-[14px] leading-5 font-bold">
                    다시 뽑기
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleSkipToday}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 min-h-[48px] rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-light-on-surface shadow-[0_3px_0_0_#1E1C08] active:translate-y-0.5 active:shadow-none transition-transform duration-120 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    block
                  </span>
                  <span className="font-label text-[14px] leading-5 font-bold">
                    오늘 패스
                  </span>
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-[24px] bg-light-surface-container-lowest border-2 border-dashed border-light-outline p-8 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-3xl text-light-on-surface-variant">
                restaurant_menu
              </span>
              <p className="font-label text-sm font-bold text-light-on-surface-variant">
                해당 조건의 메뉴가 없어요
              </p>
              <button
                type="button"
                onClick={() => handleSelectScope('all')}
                className="mt-1 px-4 py-2 rounded-full bg-light-primary-container text-light-on-primary-container border-2 border-light-on-surface font-label text-xs font-bold cursor-pointer"
              >
                전체 메뉴로 보기
              </button>
            </div>
          )}
        </>
      ) : (
        /* Menu World Cup Mode */
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h1 className="font-headline text-[20px] leading-7 font-bold text-light-on-surface">
                메뉴 월드컵
              </h1>
              <span className="px-3 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-on-surface font-label text-xs font-bold">
                {champion ? '우승' : roundLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={handleRestartWorldCup}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-light-on-surface font-label text-xs font-bold cursor-pointer hover:bg-light-surface-container-low"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                shuffle
              </span>
              <span>새 대진</span>
            </button>
          </div>

          {champion ? (
            <article className="animate-card-pop rounded-[24px] bg-light-surface-container-lowest border-2 border-light-on-surface shadow-[0_6px_0_0_#1E1C08] p-5 flex flex-col gap-3 items-center text-center">
              <span className="inline-flex items-center gap-1 px-3.5 py-1 rounded-full bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-on-surface font-label text-xs font-bold">
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  emoji_events
                </span>
                <span>오늘의 최종 우승</span>
              </span>

              <div className="w-full max-w-sm h-52 rounded-[20px] bg-light-surface-container-low border-2 border-light-on-surface overflow-hidden">
                <FoodVisual food={champion} />
              </div>

              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-1 text-light-secondary">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    storefront
                  </span>
                  <span className="font-label text-[13px] font-bold">
                    {champion.restaurantName}
                  </span>
                </div>
                <h2 className="font-headline text-[24px] font-extrabold text-light-on-surface">
                  {champion.title}
                </h2>
              </div>

              {cupConfirmed && (
                <div className="w-full rounded-[16px] bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-on-surface p-3 flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    check_circle
                  </span>
                  <span className="font-label text-sm font-bold">
                    우승 메뉴로 확정되었어요!
                  </span>
                </div>
              )}

              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setCupConfirmed(true);
                    onConfirmMeal(champion.id, 'worldcup');
                  }}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-full bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-on-surface shadow-[0_3px_0_0_#1E1C08] active:translate-y-0.5 active:shadow-none font-label text-sm font-bold cursor-pointer"
                >
                  이 메뉴로 확정
                </button>
                <button
                  type="button"
                  onClick={handleRestartWorldCup}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-full bg-light-primary-container text-light-on-primary-container border-2 border-light-on-surface shadow-[0_3px_0_0_#1E1C08] active:translate-y-0.5 active:shadow-none font-label text-sm font-bold cursor-pointer"
                >
                  월드컵 다시 하기
                </button>
              </div>
            </article>
          ) : currentMatchup ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative items-stretch">
              {currentMatchup.map((item) => (
                <button
                  key={`${roundLabel}-${item.id}`}
                  type="button"
                  onClick={() => handlePickWinner(item)}
                  className="animate-card-pop text-left h-full rounded-[24px] bg-light-surface-container-lowest border-2 border-light-on-surface shadow-[0_4px_0_0_#1E1C08] p-3.5 flex flex-col gap-2.5 hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-transform duration-120 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface"
                >
                  <div className="w-full h-44 rounded-[16px] bg-light-surface-container-low border-2 border-light-on-surface overflow-hidden">
                    <FoodVisual food={item} />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1 text-light-secondary">
                      <span
                        className="material-symbols-outlined text-[14px] shrink-0"
                        aria-hidden="true"
                      >
                        storefront
                      </span>
                      <span className="font-label text-[12px] font-bold truncate">
                        {item.restaurantName}
                      </span>
                    </div>
                    <h2 className="font-headline text-[19px] leading-6 font-extrabold text-light-on-surface">
                      {item.title}
                    </h2>
                  </div>
                </button>
              ))}
            </div>
          ) : null}
        </section>
      )}

      {/* Confirmed History with Star Ratings */}
      {confirmedMeals.length > 0 && (
        <section className="rounded-[20px] bg-light-surface-container-lowest border-2 border-light-on-surface p-4 flex flex-col gap-1.5">
          <h3 className="font-title text-[14px] font-bold text-light-on-surface">
            확정 기록
          </h3>
          <ul className="flex flex-col divide-y divide-light-outline-variant">
            {confirmedMeals.slice(0, 4).map((meal, index) => {
              const food = foods.find((f) => f.id === meal.foodId);
              const mood =
                meal.moodId === 'worldcup'
                  ? '월드컵'
                  : MOOD_OPTIONS.find((m) => m.id === meal.moodId)?.label ?? '';
              if (!food) return null;
              return (
                <li
                  key={`${meal.confirmedAt}-${index}`}
                  className="py-2.5 flex items-center justify-between gap-2 text-sm"
                >
                  <div className="min-w-0 flex flex-col">
                    <span className="font-label font-bold text-light-on-surface truncate">
                      {food.title}
                    </span>
                    <span className="font-label text-xs text-light-secondary truncate">
                      {food.restaurantName} · {mood}
                    </span>
                  </div>

                  {/* Star Rating */}
                  <div className="flex items-center gap-0.5 shrink-0" aria-label="만족도 별점">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = (meal.rating ?? 0) >= star;
                      return (
                        <button
                          key={star}
                          type="button"
                          aria-label={`${star}점`}
                          onClick={() => onRateConfirmedMeal(meal.confirmedAt, star)}
                          className="p-0.5 cursor-pointer"
                        >
                          <span
                            className={`material-symbols-outlined text-[18px] ${
                              active
                                ? 'material-symbols-filled text-light-primary-container'
                                : 'text-light-outline-variant'
                            }`}
                          >
                            star
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
