import {
  CharacterId,
  FriendMeta,
  MiloOutfit,
  SaveData,
  ShopCategory,
  ShopItem,
} from './types';

export const FRIENDS: FriendMeta[] = [
  { id: 'milo', name: 'Milo', species: 'Bunny', gameTitle: 'Magic Blocks' },
  { id: 'pip', name: 'Pip', species: 'Fox', gameTitle: 'Memory Match' },
  { id: 'luna', name: 'Luna', species: 'Kitten', gameTitle: 'Color Pop' },
  { id: 'koko', name: 'Koko', species: 'Koala', gameTitle: 'Star Run' },
];

export const DEFAULT_OUTFIT_BY_CHARACTER: Record<CharacterId, MiloOutfit> = {
  milo: {
    hat: 'leaf',
    scarf: 'orange',
    outfit: 'none',
    costume: 'none',
    accessory: 'none',
  },
  pip: {
    hat: 'acorn_cap',
    scarf: 'autumn_scarf',
    outfit: 'none',
    costume: 'none',
    accessory: 'none',
  },
  luna: {
    hat: 'blossom_beret',
    scarf: 'berry_scarf',
    outfit: 'none',
    costume: 'none',
    accessory: 'none',
  },
  koko: {
    hat: 'eucalyptus_cap',
    scarf: 'eucalyptus_scarf',
    outfit: 'none',
    costume: 'none',
    accessory: 'none',
  },
};

export const DEFAULT_OUTFIT: MiloOutfit = DEFAULT_OUTFIT_BY_CHARACTER.milo;

export const SHOP_CATEGORIES: { id: ShopCategory; label: string }[] = [
  { id: 'hat', label: 'Hats' },
  { id: 'scarf', label: 'Scarves' },
  { id: 'outfit', label: 'Outfits' },
  { id: 'costume', label: 'Costumes' },
  { id: 'accessory', label: 'Extras' },
];

