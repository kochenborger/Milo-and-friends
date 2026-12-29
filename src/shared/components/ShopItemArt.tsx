import React from 'react';
import { DEFAULT_OUTFIT_BY_CHARACTER } from '../shop';
import { CharacterId, MiloOutfit, ShopItem } from '../types';
import { StorybookFriend } from './StorybookFriend';

/**
 * Renders a crisp, unmistakable preview medallion for every single exclusive
 * Style Shop item by dressing the character cleanly in that exact piece!
 * Costumes show full-body transformation; hats/scarves/outfits/extras zoom smoothly
 * onto the featured piece on a warm storybook friend silhouette.
 */
export const ShopItemArt: React.FC<{
  item: ShopItem;
  character?: CharacterId;
}> = ({ item, character = item.character }) => {
  const base = DEFAULT_OUTFIT_BY_CHARACTER[character];

  const previewOutfit: MiloOutfit =
    item.category === 'costume'
      ? { ...base, costume: item.itemKey as MiloOutfit['costume'] }
      : {
          ...base,
          costume: 'none',
          [item.category]: item.itemKey,
        };

  if (item.category === 'accessory' && item.itemKey === 'none') {
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <circle cx="50" cy="50" r="26" fill="none" stroke="#a8937b" strokeWidth="4" strokeDasharray="8 6" />
        <path d="M38 50 H62" stroke="#857058" strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl">
      <div
        className={
          item.category === 'costume'
            ? 'h-full w-full scale-[1.06]'
            : item.category === 'hat'
              ? 'h-full w-full translate-y-[14%] scale-[1.18]'
              : item.category === 'scarf'
                ? 'h-full w-full -translate-y-[8%] scale-[1.16]'
                : item.category === 'outfit'
                  ? 'h-full w-full -translate-y-[10%] scale-[1.16]'
                  : 'h-full w-full scale-[1.04]'
        }
      >
        <StorybookFriend
          character={character}
          facing="DOWN"
          outfit={previewOutfit}
          celebrating={false}
        />
      </div>
    </div>
  );
};
