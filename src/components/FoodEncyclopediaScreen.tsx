import { useMemo, useState } from 'react';
import { CATEGORY_TABS, MOOD_OPTIONS, ZONES, type RankTier } from '../data/catalog';
import type {
  CustomFoodInput,
  FoodCategory,
  FoodItem,
  MoodId,
  ZoneId,
} from '../types/food';
import { FoodVisual } from './FoodVisual';

interface FoodEncyclopediaScreenProps {
  foods: FoodItem[];
  counts: Record<string, number>;
  favorites: string[];
  unlockedCount: number;
  totalCount: number;
  progressPercent: number;
  rankInfo: RankTier;
  onToggleFavorite: (foodId: string) => void;
  onAddCustomFood: (input: CustomFoodInput) => FoodItem;
  onRemoveCustomFood: (foodId: string) => void;
  onExploreZone: (zoneId: ZoneId) => void;
  onPickForToday: (food: FoodItem) => void;
}

function resizeImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 640;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function FoodEncyclopediaScreen({
  foods,
  counts,
  favorites,
  unlockedCount,
  totalCount,
  progressPercent,
  rankInfo,
  onToggleFavorite,
  onAddCustomFood,
  onRemoveCustomFood,
  onExploreZone,
  onPickForToday,
}: FoodEncyclopediaScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [detailFood, setDetailFood] = useState<FoodItem | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Custom Food Form state
  const [customTitle, setCustomTitle] = useState('');
  const [customShop, setCustomShop] = useState('');
  const [customCategory, setCustomCategory] =
    useState<Exclude<FoodCategory, 'all'>>('korean');
  const [customMood, setCustomMood] = useState<MoodId>('solo');
  const [customImage, setCustomImage] = useState<string | undefined>(undefined);

  const filteredFoods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = foods.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (onlyFavorites && !favorites.includes(item.id)) {
        return false;
      }
      if (q) {
        const unlocked = (counts[item.id] ?? 0) > 0;
        if (!unlocked) return false;
        const matchText =
          item.title.toLowerCase().includes(q) ||
          item.restaurantName.toLowerCase().includes(q);
        if (!matchText) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const aUnlocked = (counts[a.id] ?? 0) > 0 ? 0 : 1;
      const bUnlocked = (counts[b.id] ?? 0) > 0 ? 0 : 1;
      if (aUnlocked !== bUnlocked) return aUnlocked - bUnlocked;
      const aFav = favorites.includes(a.id) ? 0 : 1;
      const bFav = favorites.includes(b.id) ? 0 : 1;
      return aFav - bFav;
    });
  }, [foods, selectedCategory, onlyFavorites, searchQuery, counts, favorites]);

  const remainingForNextRank =
    rankInfo.nextThreshold !== null
      ? Math.max(0, rankInfo.nextThreshold - unlockedCount)
      : 0;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file);
      setCustomImage(dataUrl);
    } catch {
      // ignore invalid files
    }
  };

  const handleCreateCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim() || !customShop.trim()) return;
    onAddCustomFood({
      title: customTitle,
      restaurantName: customShop,
      category: customCategory,
      mood: customMood,
      image: customImage,
    });
    setCustomTitle('');
    setCustomShop('');
    setCustomImage(undefined);
    setAddModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Collection Progress Summary */}
      <section className="rounded-[20px] bg-light-surface-container-lowest border-2 border-light-on-surface shadow-[0_4px_0_0_#1E1C08] p-4 md:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <h1 className="font-headline text-[20px] leading-7 font-bold text-light-on-surface">
              나의 미식 도감
            </h1>
            <p className="font-body text-[13px] leading-5 text-light-on-surface-variant">
              {rankInfo.nextTitle
                ? `'${rankInfo.nextTitle}'까지 ${remainingForNextRank}개 남음`
                : `최고 칭호 '${rankInfo.title}' 달성!`}
            </p>
          </div>
          <span className="font-headline text-[22px] leading-7 font-extrabold text-light-tertiary tabular-nums">
            {progressPercent}%
          </span>
        </div>

        <div className="w-full h-3.5 rounded-full bg-light-surface-container-high border-2 border-light-on-surface overflow-hidden">
          <div
            className="h-full bg-light-tertiary-container border-r-2 border-light-on-surface transition-all duration-260"
            style={{ width: `${Math.max(4, progressPercent)}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-light-on-surface-variant">
          <span className="font-label text-[12px] leading-4 font-semibold">
            수집 현황 · 찜 {favorites.length}개
          </span>
          <span className="font-mono text-[12px] leading-4 font-semibold text-light-on-surface tabular-nums">
            {unlockedCount} / {totalCount}
          </span>
        </div>
      </section>

      {/* Search, Favorites Filter & Add Custom Menu Bar */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="음식 · 식당명 검색"
              aria-label="음식 또는 식당명 검색"
              className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-full bg-light-surface-container-lowest border-2 border-light-on-surface font-body text-[13px] text-light-on-surface placeholder:text-light-outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface"
            />
          </div>

          <button
            type="button"
            aria-pressed={onlyFavorites}
            onClick={() => setOnlyFavorites((prev) => !prev)}
            className={`shrink-0 inline-flex items-center gap-1 px-3.5 min-h-[42px] rounded-full border-2 border-light-on-surface font-label text-[12px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
              onlyFavorites
                ? 'bg-light-error-container text-light-error shadow-[0_2px_0_0_#1E1C08]'
                : 'bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[16px] ${
                onlyFavorites ? 'material-symbols-filled' : ''
              }`}
              aria-hidden="true"
            >
              favorite
            </span>
            <span>찜</span>
          </button>

          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="shrink-0 inline-flex items-center gap-1 px-3.5 min-h-[42px] rounded-full bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-on-surface shadow-[0_2px_0_0_#1E1C08] active:translate-y-0.5 active:shadow-none font-label text-[12px] font-bold whitespace-nowrap cursor-pointer transition-transform"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              add
            </span>
            <span>맛집 추가</span>
          </button>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="음식 카테고리"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          {CATEGORY_TABS.map((tab) => {
            const isSelected = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(tab.id)}
                className={`shrink-0 px-4 py-2 min-h-[40px] rounded-full border-2 font-label text-[12px] leading-4 font-semibold whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface ${
                  isSelected
                    ? 'bg-light-primary-container text-light-on-primary-container border-light-on-surface'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline hover:border-light-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Food Collection Grid */}
        {filteredFoods.length === 0 ? (
          <div className="rounded-[20px] bg-light-surface-container-lowest border-2 border-dashed border-light-outline p-8 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-3xl text-light-on-surface-variant">
              search_off
            </span>
            <p className="font-label text-sm font-bold text-light-on-surface-variant">
              조건에 맞는 음식이 없어요
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setOnlyFavorites(false);
                setSelectedCategory('all');
              }}
              className="mt-1 px-4 py-1.5 rounded-full bg-light-surface-container border border-light-outline font-label text-xs font-semibold text-light-on-surface cursor-pointer"
            >
              필터 초기화
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 items-stretch">
            {filteredFoods.map((food) => {
              const count = counts[food.id] ?? 0;
              const isUnlocked = count > 0;
              const isFav = favorites.includes(food.id);

              if (isUnlocked) {
                return (
                  <div
                    key={food.id}
                    className="relative h-full rounded-[16px] bg-light-surface-container-lowest border-2 border-light-on-surface shadow-[0_3px_0_0_#1E1C08] p-3 flex flex-col gap-2 hover:-translate-y-0.5 transition-transform duration-120"
                  >
                    <button
                      type="button"
                      aria-pressed={isFav}
                      aria-label={isFav ? '찜 해제' : '찜하기'}
                      onClick={() => onToggleFavorite(food.id)}
                      className={`absolute top-4 right-4 z-10 w-7 h-7 rounded-full border border-light-on-surface flex items-center justify-center cursor-pointer transition-transform active:scale-90 ${
                        isFav
                          ? 'bg-light-error-container text-light-error'
                          : 'bg-light-surface-container-lowest/90 text-light-on-surface-variant hover:text-light-error'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[15px] ${
                          isFav ? 'material-symbols-filled' : ''
                        }`}
                      >
                        favorite
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDetailFood(food)}
                      className="text-left flex-1 flex flex-col gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface"
                    >
                      <div className="w-full h-28 md:h-32 rounded-[8px] bg-light-surface-container-low border border-light-outline-variant overflow-hidden">
                        <FoodVisual food={food} />
                      </div>
                      <div className="flex flex-col gap-0.5 w-full">
                        <div className="flex items-center justify-between gap-1">
                          <h3 className="font-label text-[14px] leading-5 font-bold text-light-on-surface truncate">
                            {food.shortTitle}
                          </h3>
                          <span className="font-mono text-[12px] leading-4 font-semibold text-light-primary tabular-nums shrink-0">
                            x{count}
                          </span>
                        </div>
                        <p className="font-label text-[12px] leading-4 font-medium text-light-secondary flex items-center gap-1 truncate">
                          <span
                            className="material-symbols-outlined text-[13px] shrink-0"
                            aria-hidden="true"
                          >
                            storefront
                          </span>
                          <span className="truncate">{food.restaurantName}</span>
                        </p>
                      </div>
                    </button>
                  </div>
                );
              }

              const isHiddenRarity = food.rarity === '히든';
              return (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => onExploreZone(food.zoneId)}
                  className="h-full rounded-[16px] bg-light-surface-container border-2 border-dashed border-light-outline p-3 flex flex-col items-center justify-center gap-2 text-center hover:border-light-on-surface hover:bg-light-surface-container-high transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface"
                >
                  <div className="w-full h-28 md:h-32 rounded-[8px] bg-light-surface-container-high flex items-center justify-center">
                    <span className="material-symbols-outlined text-[28px] text-light-on-surface-variant">
                      {isHiddenRarity ? 'lock' : 'help'}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-label text-[14px] leading-5 font-bold text-light-on-surface-variant">
                      ???
                    </h3>
                    <p className="font-label text-[12px] leading-4 font-medium text-light-on-surface-variant">
                      {food.hint}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Collected Food Detail Modal */}
      {detailFood && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setDetailFood(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-food-title"
            onClick={(e) => e.stopPropagation()}
            className="animate-card-pop w-full max-w-sm rounded-[24px] bg-light-surface-container-lowest border-2 border-light-on-surface shadow-[0_6px_0_0_#1E1C08] p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[12px] font-semibold text-light-on-surface-variant tabular-nums">
                {detailFood.isCustom
                  ? '내 등록 맛집'
                  : `${detailFood.number} · ${ZONES[detailFood.zoneId].name}`}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={favorites.includes(detailFood.id)}
                  aria-label="맛집 찜하기"
                  onClick={() => onToggleFavorite(detailFood.id)}
                  className={`w-9 h-9 rounded-full border-2 border-light-on-surface flex items-center justify-center cursor-pointer ${
                    favorites.includes(detailFood.id)
                      ? 'bg-light-error-container text-light-error'
                      : 'bg-light-surface-container text-light-on-surface-variant'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      favorites.includes(detailFood.id)
                        ? 'material-symbols-filled'
                        : ''
                    }`}
                  >
                    favorite
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="상세 창 닫기"
                  onClick={() => setDetailFood(null)}
                  className="w-9 h-9 rounded-full bg-light-surface-container border-2 border-light-on-surface flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    close
                  </span>
                </button>
              </div>
            </div>

            <div className="w-full h-48 rounded-[16px] bg-light-surface-container-low border-2 border-light-on-surface overflow-hidden">
              <FoodVisual food={detailFood} />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1 text-light-secondary">
                <span
                  className="material-symbols-outlined text-[15px] shrink-0"
                  aria-hidden="true"
                >
                  storefront
                </span>
                <span className="font-label text-[12px] leading-4 font-bold truncate">
                  {detailFood.restaurantName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="detail-food-title"
                  className="font-headline text-[22px] leading-7 font-bold text-light-on-surface"
                >
                  {detailFood.title}
                </h2>
                <span className="font-mono text-[12px] font-semibold text-light-primary tabular-nums">
                  x{counts[detailFood.id] ?? 0}
                </span>
              </div>
              <p className="font-body text-[13px] leading-5 text-light-on-surface-variant">
                {detailFood.description}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {detailFood.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-label text-[12px] font-semibold px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface border border-light-outline"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const chosen = detailFood;
                  setDetailFood(null);
                  onPickForToday(chosen);
                }}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-full bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-on-surface shadow-[0_3px_0_0_#1E1C08] font-label text-[14px] font-bold cursor-pointer active:translate-y-0.5 active:shadow-none transition-transform"
              >
                오늘 메뉴로 고르기
              </button>

              {detailFood.isCustom && (
                <button
                  type="button"
                  onClick={() => {
                    onRemoveCustomFood(detailFood.id);
                    setDetailFood(null);
                  }}
                  className="w-full min-h-[40px] py-2 px-4 rounded-full bg-light-surface-container text-light-error border border-light-outline font-label text-[13px] font-semibold cursor-pointer"
                >
                  등록한 맛집 삭제
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Custom Food / Restaurant Registration Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setAddModalOpen(false)}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-food-title"
            onSubmit={handleCreateCustomFood}
            onClick={(e) => e.stopPropagation()}
            className="animate-card-pop w-full max-w-sm rounded-[24px] bg-light-surface-container-lowest border-2 border-light-on-surface shadow-[0_6px_0_0_#1E1C08] p-5 flex flex-col gap-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="add-food-title"
                className="font-headline text-[20px] font-bold text-light-on-surface"
              >
                내 단골 맛집 등록
              </h2>
              <button
                type="button"
                aria-label="창 닫기"
                onClick={() => setAddModalOpen(false)}
                className="w-9 h-9 rounded-full bg-light-surface-container border-2 border-light-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="custom-title"
                className="font-label text-xs font-bold text-light-on-surface"
              >
                음식 이름
              </label>
              <input
                id="custom-title"
                type="text"
                required
                maxLength={24}
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="예: 돼지국밥"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-light-surface-container-low border-2 border-light-on-surface font-body text-sm text-light-on-surface"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="custom-shop"
                className="font-label text-xs font-bold text-light-on-surface"
              >
                식당 상호명
              </label>
              <input
                id="custom-shop"
                type="text"
                required
                maxLength={28}
                value={customShop}
                onChange={(e) => setCustomShop(e.target.value)}
                placeholder="예: 영진 돼지국밥 본점"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-light-surface-container-low border-2 border-light-on-surface font-body text-sm text-light-on-surface"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="custom-cat"
                  className="font-label text-xs font-bold text-light-on-surface"
                >
                  카테고리
                </label>
                <select
                  id="custom-cat"
                  value={customCategory}
                  onChange={(e) =>
                    setCustomCategory(
                      e.target.value as Exclude<FoodCategory, 'all'>
                    )
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-light-surface-container-low border-2 border-light-on-surface font-body text-xs font-semibold text-light-on-surface"
                >
                  <option value="korean">한식·분식</option>
                  <option value="japanese">일식</option>
                  <option value="western">양식</option>
                  <option value="dessert">디저트</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="custom-mood"
                  className="font-label text-xs font-bold text-light-on-surface"
                >
                  추천 상황
                </label>
                <select
                  id="custom-mood"
                  value={customMood}
                  onChange={(e) => setCustomMood(e.target.value as MoodId)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-light-surface-container-low border-2 border-light-on-surface font-body text-xs font-semibold text-light-on-surface"
                >
                  {MOOD_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="custom-photo"
                className="font-label text-xs font-bold text-light-on-surface"
              >
                음식 사진 (선택)
              </label>
              <label
                htmlFor="custom-photo"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-light-surface-container border-2 border-dashed border-light-outline flex items-center justify-center gap-2 cursor-pointer hover:border-light-on-surface"
              >
                <span className="material-symbols-outlined text-[18px] text-light-secondary">
                  add_a_photo
                </span>
                <span className="font-label text-xs font-semibold text-light-on-surface">
                  {customImage ? '사진 선택 완료 (변경 가능)' : '사진 올리기 · 미선택 시 기본 사진'}
                </span>
              </label>
              <input
                id="custom-photo"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] mt-1 py-2.5 px-4 rounded-full bg-light-primary-container text-light-on-primary-container border-2 border-light-on-surface shadow-[0_3px_0_0_#1E1C08] active:translate-y-0.5 active:shadow-none font-label text-sm font-bold cursor-pointer transition-transform"
            >
              도감에 등록하기
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