export const SHOP_ITEMS: ShopItem[] = [
  // ==================== MILO (BUNNY) — 28 EXCLUSIVE ITEMS ====================
  // Hats
  { id: 'milo_hat_leaf', character: 'milo', category: 'hat', itemKey: 'leaf', name: 'Leaf Cap', price: 0, description: 'Milo’s classic green cap' },
  { id: 'milo_hat_sunhat', character: 'milo', category: 'hat', itemKey: 'sunhat', name: 'Sun Hat', price: 1, description: 'Straw hat for beach days' },
  { id: 'milo_hat_pirate_hat', character: 'milo', category: 'hat', itemKey: 'pirate_hat', name: 'Pirate Tricorne', price: 5, description: 'Sailor hat with star emblem' },
  { id: 'milo_hat_knight_helm', character: 'milo', category: 'hat', itemKey: 'knight_helm', name: 'Knight Helm', price: 9, description: 'Plumed steel bunny helm' },
  { id: 'milo_hat_astro_helmet', character: 'milo', category: 'hat', itemKey: 'astro_helmet', name: 'Space Helmet', price: 12, description: 'Clear visor for moon hops' },
  { id: 'milo_hat_dragon_hood', character: 'milo', category: 'hat', itemKey: 'dragon_hood', name: 'Dragon Hood', price: 16, description: 'Cozy emerald dragon cap' },
  // Scarves
  { id: 'milo_scarf_orange', character: 'milo', category: 'scarf', itemKey: 'orange', name: 'Sunny Scarf', price: 0, description: 'Warm tangerine knit scarf' },
  { id: 'milo_scarf_meadow_band', character: 'milo', category: 'scarf', itemKey: 'meadow_band', name: 'Meadow Bandana', price: 1, description: 'Fresh mint trail kerchief' },
  { id: 'milo_scarf_vampire_cape', character: 'milo', category: 'scarf', itemKey: 'vampire_cape', name: 'Crimson Cape', price: 6, description: 'High-collar spooky cloak' },
  { id: 'milo_scarf_knight_cape', character: 'milo', category: 'scarf', itemKey: 'knight_cape', name: 'Squire Cape', price: 10, description: 'Royal blue castle mantle' },
  { id: 'milo_scarf_hero_cape', character: 'milo', category: 'scarf', itemKey: 'hero_cape', name: 'Starlight Cape', price: 14, description: 'Golden-trimmed hero cape' },
  // Outfits
  { id: 'milo_outfit_none', character: 'milo', category: 'outfit', itemKey: 'none', name: 'Classic Fur', price: 0, description: 'Cozy cream bunny fur' },
  { id: 'milo_outfit_overalls', character: 'milo', category: 'outfit', itemKey: 'overalls', name: 'Blue Overalls', price: 1, description: 'Ready for garden puzzles' },
  { id: 'milo_outfit_ranger_vest', character: 'milo', category: 'outfit', itemKey: 'ranger_vest', name: 'Ranger Vest', price: 5, description: 'Green explorer utility vest' },
  { id: 'milo_outfit_sailor_shirt', character: 'milo', category: 'outfit', itemKey: 'sailor_shirt', name: 'Sailor Tunic', price: 8, description: 'Crisp navy striped shirt' },
  { id: 'milo_outfit_royal_tunic', character: 'milo', category: 'outfit', itemKey: 'royal_tunic', name: 'Royal Tunic', price: 13, description: 'Golden-stitched castle coat' },
  // Costumes
  { id: 'milo_costume_none', character: 'milo', category: 'costume', itemKey: 'none', name: 'Mix & Match', price: 0, description: 'Wear your custom clothes' },
  { id: 'milo_costume_warrior', character: 'milo', category: 'costume', itemKey: 'warrior', name: 'Brave Warrior', price: 4, description: 'Armor, plume helm & shield' },
  { id: 'milo_costume_astronaut', character: 'milo', category: 'costume', itemKey: 'astronaut', name: 'Astronaut', price: 9, description: 'Moon suit & glass visor' },
  { id: 'milo_costume_vampire', character: 'milo', category: 'costume', itemKey: 'vampire', name: 'Little Vampire', price: 12, description: 'Velvet cape & cute fangs' },
  { id: 'milo_costume_pirate', character: 'milo', category: 'costume', itemKey: 'pirate', name: 'Sky Pirate', price: 15, description: 'Captain coat & tricorne' },
  { id: 'milo_costume_paladin', character: 'milo', category: 'costume', itemKey: 'paladin', name: 'Star Paladin', price: 18, description: 'Golden armor & light cape' },
  // Accessories
  { id: 'milo_accessory_none', character: 'milo', category: 'accessory', itemKey: 'none', name: 'None', price: 0, description: 'Clean and simple' },
  { id: 'milo_accessory_clover_pin', character: 'milo', category: 'accessory', itemKey: 'clover_pin', name: 'Clover Pin', price: 1, description: 'Lucky little meadow clover' },
  { id: 'milo_accessory_backpack', character: 'milo', category: 'accessory', itemKey: 'backpack', name: 'Star Pack', price: 5, description: 'Golden adventure backpack' },
  { id: 'milo_accessory_wood_shield', character: 'milo', category: 'accessory', itemKey: 'wood_shield', name: 'Acorn Shield', price: 8, description: 'Sturdy painted toy shield' },
  { id: 'milo_accessory_carrot_wand', character: 'milo', category: 'accessory', itemKey: 'carrot_wand', name: 'Carrot Wand', price: 11, description: 'Sparkly bunny magic wand' },
  { id: 'milo_accessory_round_glasses', character: 'milo', category: 'accessory', itemKey: 'round_glasses', name: 'Story Glasses', price: 14, description: 'Warm brass reading frames' },

  // ==================== PIP (FOX) — 28 EXCLUSIVE ITEMS ====================
  // Hats
  { id: 'pip_hat_acorn_cap', character: 'pip', category: 'hat', itemKey: 'acorn_cap', name: 'Acorn Cap', price: 0, description: 'Pip’s woodland brown beret' },
  { id: 'pip_hat_cozy_beanie', character: 'pip', category: 'hat', itemKey: 'cozy_beanie', name: 'Cozy Beanie', price: 1, description: 'Snug teal pom-pom hat' },
  { id: 'pip_hat_detective_cap', character: 'pip', category: 'hat', itemKey: 'detective_cap', name: 'Sleuth Cap', price: 5, description: 'Plaid hat for finding pairs' },
  { id: 'pip_hat_wizard', character: 'pip', category: 'hat', itemKey: 'wizard', name: 'Wizard Hat', price: 9, description: 'Starry hat for magic tricks' },
  { id: 'pip_hat_viking_helm', character: 'pip', category: 'hat', itemKey: 'viking_helm', name: 'Horned Helm', price: 12, description: 'Playful Nordic explorer helm' },
  { id: 'pip_hat_crown', character: 'pip', category: 'hat', itemKey: 'crown', name: 'Fox Crown', price: 16, description: 'Golden crown of the woods' },
  // Scarves
  { id: 'pip_scarf_autumn_scarf', character: 'pip', category: 'scarf', itemKey: 'autumn_scarf', name: 'Autumn Scarf', price: 0, description: 'Moss-green forest knit' },
  { id: 'pip_scarf_ocean', character: 'pip', category: 'scarf', itemKey: 'ocean', name: 'Ocean Scarf', price: 1, description: 'Cool sky-blue breeze scarf' },
  { id: 'pip_scarf_tartan_scarf', character: 'pip', category: 'scarf', itemKey: 'tartan_scarf', name: 'Tartan Scarf', price: 6, description: 'Checkered storybook wrap' },
  { id: 'pip_scarf_vampire_cloak', character: 'pip', category: 'scarf', itemKey: 'vampire_cloak', name: 'Midnight Cloak', price: 10, description: 'Plum-lined count mantle' },
  { id: 'pip_scarf_wizard_cloak', character: 'pip', category: 'scarf', itemKey: 'wizard_cloak', name: 'Starry Cloak', price: 14, description: 'Indigo robe with gold moons' },
  // Outfits
  { id: 'pip_outfit_none', character: 'pip', category: 'outfit', itemKey: 'none', name: 'Classic Fur', price: 0, description: 'Fluffy orange fox coat' },
  { id: 'pip_outfit_forest_tunic', character: 'pip', category: 'outfit', itemKey: 'forest_tunic', name: 'Forest Tunic', price: 1, description: 'Leaf-green belted shirt' },
  { id: 'pip_outfit_sweater', character: 'pip', category: 'outfit', itemKey: 'sweater', name: 'Star Sweater', price: 5, description: 'Soft lavender knit sweater' },
  { id: 'pip_outfit_detective_coat', character: 'pip', category: 'outfit', itemKey: 'detective_coat', name: 'Sleuth Coat', price: 8, description: 'Smart belted trench coat' },
  { id: 'pip_outfit_noble_doublet', character: 'pip', category: 'outfit', itemKey: 'noble_doublet', name: 'Noble Doublet', price: 13, description: 'Velvet burgundy vest' },
  // Costumes
  { id: 'pip_costume_none', character: 'pip', category: 'costume', itemKey: 'none', name: 'Mix & Match', price: 0, description: 'Wear your custom clothes' },
  { id: 'pip_costume_wizard_costume', character: 'pip', category: 'costume', itemKey: 'wizard_costume', name: 'Star Wizard', price: 4, description: 'Pointy hat, robe & wand' },
  { id: 'pip_costume_vampire', character: 'pip', category: 'costume', itemKey: 'vampire', name: 'Count Fox', price: 9, description: 'Dramatic cape & bowtie' },
  { id: 'pip_costume_warrior', character: 'pip', category: 'costume', itemKey: 'warrior', name: 'Shield Knight', price: 12, description: 'Bronze armor & red plume' },
  { id: 'pip_costume_astronaut', character: 'pip', category: 'costume', itemKey: 'astronaut', name: 'Cosmo Fox', price: 15, description: 'Orange flight suit & visor' },
  { id: 'pip_costume_robin', character: 'pip', category: 'costume', itemKey: 'robin', name: 'Woodland Hero', price: 18, description: 'Feather cap & forest cloak' },
  // Accessories
  { id: 'pip_accessory_none', character: 'pip', category: 'accessory', itemKey: 'none', name: 'None', price: 0, description: 'Clean and simple' },
  { id: 'pip_accessory_maple_pin', character: 'pip', category: 'accessory', itemKey: 'maple_pin', name: 'Maple Pin', price: 1, description: 'Bright autumn leaf badge' },
  { id: 'pip_accessory_shades', character: 'pip', category: 'accessory', itemKey: 'shades', name: 'Cool Shades', price: 5, description: 'Sunny-day sunglasses' },
  { id: 'pip_accessory_magnifier', character: 'pip', category: 'accessory', itemKey: 'magnifier', name: 'Spyglass', price: 8, description: 'Golden clue magnifier' },
  { id: 'pip_accessory_lantern_satchel', character: 'pip', category: 'accessory', itemKey: 'lantern_satchel', name: 'Lantern Bag', price: 11, description: 'Glowing forest satchel' },
  { id: 'pip_accessory_magic_tome', character: 'pip', category: 'accessory', itemKey: 'magic_tome', name: 'Spell Book', price: 14, description: 'Golden-clasped storybook' },

  // ==================== LUNA (KITTEN) — 28 EXCLUSIVE ITEMS ====================
  // Hats
  { id: 'luna_hat_blossom_beret', character: 'luna', category: 'hat', itemKey: 'blossom_beret', name: 'Blossom Beret', price: 0, description: 'Luna’s soft rose beret' },
  { id: 'luna_hat_daisy_crown', character: 'luna', category: 'hat', itemKey: 'daisy_crown', name: 'Daisy Crown', price: 1, description: 'Pretty meadow flower halo' },
  { id: 'luna_hat_witch_hat', character: 'luna', category: 'hat', itemKey: 'witch_hat', name: 'Witch Hat', price: 5, description: 'Violet hat with gold buckle' },
  { id: 'luna_hat_fairy_tiara', character: 'luna', category: 'hat', itemKey: 'fairy_tiara', name: 'Fairy Tiara', price: 9, description: 'Sparkling crystal circlet' },
  { id: 'luna_hat_space_bubble', character: 'luna', category: 'hat', itemKey: 'space_bubble', name: 'Astro Dome', price: 12, description: 'Pearlescent star helmet' },
  { id: 'luna_hat_star_crown', character: 'luna', category: 'hat', itemKey: 'star_crown', name: 'Star Crown', price: 16, description: 'Twinkling moonbeam crown' },
  // Scarves
  { id: 'luna_scarf_berry_scarf', character: 'luna', category: 'scarf', itemKey: 'berry_scarf', name: 'Berry Scarf', price: 0, description: 'Soft pink knit ribbon' },
  { id: 'luna_scarf_lavender_bow', character: 'luna', category: 'scarf', itemKey: 'lavender_bow', name: 'Lilac Bow', price: 1, description: 'Fluffy pastel neck bow' },
  { id: 'luna_scarf_rainbow', character: 'luna', category: 'scarf', itemKey: 'rainbow', name: 'Rainbow Scarf', price: 6, description: 'Stripes from Bubble Meadow' },
  { id: 'luna_scarf_bat_cape', character: 'luna', category: 'scarf', itemKey: 'bat_cape', name: 'Winged Cape', price: 10, description: 'Scalloped night-sky cape' },
  { id: 'luna_scarf_fairy_wings', character: 'luna', category: 'scarf', itemKey: 'fairy_wings', name: 'Dewdrop Wings', price: 14, description: 'Shimmering fairy wings' },
  // Outfits
  { id: 'luna_outfit_none', character: 'luna', category: 'outfit', itemKey: 'none', name: 'Classic Fur', price: 0, description: 'Silky lilac kitten fur' },
  { id: 'luna_outfit_ribbon_dress', character: 'luna', category: 'outfit', itemKey: 'ribbon_dress', name: 'Ribbon Dress', price: 1, description: 'Sunny coral party dress' },
  { id: 'luna_outfit_cloud_sweater', character: 'luna', category: 'outfit', itemKey: 'cloud_sweater', name: 'Cloud Sweater', price: 5, description: 'Sky-blue puffy knit top' },
  { id: 'luna_outfit_star_dress', character: 'luna', category: 'outfit', itemKey: 'star_dress', name: 'Star Dress', price: 8, description: 'Twinkling indigo gown' },
  { id: 'luna_outfit_royal_gown', character: 'luna', category: 'outfit', itemKey: 'royal_gown', name: 'Royal Gown', price: 13, description: 'Golden-trimmed velvet dress' },
  // Costumes
  { id: 'luna_costume_none', character: 'luna', category: 'costume', itemKey: 'none', name: 'Mix & Match', price: 0, description: 'Wear your custom clothes' },
  { id: 'luna_costume_witch', character: 'luna', category: 'costume', itemKey: 'witch', name: 'Sweet Witch', price: 4, description: 'Pointy hat, robe & broom' },
  { id: 'luna_costume_vampire', character: 'luna', category: 'costume', itemKey: 'vampire', name: 'Velvet Vampire', price: 9, description: 'Bat cape, ruby & fangs' },
  { id: 'luna_costume_astronaut', character: 'luna', category: 'costume', itemKey: 'astronaut', name: 'Star Astronaut', price: 12, description: 'Pastel space suit & visor' },
  { id: 'luna_costume_valkyrie', character: 'luna', category: 'costume', itemKey: 'valkyrie', name: 'Sky Warrior', price: 15, description: 'Winged helm & gold shield' },
  { id: 'luna_costume_fairy', character: 'luna', category: 'costume', itemKey: 'fairy', name: 'Meadow Fairy', price: 18, description: 'Glowing wings & petal dress' },
  // Accessories
  { id: 'luna_accessory_none', character: 'luna', category: 'accessory', itemKey: 'none', name: 'None', price: 0, description: 'Clean and simple' },
  { id: 'luna_accessory_flower', character: 'luna', category: 'accessory', itemKey: 'flower', name: 'Daisy Pin', price: 1, description: 'Fresh meadow daisy' },
  { id: 'luna_accessory_star_wand', character: 'luna', category: 'accessory', itemKey: 'star_wand', name: 'Star Wand', price: 5, description: 'Sparkling golden wand' },
  { id: 'luna_accessory_mini_broom', character: 'luna', category: 'accessory', itemKey: 'mini_broom', name: 'Mini Broom', price: 8, description: 'Cute wooden flying broom' },
  { id: 'luna_accessory_heart_glasses', character: 'luna', category: 'accessory', itemKey: 'heart_glasses', name: 'Heart Shades', price: 11, description: 'Rose-tinted heart frames' },
  { id: 'luna_accessory_moon_purse', character: 'luna', category: 'accessory', itemKey: 'moon_purse', name: 'Moon Satchel', price: 14, description: 'Crescent golden pouch' },

  // ==================== KOKO (KOALA) — 28 EXCLUSIVE ITEMS ====================
  // Hats
  { id: 'koko_hat_eucalyptus_cap', character: 'koko', category: 'hat', itemKey: 'eucalyptus_cap', name: 'Eucalyptus Cap', price: 0, description: 'Koko’s leafy green cap' },
  { id: 'koko_hat_bush_hat', character: 'koko', category: 'hat', itemKey: 'bush_hat', name: 'Trail Hat', price: 1, description: 'Cozy wide-brim forest hat' },
  { id: 'koko_hat_explorer_hat', character: 'koko', category: 'hat', itemKey: 'explorer_hat', name: 'Safari Hat', price: 5, description: 'Ready for wild adventures' },
  { id: 'koko_hat_leaf_crown', character: 'koko', category: 'hat', itemKey: 'leaf_crown', name: 'Leaf Crown', price: 9, description: 'Golden eucalyptus wreath' },
  { id: 'koko_hat_koala_helmet', character: 'koko', category: 'hat', itemKey: 'koala_helmet', name: 'Speed Helmet', price: 12, description: 'Striped star-runner helm' },
  { id: 'koko_hat_sun_visor', character: 'koko', category: 'hat', itemKey: 'sun_visor', name: 'Sky Visor', price: 16, description: 'Sunny turquoise racing visor' },
  // Scarves
  { id: 'koko_scarf_eucalyptus_scarf', character: 'koko', category: 'scarf', itemKey: 'eucalyptus_scarf', name: 'Mint Scarf', price: 0, description: 'Koko’s cozy striped scarf' },
  { id: 'koko_scarf_teal_bandana', character: 'koko', category: 'scarf', itemKey: 'teal_bandana', name: 'Breeze Bandana', price: 1, description: 'Light ocean runner scarf' },
  { id: 'koko_scarf_sunset_scarf', character: 'koko', category: 'scarf', itemKey: 'sunset_scarf', name: 'Sunset Scarf', price: 6, description: 'Warm amber striped knit' },
  { id: 'koko_scarf_outback_cape', character: 'koko', category: 'scarf', itemKey: 'outback_cape', name: 'Trail Cape', price: 10, description: 'Forest-green adventure cape' },
  { id: 'koko_scarf_star_cape', character: 'koko', category: 'scarf', itemKey: 'star_cape', name: 'Comet Cape', price: 14, description: 'Twinkling night-sky cape' },
  // Outfits
  { id: 'koko_outfit_none', character: 'koko', category: 'outfit', itemKey: 'none', name: 'Classic Fur', price: 0, description: 'Soft silver koala fur' },
  { id: 'koko_outfit_safari_vest', character: 'koko', category: 'outfit', itemKey: 'safari_vest', name: 'Safari Vest', price: 1, description: 'Handy khaki runner vest' },
  { id: 'koko_outfit_cozy_hoodie', character: 'koko', category: 'outfit', itemKey: 'cozy_hoodie', name: 'Mint Hoodie', price: 5, description: 'Soft zip-up forest hoodie' },
  { id: 'koko_outfit_rail_jacket', character: 'koko', category: 'outfit', itemKey: 'rail_jacket', name: 'Track Jacket', price: 8, description: 'Speedy blue & gold jacket' },
  { id: 'koko_outfit_jungle_poncho', character: 'koko', category: 'outfit', itemKey: 'jungle_poncho', name: 'Leaf Poncho', price: 13, description: 'Patterned woodland poncho' },
  // Costumes
  { id: 'koko_costume_none', character: 'koko', category: 'costume', itemKey: 'none', name: 'Mix & Match', price: 0, description: 'Wear your custom clothes' },
  { id: 'koko_costume_explorer', character: 'koko', category: 'costume', itemKey: 'explorer', name: 'Star Explorer', price: 4, description: 'Safari hat, vest & compass' },
  { id: 'koko_costume_pirate', character: 'koko', category: 'costume', itemKey: 'pirate', name: 'Island Pirate', price: 9, description: 'Tricorne hat & captain coat' },
  { id: 'koko_costume_warrior', character: 'koko', category: 'costume', itemKey: 'warrior', name: 'Leaf Knight', price: 12, description: 'Armor, plume helm & shield' },
  { id: 'koko_costume_astronaut', character: 'koko', category: 'costume', itemKey: 'astronaut', name: 'Astro Koala', price: 15, description: 'Space suit & glass visor' },
  { id: 'koko_costume_vampire', character: 'koko', category: 'costume', itemKey: 'vampire', name: 'Cozy Vampire', price: 18, description: 'Velvet cape & cute fangs' },
  // Accessories
  { id: 'koko_accessory_none', character: 'koko', category: 'accessory', itemKey: 'none', name: 'None', price: 0, description: 'Clean and simple' },
  { id: 'koko_accessory_eucalyptus_pin', character: 'koko', category: 'accessory', itemKey: 'eucalyptus_pin', name: 'Leaf Pin', price: 1, description: 'Fresh eucalyptus twig pin' },
  { id: 'koko_accessory_compass', character: 'koko', category: 'accessory', itemKey: 'compass', name: 'Star Compass', price: 5, description: 'Golden maze pathfinder' },
  { id: 'koko_accessory_boomerang', character: 'koko', category: 'accessory', itemKey: 'boomerang', name: 'Sky Boomerang', price: 8, description: 'Painted wooden boomerang' },
  { id: 'koko_accessory_star_basket', character: 'koko', category: 'accessory', itemKey: 'star_basket', name: 'Star Basket', price: 11, description: 'Woven basket full of stars' },
  { id: 'koko_accessory_aviator_goggles', character: 'koko', category: 'accessory', itemKey: 'aviator_goggles', name: 'Speed Goggles', price: 14, description: 'Brass racing goggles' },
];

