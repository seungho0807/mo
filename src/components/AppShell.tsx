import { useState } from 'react';
import type { RankTier } from '../data/catalog';
import type { ScreenTab } from '../types/food';

interface AppShellProps {
  activeTab: ScreenTab;
  onSelectTab: (tab: ScreenTab) => void;
  rankInfo: RankTier;
  energy: number;
  maxEnergy: number;
  onRechargeEnergy: () => void;
  onResetCollection: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: ScreenTab;
  label: string;
  icon: string;
  activeBg: string;
  activeText: string;
}[] = [
  {
    id: 'explore',
    label: '탐험',
    icon: 'explore',
    activeBg: 'bg-light-primary-container',
    activeText: 'text-light-on-primary-container',
  },
  {
    id: 'encyclopedia',
    label: '도감',
    icon: 'menu_book',
    activeBg: 'bg-light-secondary-container',
    activeText: 'text-light-on-secondary-container',
  },
  {
    id: 'recommend',
    label: '오늘 뭐 먹지?',
    icon: 'casino',
    activeBg: 'bg-light-tertiary-container',
    activeText: 'text-light-on-tertiary-container',
  },
];

export function AppShell({
  activeTab,
  onSelectTab,
  rankInfo,
  energy,
  maxEnergy,
  onRechargeEnergy,
  onResetCollection,
  children,
}: AppShellProps) {
  const [energyMenuOpen, setEnergyMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface pb-24 md:pb-8">
      {/* Shared App Shell Header */}
      <header className="sticky top-0 z-30 bg-light-surface border-b-2 border-light-on-surface">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-4">
          {/* Brand Zone */}
          <button
            type="button"
            onClick={() => onSelectTab('explore')}
            className="flex items-center gap-2 shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-light-primary-container border-2 border-light-on-surface flex items-center justify-center shrink-0">
              <span
                className="material-symbols-outlined text-[17px] text-light-on-primary-container"
                aria-hidden="true"
              >
                restaurant
              </span>
            </div>
            <span className="font-headline text-[20px] leading-7 font-extrabold text-light-on-surface whitespace-nowrap">
              모 먹지?
            </span>
          </button>

          {/* Desktop Navigation (Hidden on mobile where bottom tab bar renders) */}
          <nav
            aria-label="데스크톱 메인 내비게이션"
            className="hidden md:flex items-center gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border-2 font-label text-[13px] font-semibold whitespace-nowrap shrink-0 transition-transform duration-120 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface ${
                    isActive
                      ? `${item.activeBg} ${item.activeText} border-light-on-surface shadow-[0_2px_0_0_#1E1C08]`
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant border-transparent hover:border-light-outline hover:text-light-on-surface'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      isActive ? 'material-symbols-filled' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Status & Energy Zone */}
          <div className="flex items-center gap-2 shrink-0 relative">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-on-surface whitespace-nowrap shrink-0">
              <span
                className="material-symbols-outlined text-[14px]"
                aria-hidden="true"
              >
                workspace_premium
              </span>
              <span className="font-label text-[12px] leading-4 font-bold">
                {rankInfo.title}
              </span>
            </span>

            <button
              type="button"
              onClick={() => setEnergyMenuOpen((prev) => !prev)}
              aria-expanded={energyMenuOpen}
              aria-label={`현재 에너지 ${energy}/${maxEnergy}, 충전 메뉴 열기`}
              className="inline-flex items-center gap-1 px-3 py-1 min-h-[34px] rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-light-on-surface tabular-nums whitespace-nowrap shrink-0 cursor-pointer hover:bg-light-surface-container-low active:translate-y-0.5 transition-transform duration-120 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface"
            >
              <span
                className="material-symbols-outlined text-[14px] text-light-primary"
                aria-hidden="true"
              >
                bolt
              </span>
              <span className="font-mono text-[12px] leading-4 font-semibold">
                {energy}/{maxEnergy}
              </span>
            </button>

            {energyMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setEnergyMenuOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 top-full mt-2 w-52 z-40 rounded-2xl bg-light-surface-container-lowest border-2 border-light-on-surface shadow-[0_4px_0_0_#1E1C08] p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-label font-bold text-light-on-surface">
                      에너지
                    </span>
                    <span className="font-mono font-semibold text-light-primary tabular-nums">
                      {energy} / {maxEnergy}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={energy >= maxEnergy}
                    onClick={() => {
                      onRechargeEnergy();
                      setEnergyMenuOpen(false);
                    }}
                    className="w-full min-h-[40px] px-3 py-2 rounded-full bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-on-surface font-label text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:translate-y-0.5 transition-transform"
                  >
                    {energy >= maxEnergy ? '가득 참' : '무료 충전 (5/5)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetCollection();
                      setEnergyMenuOpen(false);
                    }}
                    className="w-full min-h-[36px] px-3 py-1.5 rounded-full bg-light-surface-container text-light-on-surface-variant border border-light-outline font-label text-xs font-semibold hover:text-light-on-surface cursor-pointer"
                  >
                    도감 초기화
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-4 md:py-6">
        {children}
      </main>

      {/* Mobile Shared Bottom Navigation */}
      <nav
        aria-label="메인 내비게이션"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest border-t-2 border-light-on-surface px-4 py-2"
      >
        <div className="max-w-md mx-auto grid grid-cols-3 gap-2 items-center">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 min-h-[44px] rounded-2xl transition-colors cursor-pointer ${
                  isActive
                    ? `${item.activeBg} ${item.activeText} border-2 border-light-on-surface`
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low border-2 border-transparent'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[18px] ${
                    isActive ? 'material-symbols-filled' : ''
                  }`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="font-label text-[12px] leading-4 font-semibold whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
