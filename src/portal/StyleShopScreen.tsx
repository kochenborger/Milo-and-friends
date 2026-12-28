import React, { useEffect, useState } from 'react';
import { Check, Home, Loader2, Lock, PlayCircle, Star, X } from 'lucide-react';
import { useI18n } from '../i18n/context';
import { showRewardedStarAd } from '../shared/ads';
import { PlayerSprite, ShopItemPreview } from '../shared/components/Sprites';
import { FRIENDS, SHOP_CATEGORIES, SHOP_ITEMS } from '../shared/shop';
import { CharacterId, MiloOutfit, ShopCategory, ShopItem } from '../shared/types';

interface StyleShopScreenProps {
  starBalance: number;
  ownedItems: string[];
  equipped: MiloOutfit;
  onBuy: (item: ShopItem) => void;
  onEquip: (item: ShopItem) => void;
  onEarnRewardedStar: () => void;
  onBack: () => void;
}

export const StyleShopScreen: React.FC<StyleShopScreenProps> = ({
  starBalance,
  ownedItems,
  equipped,
  onBuy,
  onEquip,
  onEarnRewardedStar,
  onBack,
}) => {
  const { t, fmt } = useI18n();
  const [category, setCategory] = useState<ShopCategory>('hat');
  const [previewCharacter, setPreviewCharacter] = useState<CharacterId>('milo');
  const [loadingAd, setLoadingAd] = useState(false);
  const [adFeedback, setAdFeedback] = useState<{
    kind: 'success' | 'info';
    text: string;
  } | null>(null);
  const [showAdPreview, setShowAdPreview] = useState(false);
  const [previewSeconds, setPreviewSeconds] = useState(3);

  const activeFriend =
    FRIENDS.find((f) => f.id === previewCharacter) || FRIENDS[0];
  const items = SHOP_ITEMS.filter((item) => item.category === category);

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

  const isEquipped = (item: ShopItem): boolean =>
    equipped[item.category] === item.itemKey;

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
      <main className="flex flex-1 flex-col overflow-hidden px-4 py-3 lg:mx-auto lg:w-full lg:max-w-5xl lg:flex-row lg:gap-6">
        {/* Live Friend Preview + Switcher */}
        <section className="mb-3 flex shrink-0 flex-col gap-2.5 rounded-[28px] border-2 border-white/90 bg-white/85 px-4 py-3 shadow-[0_8px_20px_rgba(32,58,36,0.12)] lg:mb-0 lg:w-72 lg:justify-center lg:p-6 lg:text-center">
          <div className="flex items-center gap-4 lg:flex-col">
            <div className="h-24 w-24 shrink-0 rounded-3xl border-3 border-white bg-[#dff4ff] p-1 shadow-[0_6px_0_#a9d5eb] lg:h-48 lg:w-48">
              <PlayerSprite
                character={previewCharacter}
                facing="DOWN"
                pushing={false}
                celebrating={false}
                outfit={equipped}
              />
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold text-[#254421]">
                {activeFriend.name}
              </h3>
              <p className="text-xs font-extrabold text-[#4e634c]">
                {t.shop.species[activeFriend.id]} · {activeFriend.gameTitle}
              </p>
              <p className="mt-1 hidden text-xs font-bold leading-snug text-[#4e634c] sm:block">
                {t.shop.sharedOutfitNote}
              </p>
            </div>
          </div>

          <div
            className="grid grid-cols-3 gap-1 rounded-2xl bg-[#eef4eb] p-1"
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
                  className={`toy-btn h-9 rounded-xl font-display text-xs font-bold whitespace-nowrap ${
                    selected
                      ? 'bg-[#46c459] text-white shadow-[0_2px_0_#216b2d]'
                      : 'text-[#445c42] hover:bg-white/70'
                  }`}
                >
                  {friend.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* Category Tabs + Item Grid */}
        <section className="flex min-h-0 flex-1 flex-col gap-3">
          {/* Interactive Segmented Category Tabs */}
          <div
            className="grid shrink-0 grid-cols-4 gap-1.5 rounded-2xl border-2 border-white/80 bg-white/75 p-1.5"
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
                  className={`toy-btn h-10 rounded-xl font-display text-sm font-bold whitespace-nowrap ${
                    active
                      ? 'bg-[#fbbf24] text-[#5c3600] shadow-[0_3px_0_#b46b00]'
                      : 'bg-transparent text-[#4b5e49] hover:bg-white/70'
                  }`}
                >
                  {t.shop.categories[tab.id]}
                </button>
              );
            })}
          </div>

          {/* Scrollable Items */}
          <div className="grid flex-1 grid-cols-2 content-start gap-3 overflow-y-auto pb-2 sm:grid-cols-3">
            {items.map((item) => {
              const owned = ownedItems.includes(item.id);
              const active = isEquipped(item);
              const canAfford = starBalance >= item.price;
              const copy = t.shop.items[item.id] || {
                name: item.name,
                description: item.description,
              };

              return (
                <div
                  key={item.id}
                  className={`flex flex-col items-center justify-between rounded-[24px] border-2 bg-white/95 p-3 text-center shadow-[0_6px_14px_rgba(32,58,36,0.09)] ${
                    active ? 'border-[#46c459]' : 'border-white'
                  }`}
                >
                  <div className="flex flex-col items-center">
                    <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-[#f0f9ff]">
                      <ShopItemPreview
                        item={item}
                        baseOutfit={equipped}
                        character={previewCharacter}
                      />
                    </div>
                    <h4 className="mt-2 font-display text-base font-bold leading-tight text-[#254421]">
                      {copy.name}
                    </h4>
                    <p className="mt-0.5 text-[11px] font-bold leading-snug text-[#5a6c58]">
                      {copy.description}
                    </p>
                  </div>

                  <div className="mt-3 w-full">
                    {active ? (
                      <div className="flex h-10 w-full items-center justify-center gap-1 rounded-xl bg-[#dcfce7] font-display text-sm font-bold text-[#166534]">
                        <Check className="h-4 w-4 stroke-[3]" />
                        <span>{t.shop.equipped}</span>
                      </div>
                    ) : owned ? (
                      <button
                        type="button"
                        onClick={() => onEquip(item)}
                        className="toy-btn flex h-10 w-full items-center justify-center rounded-xl border-2 border-[#257a33] bg-[#46c459] font-display text-sm font-bold text-white shadow-[0_3px_0_#216b2d]"
                      >
                        {t.shop.equip}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuy(item)}
                        className={`toy-btn flex h-10 w-full items-center justify-center gap-1 rounded-xl border-2 font-display text-sm font-bold tabular-nums ${
                          canAfford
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

      {/* Web Preview modal for Rewarded Video Ad (native Android/iOS launches real AdMob) */}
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