export const DEFAULT_OWNED_BY_CHARACTER: Record<CharacterId, string[]> = {
  milo: SHOP_ITEMS.filter((i) => i.character === 'milo' && i.price === 0).map((i) => i.id),
  pip: SHOP_ITEMS.filter((i) => i.character === 'pip' && i.price === 0).map((i) => i.id),
  luna: SHOP_ITEMS.filter((i) => i.character === 'luna' && i.price === 0).map((i) => i.id),
  koko: SHOP_ITEMS.filter((i) => i.character === 'koko' && i.price === 0).map((i) => i.id),
};

export const DEFAULT_OWNED_ITEMS: string[] = DEFAULT_OWNED_BY_CHARACTER.milo;

export function getItemsForCharacter(
  character: CharacterId,
  category?: ShopCategory
): ShopItem[] {
  return SHOP_ITEMS.filter(
    (item) => item.character === character && (!category || item.category === category)
  );
}

export function cloneDefaultOwnedByCharacter(): Record<CharacterId, string[]> {
  return {
    milo: [...DEFAULT_OWNED_BY_CHARACTER.milo],
    pip: [...DEFAULT_OWNED_BY_CHARACTER.pip],
    luna: [...DEFAULT_OWNED_BY_CHARACTER.luna],
    koko: [...DEFAULT_OWNED_BY_CHARACTER.koko],
  };
}

