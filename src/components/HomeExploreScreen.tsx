import { useState } from 'react';
import { ZONES } from '../data/catalog';
import type { ZoneId } from '../types/food';

interface HomeExploreScreenProps {
  unlockedCount: number;
  totalCount: number;
  energy: number;
  getZoneProgress: (zoneId: ZoneId) => { collected: number; total: number };
  onExploreZone: (zoneId: ZoneId) => void;
  onGoRecommend: () => void;
  onRechargeEnergy: () => void;
}

function ZoneBannerImage({ src, alt, name }: { src: string; alt: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-light-surface-container-low via-light-surface-variant to-light-surface-container flex flex-col items-center justify-center gap-1 p-4 text-center">
        <span className="material-symbols-outlined text-3xl text-light-primary" aria-hidden="true">
          storefront
        </span>
        <span className="font-label text-sm font-semibold text-light-on-surface-variant">
          {name}
        </span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover"
    />
  );
}

export function HomeExploreScreen({
  unlockedCount,
  totalCount,
  energy,
  getZoneProgress,
  onExploreZone,
  onGoRecommend,
  onRechargeEnergy,
}: HomeExploreScreenProps) {
  const zoneList = [ZONES.snack_alley, ZONES.night_market];

  return (
    <div className="flex flex-col gap-7">
      {/* Hero Quick Action Banner */}
      <section className="rounded-[24px] bg-light-primary-container text-light-on-primary-container border-2 border-light-on-surface shadow-[0_4px_0_0_#1E1C08] p-5 md:p-6 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[26px] md:text-[32px] leading-tight font-extrabold text-light-on-primary-container text-balance">
              어디로 먹으러 갈까요?
            </h1>
            <p className="font-body text-[14px] leading-snug text-light-on-primary-container/90 text-pretty">
              음식 카드를 모아 오늘 메뉴를 정해보세요.
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-light-surface-container-lowest border-2 border-light-on-surface flex items-center justify-center shrink-0">
            <span
              className="material-symbols-outlined text-[22px] text-light-primary"
              aria-hidden="true"
            >
              explore
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onGoRecommend}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-on-surface shadow-[0_3px_0_0_#1E1C08] active:translate-y-0.5 active:shadow-none transition-transform duration-120 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              casino
            </span>
            <span className="font-label text-[14px] font-bold">
              오늘 메뉴 뽑기
            </span>
          </button>

          {energy === 0 && (
            <button
              type="button"
              onClick={onRechargeEnergy}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-light-on-surface shadow-[0_3px_0_0_#1E1C08] active:translate-y-0.5 active:shadow-none transition-transform duration-120 cursor-pointer whitespace-nowrap"
            >
              <span
                className="material-symbols-outlined text-[18px] text-light-primary"
                aria-hidden="true"
              >
                bolt
              </span>
              <span className="font-label text-[14px] font-bold">
                에너지 충전
              </span>
            </button>
          )}
        </div>
      </section>

      {/* Exploration Zones */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-[20px] leading-7 font-bold text-light-on-surface">
            탐험 구역
          </h2>
          <span className="font-mono text-[12px] font-semibold text-light-on-surface-variant tabular-nums">
            {unlockedCount}/{totalCount}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {zoneList.map((zone) => {
            const progress = getZoneProgress(zone.id);
            const isOrangeBtn = zone.buttonStyle === 'orange';

            return (
              <article
                key={zone.id}
                className="rounded-[20px] bg-light-surface-container-lowest border-2 border-light-on-surface shadow-[0_4px_0_0_#1E1C08] overflow-hidden flex flex-col"
              >
                <div className="w-full h-40 md:h-48 bg-light-surface-container-low border-b-2 border-light-on-surface overflow-hidden relative">
                  <ZoneBannerImage
                    src={zone.image}
                    alt={zone.imageAlt}
                    name={zone.name}
                  />
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="flex flex-col gap-1.5">
                    <header className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-0.5">
                        <h3 className="font-title text-[17px] leading-6 font-bold text-light-on-surface">
                          {zone.name}
                        </h3>
                        <p className="font-label text-[12px] leading-4 font-semibold text-light-secondary tabular-nums">
                          {progress.collected}/{progress.total} 수집 · 에너지 1
                        </p>
                      </div>
                      <span
                        className={`font-label text-[12px] leading-4 font-semibold px-3 py-1 rounded-full shrink-0 whitespace-nowrap ${
                          zone.badgeStyle === 'aqua'
                            ? 'bg-light-secondary-container text-light-on-secondary-container border border-light-on-surface'
                            : 'bg-light-surface-variant text-light-on-surface-variant border border-light-outline'
                        }`}
                      >
                        {zone.badgeText}
                      </span>
                    </header>

                    <p className="font-body text-[13px] leading-5 text-light-on-surface-variant">
                      {zone.description}
                    </p>
                  </div>

                  <footer className="pt-1">
                    <button
                      type="button"
                      onClick={() => onExploreZone(zone.id)}
                      className={`w-full py-2.5 px-4 min-h-[44px] rounded-full border-2 border-light-on-surface shadow-[0_3px_0_0_#1E1C08] active:translate-y-0.5 active:shadow-none transition-transform duration-120 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface ${
                        isOrangeBtn
                          ? 'bg-light-primary-container text-light-on-primary-container'
                          : 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}
                    >
                      <span className="font-label text-[14px] font-bold">
                        {energy > 0 ? zone.buttonText : '충전 후 탐험'}
                      </span>
                    </button>
                  </footer>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
