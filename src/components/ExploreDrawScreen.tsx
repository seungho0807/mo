import { ZONES } from '../data/catalog';
import type { DrawResult, Rarity, ZoneId } from '../types/food';
import { FoodVisual } from './FoodVisual';

interface ExploreDrawScreenProps {
  zoneId: ZoneId;
  drawResult: DrawResult;
  energy: number;
  maxEnergy: number;
  isFavorite: boolean;
  onToggleFavorite: (foodId: string) => void;
  onBack: () => void;
  onDrawAgain: () => void;
  onRechargeAndDraw: () => void;
  onOpenEncyclopedia: () => void;
}

function getRarityClass(rarity: Rarity): string {
  switch (rarity) {
    case '히든':
      return 'bg-light-tertiary-container text-light-on-tertiary-container border-light-on-surface';
    case '슈퍼레어':
      return 'bg-light-secondary-container text-light-on-secondary-container border-light-on-surface';
    case '레어':
      return 'bg-light-primary-container text-light-on-primary-container border-light-on-surface';
    default:
      return 'bg-light-surface-container text-light-on-surface border-light-outline';
  }
}

export function ExploreDrawScreen({
  zoneId,
  drawResult,
  energy,
  maxEnergy,
  isFavorite,
  onToggleFavorite,
  onBack,
  onDrawAgain,
  onRechargeAndDraw,
  onOpenEncyclopedia,
}: ExploreDrawScreenProps) {
  const zone = ZONES[zoneId];
  const { food, isNew, newCount, drawKey } = drawResult;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      {/* Contextual Task Flow Header */}
      <header className="sticky top-0 z-20 bg-light-surface border-b-2 border-light-on-surface">
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="탐험 홈으로 돌아가기"
              onClick={onBack}
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-light-on-surface shadow-[0_2px_0_0_#1E1C08] active:translate-y-0.5 active:shadow-none transition-transform duration-120 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface"
            >
              <span className="material-symbols-outlined text-[18px]">
                arrow_back
              </span>
            </button>

            <div className="flex flex-col">
              <span className="font-label text-[12px] leading-4 font-semibold text-light-secondary">
                탐험 중
              </span>
              <h1 className="font-title text-[17px] leading-6 font-semibold text-light-on-surface">
                {zone.name}
              </h1>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-light-on-surface tabular-nums whitespace-nowrap">
            <span
              className="material-symbols-outlined text-[14px] text-light-primary"
              aria-hidden="true"
            >
              bolt
            </span>
            <span className="font-mono text-[12px] leading-4 font-semibold">
              {energy}/{maxEnergy}
            </span>
          </span>
        </div>
      </header>

      {/* Main Draw Stage */}
      <main className="flex-1 max-w-md md:max-w-lg mx-auto w-full px-4 py-6 flex flex-col items-center justify-between gap-5">
        <div className="w-full flex flex-col items-center text-center gap-2">
          <span
            className={`inline-flex items-center gap-1 px-3.5 py-1 rounded-full border-2 border-light-on-surface ${
              isNew
                ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                : 'bg-light-secondary-container text-light-on-secondary-container'
            }`}
          >
            <span
              className="material-symbols-outlined text-[14px]"
              aria-hidden="true"
            >
              {isNew ? 'auto_awesome' : 'library_add_check'}
            </span>
            <span className="font-label text-[12px] leading-4 font-bold">
              {isNew ? 'NEW! 새로 발견' : '수집 +1'}
            </span>
          </span>

          <h2 className="font-headline text-[24px] leading-8 font-extrabold text-light-on-surface text-balance">
            맛있는 음식을 발견했어요!
          </h2>
        </div>

        {/* Discovered Food Card */}
        <article
          key={drawKey}
          className="animate-card-pop w-full max-w-xs sm:max-w-sm rounded-[24px] bg-light-surface-container-lowest border-2 border-light-on-surface shadow-[0_6px_0_0_#1E1C08] p-4 flex flex-col gap-3"
        >
          <header className="flex items-center justify-between gap-2">
            <span className="font-mono text-[12px] leading-4 font-semibold text-light-on-surface-variant tabular-nums">
              {food.number}
            </span>
            <div className="flex items-center gap-1.5">
              <span
                className={`font-label text-[12px] leading-4 font-semibold px-3 py-0.5 rounded-full border ${getRarityClass(
                  food.rarity
                )}`}
              >
                {food.rarity}
              </span>
              <button
                type="button"
                aria-pressed={isFavorite}
                aria-label={isFavorite ? '찜 해제' : '맛집 찜하기'}
                onClick={() => onToggleFavorite(food.id)}
                className={`w-8 h-8 rounded-full border-2 border-light-on-surface flex items-center justify-center cursor-pointer transition-transform active:scale-95 ${
                  isFavorite
                    ? 'bg-light-error-container text-light-error'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-error'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[16px] ${
                    isFavorite ? 'material-symbols-filled' : ''
                  }`}
                >
                  favorite
                </span>
              </button>
            </div>
          </header>

          <div className="w-full h-52 rounded-[16px] bg-light-surface-container-low border-2 border-light-on-surface overflow-hidden">
            <FoodVisual food={food} />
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
                {food.restaurantName}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-headline text-[20px] leading-7 font-bold text-light-on-surface">
                {food.title}
              </h3>
              <span className="font-mono text-[12px] leading-4 font-semibold text-light-secondary tabular-nums whitespace-nowrap">
                x{newCount}
              </span>
            </div>

            <p className="font-body text-[13px] leading-5 text-light-on-surface-variant text-pretty">
              {food.description}
            </p>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {food.tags.map((tag) => (
                <span
                  key={tag}
                  className="font-label text-[12px] leading-4 font-semibold px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface border border-light-outline"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </article>

        {/* Actions */}
        <div className="w-full flex flex-col gap-2.5">
          {energy > 0 ? (
            <button
              type="button"
              onClick={onDrawAgain}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-full bg-light-primary-container text-light-on-primary-container border-2 border-light-on-surface shadow-[0_3px_0_0_#1E1C08] active:translate-y-0.5 active:shadow-none transition-transform duration-120 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                playing_cards
              </span>
              <span className="font-label text-[14px] leading-5 font-bold">
                한 번 더 뽑기
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRechargeAndDraw}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-full bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-on-surface shadow-[0_3px_0_0_#1E1C08] active:translate-y-0.5 active:shadow-none transition-transform duration-120 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                bolt
              </span>
              <span className="font-label text-[14px] leading-5 font-bold">
                에너지 충전 후 뽑기
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenEncyclopedia}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-full bg-light-secondary-container text-light-on-secondary-container border-2 border-light-on-surface shadow-[0_3px_0_0_#1E1C08] active:translate-y-0.5 active:shadow-none transition-transform duration-120 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              menu_book
            </span>
            <span className="font-label text-[14px] leading-5 font-bold">
              도감 보기
            </span>
          </button>
        </div>
      </main>
    </div>
  );
}
