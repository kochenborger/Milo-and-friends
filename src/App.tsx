import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ColorPopGame } from './games/color-pop/ColorPopGame';
import { LEVELS } from './games/magic-blocks/levels';
import { MagicBlocksGame } from './games/magic-blocks/MagicBlocksGame';
import { MemoryMatchGame } from './games/memory-match/MemoryMatchGame';
import { StarRunGame } from './games/star-run/StarRunGame';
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
  shouldRedirectToStyleShopOnFirstStar,
} from './shared/shop';
import { sound } from './shared/sound';
import {
  getColorPopTotalStars,
  getMemoryTotalStars,
  getPlatformTotalStars,
  getStarRunTotalStars,
  getTotalStars,
  loadSaveData,
  persistSaveData,
} from './shared/storage';
import { CharacterId, PortalScreen, SaveData, ShopCategory, ShopItem } from './shared/types';

const BG_MEADOW_URL = '/src/assets/images/bg_meadow_sky_1798409987273.jpg';

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<PortalScreen>('PORTAL');
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [shopEntry, setShopEntry] = useState<{
    character: CharacterId;
    category: ShopCategory;
    spotlight: boolean;
  }>({ character: 'milo', category: 'hat', spotlight: false });
  const [confettiState, setConfettiState] = useState<{
    key: number;
    mode: 'sparkle' | 'celebration';
    origin: { x: number; y: number } | null;
  }>({ key: 0, mode: 'sparkle', origin: null });
  const shopRedirectTimerRef = useRef<number | null>(null);

  const clearShopRedirectTimer = useCallback(() => {
    if (shopRedirectTimerRef.current !== null) {
      window.clearTimeout(shopRedirectTimerRef.current);
      shopRedirectTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearShopRedirectTimer(), [clearShopRedirectTimer]);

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
    (item: ShopItem, character: CharacterId) => {
      const check = buyShopItem(save, item.id, character);
      if (!check.ok) return;
      sound.unlock();
      sound.playBuy();
      setConfettiState((prev) => ({
        key: prev.key + 1,
        mode: 'sparkle',
        origin: { x: 0.5, y: 0.35 },
      }));
      updateSave((prev) => {
        const result = buyShopItem(prev, item.id, character);
        return result.ok ? { ...prev, ...result.state } : prev;
      });
    },
    [save, updateSave]
  );

  const handleEquipItem = useCallback(
    (item: ShopItem, character: CharacterId) => {
      const check = equipShopItem(save, item.id, character);
      if (!check.ok) return;
      sound.unlock();
      sound.playClick();
      updateSave((prev) => {
        const result = equipShopItem(prev, item.id, character);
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

  const scheduleFirstStarShopRedirect = useCallback(
    (sourceChar: CharacterId) => {
      clearShopRedirectTimer();
      shopRedirectTimerRef.current = window.setTimeout(() => {
        shopRedirectTimerRef.current = null;
        setShopEntry({
          character: sourceChar,
          category: 'accessory',
          spotlight: true,
        });
        setScreen('STYLE_SHOP');
      }, 1050);
    },
    [clearShopRedirectTimer]
  );

  const handleMagicBlocksComplete = useCallback(
    (levelId: number, starsEarned: number, movesCount: number): number => {
      const prevTotal = getPlatformTotalStars(save);
      const preview = applyEarnOnceStars(
        save.starBalance,
        save.starsByLevel,
        levelId,
        starsEarned
      );
      const triggerRedirect = shouldRedirectToStyleShopOnFirstStar(
        prevTotal,
        preview.delta,
        Boolean(save.firstStarShopRedirectDone)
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
          firstStarShopRedirectDone: prev.firstStarShopRedirectDone || triggerRedirect,
        };
      });
      if (triggerRedirect) {
        scheduleFirstStarShopRedirect('milo');
      }
      return preview.delta;
    },
    [save, updateSave, scheduleFirstStarShopRedirect]
  );

  const handleMemoryStageComplete = useCallback(
    (stageId: number, starsEarned: number, movesCount: number): number => {
      const prevTotal = getPlatformTotalStars(save);
      const preview = applyEarnOnceStars(
        save.starBalance,
        save.memoryStarsByStage,
        stageId,
        starsEarned
      );
      const triggerRedirect = shouldRedirectToStyleShopOnFirstStar(
        prevTotal,
        preview.delta,
        Boolean(save.firstStarShopRedirectDone)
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
          firstStarShopRedirectDone: prev.firstStarShopRedirectDone || triggerRedirect,
        };
      });
      if (triggerRedirect) {
        scheduleFirstStarShopRedirect('pip');
      }
      return preview.delta;
    },
    [save, updateSave, scheduleFirstStarShopRedirect]
  );

  const handleColorPopStageComplete = useCallback(
    (stageId: number, starsEarned: number, finalScore: number): number => {
      const prevTotal = getPlatformTotalStars(save);
      const preview = applyEarnOnceStars(
        save.starBalance,
        save.colorPopStarsByStage,
        stageId,
        starsEarned
      );
      const triggerRedirect = shouldRedirectToStyleShopOnFirstStar(
        prevTotal,
        preview.delta,
        Boolean(save.firstStarShopRedirectDone)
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
          firstStarShopRedirectDone: prev.firstStarShopRedirectDone || triggerRedirect,
        };
      });
      if (triggerRedirect) {
        scheduleFirstStarShopRedirect('luna');
      }
      return preview.delta;
    },
    [save, updateSave, scheduleFirstStarShopRedirect]
  );

  const handleStarRunStageComplete = useCallback(
    (stageId: number, starsEarned: number, elapsedMs: number): number => {
      const prevTotal = getPlatformTotalStars(save);
      const preview = applyEarnOnceStars(
        save.starBalance,
        save.starRunStarsByStage,
        stageId,
        Math.min(1, starsEarned)
      );
      const triggerRedirect = shouldRedirectToStyleShopOnFirstStar(
        prevTotal,
        preview.delta,
        Boolean(save.firstStarShopRedirectDone)
      );
      updateSave((prev) => {
        const applied = applyEarnOnceStars(
          prev.starBalance,
          prev.starRunStarsByStage,
          stageId,
          Math.min(1, starsEarned)
        );
        const prevBest = prev.starRunBestTimeByStage[stageId];
        return {
          ...prev,
          starBalance: applied.nextBalance,
          starRunStarsByStage: applied.nextRecord,
          starRunBestTimeByStage: {
            ...prev.starRunBestTimeByStage,
            [stageId]:
              prevBest === undefined ? elapsedMs : Math.min(prevBest, elapsedMs),
          },
          firstStarShopRedirectDone: prev.firstStarShopRedirectDone || triggerRedirect,
        };
      });
      if (triggerRedirect) {
        scheduleFirstStarShopRedirect('koko');
      }
      return preview.delta;
    },
    [save, updateSave, scheduleFirstStarShopRedirect]
  );

  const magicBlocksStars = useMemo(() => getTotalStars(save), [save]);
  const memoryStars = useMemo(() => getMemoryTotalStars(save), [save]);
  const colorPopStars = useMemo(() => getColorPopTotalStars(save), [save]);
  const starRunStars = useMemo(() => getStarRunTotalStars(save), [save]);

  const goHome = useCallback(() => {
    clearShopRedirectTimer();
    sound.playClick();
    setShopEntry((prev) => ({ ...prev, spotlight: false }));
    setScreen('PORTAL');
  }, [clearShopRedirectTimer]);

  return (
    <I18nProvider locale={activeLocale} onChangeLocale={handleChangeLocale}>
      <div className="relative flex h-dvh max-h-dvh w-full flex-col overflow-hidden">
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
              starRunStars={starRunStars}
              unlockedLevel={save.unlockedLevel}
              equippedByCharacter={save.equippedByCharacter}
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
              onOpenStarRun={() => {
                sound.unlock();
                sound.playClick();
                setScreen('STAR_RUN');
              }}
              onOpenStyleShop={() => {
                clearShopRedirectTimer();
                sound.unlock();
                sound.playClick();
                setShopEntry({ character: 'milo', category: 'costume', spotlight: false });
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
              ownedItemsByCharacter={save.ownedItemsByCharacter}
              equippedByCharacter={save.equippedByCharacter}
              initialCharacter={shopEntry.character}
              initialCategory={shopEntry.category}
              spotlightFirstBuy={shopEntry.spotlight}
              onDismissSpotlight={() =>
                setShopEntry((prev) => ({ ...prev, spotlight: false }))
              }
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
              outfit={save.equippedByCharacter.milo}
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
              equippedByCharacter={save.equippedByCharacter}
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
              outfit={save.equippedByCharacter.luna}
              muted={save.muted}
              musicMuted={save.musicMuted}
              onStageComplete={handleColorPopStageComplete}
              onCelebrationBurst={handleCelebrationBurst}
              onToggleMute={handleToggleMute}
              onToggleMusic={handleToggleMusic}
              onBackToPortal={goHome}
            />
          )}

          {screen === 'STAR_RUN' && (
            <StarRunGame
              starsByStage={save.starRunStarsByStage}
              bestTimeByStage={save.starRunBestTimeByStage}
              outfit={save.equippedByCharacter.koko}
              muted={save.muted}
              musicMuted={save.musicMuted}
              onStageComplete={handleStarRunStageComplete}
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