export function cloneDefaultEquippedByCharacter(): Record<CharacterId, MiloOutfit> {
  return {
    milo: { ...DEFAULT_OUTFIT_BY_CHARACTER.milo },
    pip: { ...DEFAULT_OUTFIT_BY_CHARACTER.pip },
    luna: { ...DEFAULT_OUTFIT_BY_CHARACTER.luna },
    koko: { ...DEFAULT_OUTFIT_BY_CHARACTER.koko },
  };
}

export type ShopWalletState = Pick<
  SaveData,
  'starBalance' | 'ownedItemsByCharacter' | 'equippedByCharacter'
>;

export interface ShopActionResult {
  ok: boolean;
  reason?:
    | 'NOT_FOUND'
    | 'WRONG_CHARACTER'
    | 'ALREADY_OWNED'
    | 'NOT_ENOUGH_STARS'
    | 'NOT_OWNED';
  state: ShopWalletState;
}

function applyEquipPatch(current: MiloOutfit, item: ShopItem): MiloOutfit {
  if (item.category === 'costume') {
    return {
      ...current,
      costume: item.itemKey as MiloOutfit['costume'],
    };
  }
  // Choosing a regular piece switches back to Mix & Match so it shows immediately.
  return {
    ...current,
    costume: 'none',
    [item.category]: item.itemKey,
  };
}

