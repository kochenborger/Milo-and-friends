import React, { useEffect, useState } from 'react';
import {
  Check,
  Hand,
  Home,
  Loader2,
  Lock,
  PlayCircle,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/context';
import { showRewardedStarAd } from '../shared/ads';
import { PlayerSprite, ShopItemPreview } from '../shared/components/Sprites';
import {
  FRIENDS,
  getItemsForCharacter,
  SHOP_CATEGORIES,
} from '../shared/shop';
import { CharacterId, MiloOutfit, ShopCategory, ShopItem } from '../shared/types';

const SHOP_STAGE_BG_URL = '/src/assets/images/shop_stage_bg_1798496002549.jpg';

const FRIEND_PORTRAIT_URLS: Record<CharacterId, string> = {
  milo: '/src/assets/images/shop_portrait_milo_1798499610781.jpg',
  pip: '/src/assets/images/shop_portrait_pip_1798499610647.jpg',
  luna: '/src/assets/images/shop_portrait_luna_1798499611543.jpg',
  koko: '/src/assets/images/shop_portrait_koko_1798564381706.jpg',
};

interface StyleShopScreenProps {
  starBalance: number;
  ownedItemsByCharacter: Record<CharacterId, string[]>;
  equippedByCharacter: Record<CharacterId, MiloOutfit>;
  initialCharacter?: CharacterId;
  initialCategory?: ShopCategory;
  spotlightFirstBuy?: boolean;
  onDismissSpotlight?: () => void;
  onBuy: (item: ShopItem, character: CharacterId) => void;
  onEquip: (item: ShopItem, character: CharacterId) => void;
  onEarnRewardedStar: () => void;
  onBack: () => void;
}

export const StyleShopScreen: React.FC<StyleShopScreenProps> = ({
  starBalance,
  ownedItemsByCharacter,
  equippedByCharacter,
  initialCharacter = 'milo',
  initialCategory = 'costume',
  spotlightFirstBuy = false,
  onDismissSpotlight,
  onBuy,
  onEquip,
  onEarnRewardedStar,
  onBack,
}) => {
  const { t, fmt } = useI18n();
  const [category, setCategory] = useState<ShopCategory>(initialCategory);
  const [previewCharacter, setPreviewCharacter] = useState<CharacterId>(initialCharacter);
  const [stageBgFailed, setStageBgFailed] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState<Record<CharacterId, boolean>>({
    milo: false,
    pip: false,
    luna: false,
    koko: false,
  });
  const [loadingAd, setLoadingAd] = useState(false);
  const [adFeedback, setAdFeedback] = useState<{
    kind: 'success' | 'info';
    text: string;
  } | null>(null);
  const [showAdPreview, setShowAdPreview] = useState(false);
  const [previewSeconds, setPreviewSeconds] = useState(3);

  const activeFriend =
    FRIENDS.find((f) => f.id === previewCharacter) || FRIENDS[0];
  const ownedItems = ownedItemsByCharacter[previewCharacter] || [];
  const equipped = equippedByCharacter[previewCharacter];
  const items = getItemsForCharacter(previewCharacter, category);
  const allCharItems = getItemsForCharacter(previewCharacter);

  useEffect(() => {
    if (!adFeedback) return;
    const timer = window.setTimeout(() => setAdFeedback(null), 2800);
    return () => window.clearTimeout(timer);
  }, [adFeedback]);

  useEffect(() => {
    if (!showAdPreview || previewSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setPreviewSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [showAdPreview, previewSeconds]);

  const handleWatchAd = async () => {
    if (loadingAd) return;
    setLoadingAd(true);
    setAdFeedback(null);
    const result = await showRewardedStarAd();
    setLoadingAd(false);

    if (result === 'REWARDED') {
      onEarnRewardedStar();
      setAdFeedback({ kind: 'success', text: t.shop.adSuccess });
    } else if (result === 'WEB_PREVIEW') {
      setPreviewSeconds(3);
      setShowAdPreview(true);
    } else if (result === 'DISMISSED') {
      setAdFeedback({ kind: 'info', text: t.shop.adDismissed });
    } else {
      setAdFeedback({ kind: 'info', text: t.shop.adUnavailable });
    }
  };

  const handleClaimPreviewStar = () => {
    setShowAdPreview(false);
    onEarnRewardedStar();
    setAdFeedback({ kind: 'success', text: t.shop.adSuccess });
  };

  const isEquipped = (item: ShopItem): boolean => {
    if (item.category === 'costume') {
      return equipped.costume === item.itemKey;
    }
    return equipped.costume === 'none' && equipped[item.category] === item.itemKey;
  };

  const spotlightItemId = spotlightFirstBuy
    ? items.find((i) => !ownedItems.includes(i.id) && i.price === 1)?.id ?? null
    : null;

  const hasAnySpotlight =
    spotlightFirstBuy &&
    starBalance >= 1 &&
    allCharItems.some((i) => i.price === 1 && !ownedItems.includes(i.id));

  const handleBuyItem = (item: ShopItem) => {
    onBuy(item, previewCharacter);
    if (spotlightFirstBuy) {
      onDismissSpotlight?.();
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col">
      {/* Header */}
      <header className="pt-safe z-20 flex w-full shrink-0 items-center justify-between gap-2 border-b border-white/60 bg-white/80 px-3 py-2.5 backdrop-blur-md sm:gap-3 sm:px-4">
        <button
          type="button"
          onClick={onBack}
          className="toy-btn flex h-11 items-center gap-1.5 rounded-2xl border-2 border-[#d1e2c5] bg-white px-3 font-display text-sm font-bold text-[#2f4b2b] shadow-[0_3px_0_#b6caa8] whitespace-nowrap shrink-0 sm:px-3.5 sm:text-base"
          aria-label={t.common.goHomeLabel}
        >
          <Home className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">{t.common.home}</span>
        </button>

        <h2 className="truncate font-display text-lg font-bold text-[#284724] whitespace-nowrap sm:text-xl">
          {t.shop.title}
        </h2>

        <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
          <div
            className="flex h-11 items-center gap-1 rounded-2xl border-2 border-[#facc15] bg-[#fffbe0] px-2.5 text-sm font-extrabold text-[#784900] shadow-[0_3px_0_#d4a017] tabular-nums shrink-0 sm:px-3"
            aria-label={`${starBalance} ${t.common.stars}`}
          >
            <Star className="h-4 w-4 fill-[#fbbf24] text-[#b45309]" />
            <span>{starBalance}</span>
          </div>

          <button
            type="button"
            disabled={loadingAd}
            onClick={() => {
              void handleWatchAd();
            }}
            className="toy-btn flex h-11 items-center gap-1 rounded-2xl border-2 border-[#257a33] bg-[#46c459] px-2.5 font-display text-xs font-bold text-white shadow-[0_3px_0_#216b2d] hover:bg-[#52d165] disabled:opacity-60 whitespace-nowrap shrink-0 sm:gap-1.5 sm:px-3.5 sm:text-sm"
            aria-label={t.shop.plusStarsAria}
          >
            {loadingAd ? (
              <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            ) : (
              <PlayCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{t.shop.plusStars}</span>
          </button>
        </div>
      </header>

      {adFeedback && (
        <div className="pointer-events-none fixed left-1/2 top-18 z-40 -translate-x-1/2 px-4">
          <p
            className={`animate-pop-in rounded-2xl border-2 px-4 py-1.5 text-center font-display text-sm font-bold shadow-md whitespace-nowrap ${
              adFeedback.kind === 'success'
                ? 'border-[#257a33] bg-[#dcfce7] text-[#166534]'
                : 'border-[#f59e0b] bg-[#fffbeb] text-[#92400e]'
            }`}
          >
            {adFeedback.text}
          </p>
        </div>
      )}

      {/* Main Content */}
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden px-3 py-2.5 sm:px-4 sm:py-3 lg:mx-auto lg:w-full lg:max-w-6xl lg:flex-row lg:gap-6">
        {/* Storybook Stage Preview + Illustrated Friend Picker */}
        <section className="mb-2.5 flex shrink-0 flex-col gap-2 rounded-[28px] border-2 border-[#f3dfbe] bg-[#fffaf0]/92 p-2.5 shadow-[0_8px_20px_rgba(92,58,28,0.14)] sm:p-3 lg:mb-0 lg:w-84 lg:justify-between lg:p-4">
          <div className="relative flex h-36 w-full items-end justify-center overflow-hidden rounded-[22px] border-3 border-[#e5c99f] bg-gradient-to-b from-[#fef3c7] via-[#fde68a]/40 to-[#d6b286] shadow-inner sm:h-44 lg:h-72">
            {!stageBgFailed && (
              <img
                src={SHOP_STAGE_BG_URL}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                onError={() => setStageBgFailed(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
            )}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#6b4423]/35 to-transparent"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute bottom-2 h-4 w-24 rounded-full bg-[#3f2511]/25 blur-[2px] lg:bottom-4 lg:h-5 lg:w-36"
              aria-hidden="true"
            />
            <div className="relative z-10 mb-0.5 h-32 w-32 sm:h-40 sm:w-40 lg:mb-2 lg:h-58 lg:w-58">
              <PlayerSprite
                character={previewCharacter}
                facing="DOWN"
                pushing={false}
                celebrating={hasAnySpotlight}
                outfit={equipped}
              />
            </div>

            {/* Illustrated Storybook Portrait Emblem */}
            <div className="absolute left-2.5 top-2.5 z-10 flex items-center gap-2 rounded-2xl border-2 border-white/90 bg-[#fffaf0]/92 p-1 pr-2.5 shadow-sm backdrop-blur-xs">
              <div className="h-9 w-9 overflow-hidden rounded-xl border border-[#e5c99f] bg-[#fff4df] sm:h-10 sm:w-10">
                {!portraitFailed[previewCharacter] ? (
                  <img
                    src={FRIEND_PORTRAIT_URLS[previewCharacter]}
                    alt={`${activeFriend.name} — ${t.shop.species[activeFriend.id]}`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setPortraitFailed((prev) => ({
                        ...prev,
                        [previewCharacter]: true,
                      }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <PlayerSprite
                    character={previewCharacter}
                    facing="DOWN"
                    pushing={false}
                    celebrating={false}
                    outfit={equipped}
                  />
                )}
              </div>
              <div>
                <h3 className="font-display text-sm font-bold leading-none text-[#4d2c12] sm:text-base">
                  {activeFriend.name}
                </h3>
                <p className="mt-0.5 text-[10px] font-extrabold text-[#7c5338]">
                  {t.shop.species[activeFriend.id]}
                </p>
              </div>
            </div>

            {/* Exclusive Badge */}
            <span className="absolute right-2.5 top-2.5 z-10 rounded-xl border border-white/80 bg-[#fffaf0]/90 px-2 py-1 text-[10px] font-extrabold text-[#6c4b2c] shadow-sm">
              {fmt(t.shop.exclusiveBadge, { name: activeFriend.name })}
            </span>
          </div>

          <p className="hidden text-center text-xs font-bold leading-snug text-[#6c4b2c] lg:block">
            {t.shop.sharedOutfitNote}
          </p>

          {/* Illustrated Friend Selector Cards */}
          <div
            className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#ebd7b8] bg-[#f6ebd7] p-1.5 sm:grid-cols-4 lg:grid-cols-2"
            role="tablist"
            aria-label={t.shop.chooseFriendLabel}
          >
            {FRIENDS.map((friend) => {
              const selected = friend.id === previewCharacter;
              return (
                <button
                  key={friend.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setPreviewCharacter(friend.id)}
                  className={`toy-btn flex items-center justify-center gap-1.5 rounded-xl px-1.5 py-1.5 font-display text-xs font-bold whitespace-nowrap sm:text-sm ${
                    selected
                      ? 'bg-[#46c459] text-white shadow-[0_3px_0_#216b2d]'
                      : 'bg-white/60 text-[#6c4b2c] hover:bg-white'
                  }`}
                >
                  <div className="h-7 w-7 shrink-0 overflow-hidden rounded-lg border border-white/90 bg-[#fff4df] sm:h-8 sm:w-8">
                    {!portraitFailed[friend.id] ? (
                      <img
                        src={FRIEND_PORTRAIT_URLS[friend.id]}
                        alt={friend.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setPortraitFailed((prev) => ({
                            ...prev,
                            [friend.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <PlayerSprite
                        character={friend.id}
                        facing="DOWN"
                        pushing={false}
                        celebrating={false}
                        outfit={equippedByCharacter[friend.id]}
                      />
                    )}
                  </div>
                  <span className="truncate">{friend.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Category Tabs + Exclusive Item Grid */}
        <section className="flex min-h-0 flex-1 flex-col gap-2.5">
          {hasAnySpotlight && (
            <div className="animate-pop-in flex shrink-0 items-center gap-2.5 rounded-2xl border-2 border-[#eab308] bg-gradient-to-r from-[#fef9c3] via-[#fef08a] to-[#fde047] px-3 py-2 text-[#713f12] shadow-[0_4px_0_#ca8a04]">
              <Sparkles className="h-5 w-5 shrink-0 text-[#a16207]" />
              <p className="min-w-0 flex-1 text-xs font-extrabold leading-snug sm:text-sm">
                {t.shop.firstStarBanner}
              </p>
              {onDismissSpotlight && (
                <button
                  type="button"
                  onClick={onDismissSpotlight}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/75 text-[#713f12] hover:bg-white"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

          {/* 5 Scrollable Single-Line Category Tabs */}
          <div
            className="flex shrink-0 gap-1.5 overflow-x-auto rounded-2xl border-2 border-[#f3dfbe] bg-[#fffaf0]/88 p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tablist"
            aria-label={t.shop.categoriesLabel}
          >
            {SHOP_CATEGORIES.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(tab.id)}
                  className={`toy-btn h-10 shrink-0 rounded-xl px-3.5 font-display text-xs font-bold whitespace-nowrap sm:flex-1 sm:px-2 sm:text-sm ${
                    active
                      ? 'bg-[#fbbf24] text-[#5c3600] shadow-[0_3px_0_#b46b00]'
                      : 'bg-transparent text-[#6c4b2c] hover:bg-white/70'
                  }`}
                >
                  {t.shop.categories[tab.id]}
                </button>
              );
            })}
          </div>

          {/* Scrollable Exclusive Items */}
          <div className="grid min-h-0 flex-1 grid-cols-2 content-start gap-2.5 overflow-y-auto pb-2 sm:grid-cols-3 sm:gap-3">
            {items.map((item) => {
              const owned = ownedItems.includes(item.id);
              const active = isEquipped(item);
              const canAfford = starBalance >= item.price;
              const isSpotlighted = item.id === spotlightItemId && canAfford && !owned;
              const isStarter = item.price === 1 && !owned;
              const copy = t.shop.items[item.id] || {
                name: item.name,
                description: item.description,
              };

              return (
                <div
                  key={item.id}
                  className={`relative flex flex-col items-center justify-between rounded-[24px] border-2 bg-[#fffdf9]/96 p-2.5 text-center shadow-[0_6px_14px_rgba(92,58,28,0.1)] transition-all sm:p-3 ${
                    isSpotlighted
                      ? 'z-10 border-[#eab308] ring-3 ring-[#facc15] ring-offset-2 ring-offset-[#fff7e6]'
                      : active
                        ? 'border-[#46c459]'
                        : 'border-[#f3e5cf]'
                  }`}
                >
                  {isStarter && !isSpotlighted && (
                    <span className="absolute right-2 top-2 z-10 rounded-lg bg-[#dcfce7] px-1.5 py-0.5 text-[10px] font-extrabold text-[#166534]">
                      {t.shop.starterPriceTag}
                    </span>
                  )}

                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-24 w-24 items-center justify-center rounded-2xl border-2 p-1 shadow-inner sm:h-28 sm:w-28 ${
                        isSpotlighted
                          ? 'border-[#facc15] bg-gradient-to-b from-[#fef9c3] to-[#fde68a]/65'
                          : item.category === 'costume'
                            ? 'border-[#e9d5ff] bg-gradient-to-b from-[#faf5ff] to-[#f3e8ff]/70'
                            : 'border-[#f0dec2] bg-gradient-to-b from-[#fffaf0] to-[#f4e4c7]/70'
                      }`}
                    >
                      <ShopItemPreview
                        item={item}
                        baseOutfit={equipped}
                        character={previewCharacter}
                      />
                    </div>
                    <h4 className="mt-2 font-display text-sm font-bold leading-tight text-[#4d2c12] sm:text-base">
                      {copy.name}
                    </h4>
                    <p className="mt-0.5 text-[10px] font-bold leading-snug text-[#7c5a3e] sm:text-[11px]">
                      {copy.description}
                    </p>
                  </div>

                  <div className="relative mt-2.5 w-full">
                    {isSpotlighted && (
                      <span
                        className="pointer-events-none absolute -top-7 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border-2 border-[#a16207] bg-[#fde047] px-2 py-0.5 font-display text-[11px] font-bold leading-none text-[#713f12] shadow-md whitespace-nowrap animate-bounce"
                        aria-hidden="true"
                      >
                        <Hand className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.shop.firstBuyTag}</span>
                      </span>
                    )}

                    {active ? (
                      <div className="flex h-10 w-full items-center justify-center gap-1 rounded-xl bg-[#dcfce7] font-display text-sm font-bold text-[#166534]">
                        <Check className="h-4 w-4 stroke-[3]" />
                        <span>{t.shop.equipped}</span>
                      </div>
                    ) : owned ? (
                      <button
                        type="button"
                        onClick={() => onEquip(item, previewCharacter)}
                        className="toy-btn flex h-10 w-full items-center justify-center rounded-xl border-2 border-[#257a33] bg-[#46c459] font-display text-sm font-bold text-white shadow-[0_3px_0_#216b2d]"
                      >
                        {t.shop.equip}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => handleBuyItem(item)}
                        className={`toy-btn flex h-10 w-full items-center justify-center gap-1 rounded-xl border-2 font-display text-sm font-bold tabular-nums ${
                          isSpotlighted
                            ? 'border-[#b45309] bg-gradient-to-b from-[#fde047] to-[#f59e0b] text-[#451a03] shadow-[0_3px_0_#92400e]'
                            : canAfford
                              ? 'border-[#c27803] bg-[#fbbf24] text-[#5c3600] shadow-[0_3px_0_#b46b00]'
                              : 'cursor-not-allowed border-[#d6dce0] bg-[#eef2f4] text-[#7b8994]'
                        }`}
                      >
                        {!canAfford && <Lock className="h-3.5 w-3.5" />}
                        <Star
                          className={`h-3.5 w-3.5 ${
                            canAfford
                              ? 'fill-[#784900] text-[#784900]'
                              : 'fill-[#94a3b8] text-[#94a3b8]'
                          }`}
                        />
                        <span>{item.price}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Web Preview modal for Rewarded Video Ad */}
      {showAdPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={t.shop.adPreviewTitle}
        >
          <div className="animate-pop-in relative flex w-full max-w-sm flex-col items-center rounded-[32px] border-4 border-[#fde047] bg-[#fffef5] p-6 text-center shadow-[0_12px_0_#d9a326,0_24px_48px_rgba(20,30,15,0.3)]">
            <button
              type="button"
              onClick={() => setShowAdPreview(false)}
              className="toy-btn absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#e5e7eb] bg-white text-[#4b5563]"
              aria-label={t.shop.closeAdPreview}
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#fef08a] text-[#b45309] shadow-inner">
              <PlayCircle className="h-9 w-9" />
            </div>

            <p className="text-xs font-extrabold tracking-wide text-[#92400e]">
              {t.shop.adPreviewBadge}
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold text-[#254421]">
              {t.shop.adPreviewTitle}
            </h3>
            <p className="mt-1.5 text-xs font-bold leading-snug text-[#4e634c]">
              {t.shop.adPreviewDesc}
            </p>

            <div className="my-4 h-3 w-full overflow-hidden rounded-full border-2 border-[#facc15] bg-[#fef9c3]">
              <div
                className="h-full rounded-full bg-[#46c459] transition-all duration-700"
                style={{ width: `${((3 - previewSeconds) / 3) * 100}%` }}
              />
            </div>

            {previewSeconds > 0 ? (
              <div className="flex h-12 w-full items-center justify-center rounded-2xl border-2 border-[#d6dce0] bg-[#eef2f4] font-display text-base font-bold text-[#52606d] tabular-nums">
                {fmt(t.shop.adPreviewPlaying, { seconds: previewSeconds })}
              </div>
            ) : (
              <button
                type="button"
                onClick={handleClaimPreviewStar}
                className="toy-btn flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-[#257a33] bg-[#46c459] font-display text-base font-bold text-white shadow-[0_4px_0_#216b2d] hover:bg-[#52d165]"
              >
                <Star className="h-5 w-5 fill-[#fef08a] text-[#784900]" />
                <span>{t.shop.adPreviewClaim}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
