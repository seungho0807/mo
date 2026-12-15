import { useState } from 'react';
import { AppShell } from './components/AppShell';
import { ExploreDrawScreen } from './components/ExploreDrawScreen';
import { FoodEncyclopediaScreen } from './components/FoodEncyclopediaScreen';
import { HomeExploreScreen } from './components/HomeExploreScreen';
import { WhatToEatScreen } from './components/WhatToEatScreen';
import { useGameState } from './hooks/useGameState';
import type { DrawResult, FoodItem, ScreenTab, ZoneId } from './types/food';

export default function App() {
  const {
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
  } = useGameState();

  const [activeTab, setActiveTab] = useState<ScreenTab>('explore');
  const [activeDraw, setActiveDraw] = useState<{
    zoneId: ZoneId;
    result: DrawResult;
  } | null>(null);
  const [recommendInitialFoodId, setRecommendInitialFoodId] = useState<
    string | null
  >(null);

  const handleExploreZone = (zoneId: ZoneId) => {
    const result =
      state.energy > 0
        ? drawFromZone(zoneId)
        : rechargeAndDrawFromZone(zoneId);
    if (result) {
      setActiveDraw({ zoneId, result });
    }
  };

  const handleDrawAgain = () => {
    if (!activeDraw) return;
    const result = drawFromZone(activeDraw.zoneId, activeDraw.result.food.id);
    if (result) {
      setActiveDraw({ zoneId: activeDraw.zoneId, result });
    }
  };

  const handleRechargeAndDraw = () => {
    if (!activeDraw) return;
    const result = rechargeAndDrawFromZone(
      activeDraw.zoneId,
      activeDraw.result.food.id
    );
    setActiveDraw({ zoneId: activeDraw.zoneId, result });
  };

  const handleSelectTab = (tab: ScreenTab) => {
    setActiveDraw(null);
    if (tab !== 'recommend') {
      setRecommendInitialFoodId(null);
    }
    setActiveTab(tab);
  };

  const handlePickForToday = (food: FoodItem) => {
    setRecommendInitialFoodId(food.id);
    setActiveDraw(null);
    setActiveTab('recommend');
  };

  if (activeDraw) {
    return (
      <ExploreDrawScreen
        zoneId={activeDraw.zoneId}
        drawResult={activeDraw.result}
        energy={state.energy}
        maxEnergy={state.maxEnergy}
        isFavorite={state.favorites.includes(activeDraw.result.food.id)}
        onToggleFavorite={toggleFavorite}
        onBack={() => setActiveDraw(null)}
        onDrawAgain={handleDrawAgain}
        onRechargeAndDraw={handleRechargeAndDraw}
        onOpenEncyclopedia={() => {
          setActiveDraw(null);
          setActiveTab('encyclopedia');
        }}
      />
    );
  }

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      rankInfo={rankInfo}
      energy={state.energy}
      maxEnergy={state.maxEnergy}
      onRechargeEnergy={rechargeEnergy}
      onResetCollection={resetCollection}
    >
      {activeTab === 'explore' && (
        <HomeExploreScreen
          unlockedCount={unlockedCount}
          totalCount={totalCount}
          energy={state.energy}
          getZoneProgress={getZoneProgress}
          onExploreZone={handleExploreZone}
          onGoRecommend={() => handleSelectTab('recommend')}
          onRechargeEnergy={rechargeEnergy}
        />
      )}

      {activeTab === 'encyclopedia' && (
        <FoodEncyclopediaScreen
          foods={allFoods}
          counts={state.counts}
          favorites={state.favorites}
          unlockedCount={unlockedCount}
          totalCount={totalCount}
          progressPercent={progressPercent}
          rankInfo={rankInfo}
          onToggleFavorite={toggleFavorite}
          onAddCustomFood={addCustomFood}
          onRemoveCustomFood={removeCustomFood}
          onExploreZone={handleExploreZone}
          onPickForToday={handlePickForToday}
        />
      )}

      {activeTab === 'recommend' && (
        <WhatToEatScreen
          foods={allFoods}
          counts={state.counts}
          favorites={state.favorites}
          initialFoodId={recommendInitialFoodId}
          confirmedMeals={state.confirmedMeals}
          onToggleFavorite={toggleFavorite}
          onConfirmMeal={confirmMeal}
          onRateConfirmedMeal={rateConfirmedMeal}
        />
      )}
    </AppShell>
  );
}