/**
 * Pure, testable purchase + auto-equip transition scoped strictly to one character.
 * Items purchased for one friend NEVER unlock or equip for the other friends.
 */
export function buyShopItem(
  state: ShopWalletState,
  itemId: string,
  character: CharacterId
): ShopActionResult {
  const item = SHOP_ITEMS.find((entry) => entry.id === itemId);
  if (!item) return { ok: false, reason: 'NOT_FOUND', state };
  if (item.character !== character) {
    return { ok: false, reason: 'WRONG_CHARACTER', state };
  }
  const ownedForChar = state.ownedItemsByCharacter[character] || [];
  if (ownedForChar.includes(item.id)) {
    return { ok: false, reason: 'ALREADY_OWNED', state };
  }
  if (state.starBalance < item.price) {
    return { ok: false, reason: 'NOT_ENOUGH_STARS', state };
  }

  return {
    ok: true,
    state: {
      starBalance: state.starBalance - item.price,
      ownedItemsByCharacter: {
        ...state.ownedItemsByCharacter,
        [character]: [...ownedForChar, item.id],
      },
      equippedByCharacter: {
        ...state.equippedByCharacter,
        [character]: applyEquipPatch(
          state.equippedByCharacter[character] || DEFAULT_OUTFIT_BY_CHARACTER[character],
          item
        ),
      },
    },
  };
}

