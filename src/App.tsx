import { useCallback, useEffect, useMemo, useState } from 'react';
import { ColorPopGame } from './games/color-pop/ColorPopGame';
import { LEVELS } from './games/magic-blocks/levels';
import { MagicBlocksGame } from './games/magic-blocks/MagicBlocksGame';
import { MemoryMatchGame } from './games/memory-match/MemoryMatchGame';
import { I18nProvider } from './i18n/context';
import { resolveInitialLocale } from './i18n/detect';
import { Locale } from './i18n/types';
import { PortalHome } from './portal/PortalHome';
import { StyleShopScreen } from './portal/StyleShopScreen';
import { AdBannerSlot } from './shared/components/AdBannerSlot';
import { ConfettiCanvas } from './shared/components/ConfettiCanvas';
import { PrivacyModal } from './shared/components/PrivacyModal';
import { OfflineBanner } from './shared/components/PWAInstallButton';
import {
  addRewardedStars,
  applyEarnOnceStars,
  buyShopItem,
  equipShopItem,
} from './shared/shop';
import { sound } from './shared/sound';
import {
  getColorPopTotalStars,
  getMemoryTotalStars,
  getTotalStars,
  loadSaveData,
  persistSaveData,
} from './shared/storage';
import { PortalScreen, SaveData, ShopItem } from './shared/types';