/**
 * Pure, testable equip transition scoped strictly to one character.
 * Guarantees unowned or other-character items can never be equipped.
 */
export function equipShopItem(
  state: ShopWalletState,
  itemId: string,
  character: CharacterId
): ShopActionResult {
  const item = SHOP_ITEMS.find((entry) => entry.id === itemId);
  if (!item) return { ok: false, reason: 'NOT_FOUND', state };
  if (item.character !== character) {
    return { ok: false, reason: 'WRONG_CHARACTER', state };
  }
  const ownedForChar = state.ownedItemsByCharacter[character] || [];
  if (!ownedForChar.includes(item.id)) {
    return { ok: false, reason: 'NOT_OWNED', state };
  }
  return {
    ok: true,
    state: {
      ...state,
      equippedByCharacter: {
        ...state.equippedByCharacter,
        [character]: applyEquipPatch(
          state.equippedByCharacter[character] || DEFAULT_OUTFIT_BY_CHARACTER[character],
          item
        ),
      },
    },
  };
}

/**
 * Shared earn-once star crediting across Magic Blocks, Memory Match, and Color Pop.
 * Only adds newly earned stars above the previous best for that level/stage.
 */
export function applyEarnOnceStars(
  starBalance: number,
  record: Record<number, number>,
  stageId: number,
  starsEarned: number
): { nextBalance: number; nextRecord: Record<number, number>; delta: number } {
  const clamped = Math.max(0, Math.min(3, Math.floor(starsEarned)));
  const prevStars = record[stageId] || 0;
  const delta = Math.max(0, clamped - prevStars);
  return {
    nextBalance: starBalance + delta,
    nextRecord: {
      ...record,
      [stageId]: Math.max(prevStars, clamped),
    },
    delta,
  };
}

/**
 * Adds bonus stars earned from watching an optional rewarded video ad.
 */
export function addRewardedStars(starBalance: number, amount = 1): number {
  const safeBalance =
    typeof starBalance === 'number' && Number.isFinite(starBalance) && starBalance >= 0
      ? Math.floor(starBalance)
      : 0;
  const safeAmount =
    typeof amount === 'number' && Number.isFinite(amount) && amount > 0
      ? Math.floor(amount)
      : 0;
  return safeBalance + safeAmount;
}

/**
 * Pure helper deciding whether acquiring stars should automatically send the
 * player to the Style Shop to claim their first 1-star accessory.
 */
export function shouldRedirectToStyleShopOnFirstStar(
  prevTotalStars: number,
  addedStars: number,
  alreadyRedirected: boolean
): boolean {
  return !alreadyRedirected && prevTotalStars === 0 && addedStars > 0;
}