const BG_MEADOW_URL = '/src/assets/images/bg_meadow_sky_1798409987273.jpg';

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<PortalScreen>('PORTAL');
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [confettiState, setConfettiState] = useState<{
    key: number;
    mode: 'sparkle' | 'celebration';
    origin: { x: number; y: number } | null;
  }>({ key: 0, mode: 'sparkle', origin: null });

  const activeLocale: Locale = useMemo(
    () => resolveInitialLocale(save.locale),
    [save.locale]
  );

  useEffect(() => {
    sound.setMuted(save.muted);
    sound.setMusicMuted(save.musicMuted);
  }, [save.muted, save.musicMuted]);

  const updateSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSave((prev) => {
      const next = updater(prev);
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleChangeLocale = useCallback(
    (nextLocale: Locale) => {
      sound.unlock();
      sound.playClick();
      updateSave((prev) => ({ ...prev, locale: nextLocale }));
    },
    [updateSave]
  );

  const handleToggleMute = useCallback(() => {
    sound.unlock();
    updateSave((prev) => {
      const nextMuted = !prev.muted;
      sound.setMuted(nextMuted);
      if (!nextMuted) sound.playClick();
      return { ...prev, muted: nextMuted };
    });
  }, [updateSave]);

  const handleToggleMusic = useCallback(() => {
    sound.unlock();
    updateSave((prev) => {
      const nextMusicMuted = !prev.musicMuted;
      sound.setMusicMuted(nextMusicMuted);
      sound.playClick();
      return { ...prev, musicMuted: nextMusicMuted };
    });
  }, [updateSave]);

  const handleBuyItem = useCallback(
    (item: ShopItem) => {
      const check = buyShopItem(save, item.id);
      if (!check.ok) return;
      sound.unlock();
      sound.playBuy();
      setConfettiState((prev) => ({
        key: prev.key + 1,
        mode: 'sparkle',
        origin: { x: 0.5, y: 0.35 },
      }));
      updateSave((prev) => {
        const result = buyShopItem(prev, item.id);
        return result.ok ? { ...prev, ...result.state } : prev;
      });
    },
    [save, updateSave]
  );

  const handleEquipItem = useCallback(
    (item: ShopItem) => {
      const check = equipShopItem(save, item.id);
      if (!check.ok) return;
      sound.unlock();
      sound.playClick();
      updateSave((prev) => {
        const result = equipShopItem(prev, item.id);
        return result.ok ? { ...prev, ...result.state } : prev;
      });
    },
    [save, updateSave]
  );

  const handleEarnRewardedStar = useCallback(() => {
    sound.unlock();
    sound.playBuy();
    setConfettiState((prev) => ({
      key: prev.key + 1,
      mode: 'sparkle',
      origin: { x: 0.5, y: 0.25 },
    }));
    updateSave((prev) => ({
      ...prev,
      starBalance: addRewardedStars(prev.starBalance, 1),
    }));
  }, [updateSave]);

  const handleCelebrationBurst = useCallback((mode: 'sparkle' | 'celebration') => {
    setConfettiState((prev) => ({
      key: prev.key + 1,
      mode,
      origin: { x: 0.5, y: mode === 'celebration' ? 0.35 : 0.45 },
    }));
  }, []);

  const handleMagicBlocksComplete = useCallback(
    (levelId: number, starsEarned: number, movesCount: number): number => {
      const preview = applyEarnOnceStars(
        save.starBalance,
        save.starsByLevel,
        levelId,
        starsEarned
      );
      updateSave((prev) => {
        const applied = applyEarnOnceStars(
          prev.starBalance,
          prev.starsByLevel,
          levelId,
          starsEarned
        );
        const prevBest = prev.bestMovesByLevel[levelId];
        return {
          ...prev,
          starBalance: applied.nextBalance,
          unlockedLevel: Math.min(
            LEVELS.length,
            Math.max(prev.unlockedLevel, levelId + 1)
          ),
          starsByLevel: applied.nextRecord,
          bestMovesByLevel: {
            ...prev.bestMovesByLevel,
            [levelId]:
              prevBest === undefined ? movesCount : Math.min(prevBest, movesCount),
          },
        };
      });
      return preview.delta;
    },
    [save.starBalance, save.starsByLevel, updateSave]
  );

  const handleMemoryStageComplete = useCallback(
    (stageId: number, starsEarned: number, movesCount: number): number => {
      const preview = applyEarnOnceStars(
        save.starBalance,
        save.memoryStarsByStage,
        stageId,
        starsEarned
      );
      updateSave((prev) => {
        const applied = applyEarnOnceStars(
          prev.starBalance,
          prev.memoryStarsByStage,
          stageId,
          starsEarned
        );
        const prevBest = prev.memoryBestMovesByStage[stageId];
        return {
          ...prev,
          starBalance: applied.nextBalance,
          memoryStarsByStage: applied.nextRecord,
          memoryBestMovesByStage: {
            ...prev.memoryBestMovesByStage,
            [stageId]:
              prevBest === undefined ? movesCount : Math.min(prevBest, movesCount),
          },
        };
      });
      return preview.delta;
    },
    [save.starBalance, save.memoryStarsByStage, updateSave]
  );

  const handleColorPopStageComplete = useCallback(
    (stageId: number, starsEarned: number, finalScore: number): number => {
      const preview = applyEarnOnceStars(
        save.starBalance,
        save.colorPopStarsByStage,
        stageId,
        starsEarned
      );
      updateSave((prev) => {
        const applied = applyEarnOnceStars(
          prev.starBalance,
          prev.colorPopStarsByStage,
          stageId,
          starsEarned
        );
        const prevBest = prev.colorPopBestScoreByStage[stageId];
        return {
          ...prev,
          starBalance: applied.nextBalance,
          colorPopStarsByStage: applied.nextRecord,
          colorPopBestScoreByStage: {
            ...prev.colorPopBestScoreByStage,
            [stageId]:
              prevBest === undefined ? finalScore : Math.max(prevBest, finalScore),
          },
        };
      });
      return preview.delta;
    },
    [save.starBalance, save.colorPopStarsByStage, updateSave]
  );

  const magicBlocksStars = useMemo(() => getTotalStars(save), [save]);
  const memoryStars = useMemo(() => getMemoryTotalStars(save), [save]);
  const colorPopStars = useMemo(() => getColorPopTotalStars(save), [save]);

  const goHome = useCallback(() => {
    sound.playClick();
    setScreen('PORTAL');
  }, []);

  return (
    <I18nProvider locale={activeLocale} onChangeLocale={handleChangeLocale}>
      <div className="relative flex h-full w-full flex-col overflow-hidden">
        <div
          className="pointer-events-none fixed inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url(${BG_MEADOW_URL})`,
            backgroundColor: '#cdeeff',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none fixed inset-0 bg-white/15"
          aria-hidden="true"
        />

        <ConfettiCanvas
          burstKey={confettiState.key}
          mode={confettiState.mode}
          origin={confettiState.origin}
        />

        <div className="relative z-10 min-h-0 flex-1 w-full overflow-hidden">
          {screen === 'PORTAL' && (
            <PortalHome
              starBalance={save.starBalance}
              magicBlocksStars={magicBlocksStars}
              memoryMatchStars={memoryStars}
              colorPopStars={colorPopStars}
              unlockedLevel={save.unlockedLevel}
              outfit={save.equipped}
              muted={save.muted}
              musicMuted={save.musicMuted}
              onOpenMagicBlocks={() => {
                sound.unlock();
                sound.playClick();
                setScreen('MAGIC_BLOCKS');
              }}
              onOpenMemoryMatch={() => {
                sound.unlock();
                sound.playClick();
                setScreen('MEMORY_MATCH');
              }}
              onOpenColorPop={() => {
                sound.unlock();
                sound.playClick();
                setScreen('COLOR_POP');
              }}
              onOpenStyleShop={() => {
                sound.unlock();
                sound.playClick();
                setScreen('STYLE_SHOP');
              }}
              onToggleMute={handleToggleMute}
              onToggleMusic={handleToggleMusic}
              onOpenPrivacy={() => {
                sound.playClick();
                setShowPrivacy(true);
              }}
            />
          )}

          {screen === 'STYLE_SHOP' && (
            <StyleShopScreen
              starBalance={save.starBalance}
              ownedItems={save.ownedItems}
              equipped={save.equipped}
              onBuy={handleBuyItem}
              onEquip={handleEquipItem}
              onEarnRewardedStar={handleEarnRewardedStar}
              onBack={goHome}
            />
          )}

          {screen === 'MAGIC_BLOCKS' && (
            <MagicBlocksGame
              unlockedLevel={save.unlockedLevel}
              starsByLevel={save.starsByLevel}
              bestMovesByLevel={save.bestMovesByLevel}
              totalStars={magicBlocksStars}
              outfit={save.equipped}
              muted={save.muted}
              musicMuted={save.musicMuted}
              onLevelComplete={handleMagicBlocksComplete}
              onCelebrationBurst={handleCelebrationBurst}
              onToggleMute={handleToggleMute}
              onToggleMusic={handleToggleMusic}
              onBackToPortal={goHome}
            />
          )}

          {screen === 'MEMORY_MATCH' && (
            <MemoryMatchGame
              starsByStage={save.memoryStarsByStage}
              bestMovesByStage={save.memoryBestMovesByStage}
              outfit={save.equipped}
              muted={save.muted}
              musicMuted={save.musicMuted}
              onStageComplete={handleMemoryStageComplete}
              onCelebrationBurst={handleCelebrationBurst}
              onToggleMute={handleToggleMute}
              onToggleMusic={handleToggleMusic}
              onBackToPortal={goHome}
            />
          )}

          {screen === 'COLOR_POP' && (
            <ColorPopGame
              starsByStage={save.colorPopStarsByStage}
              bestScoreByStage={save.colorPopBestScoreByStage}
              outfit={save.equipped}
              muted={save.muted}
              musicMuted={save.musicMuted}
              onStageComplete={handleColorPopStageComplete}
              onCelebrationBurst={handleCelebrationBurst}
              onToggleMute={handleToggleMute}
              onToggleMusic={handleToggleMusic}
              onBackToPortal={goHome}
            />
          )}
        </div>

        <AdBannerSlot muted={save.muted} />
        <OfflineBanner />
        {showPrivacy && <PrivacyModal onClose={() => setShowPrivacy(false)} />}
      </div>
    </I18nProvider>
  );
}
