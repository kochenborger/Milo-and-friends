export type Locale = 'en-US' | 'es' | 'pt-BR';

export interface LocaleMeta {
  id: Locale;
  shortLabel: string;
  label: string;
  htmlLang: string;
}

export const SUPPORTED_LOCALES: LocaleMeta[] = [
  { id: 'en-US', shortLabel: 'EN', label: 'English (US)', htmlLang: 'en' },
  { id: 'es', shortLabel: 'ES', label: 'Español', htmlLang: 'es' },
  { id: 'pt-BR', shortLabel: 'PT', label: 'Português (BR)', htmlLang: 'pt-BR' },
];

export interface TranslationDict {
  common: {
    home: string;
    back: string;
    games: string;
    play: string;
    playAgain: string;
    replay: string;
    levels: string;
    stages: string;
    allStages: string;
    seeAllLevels: string;
    nextLevel: string;
    nextStage: string;
    undo: string;
    hint: string;
    restart: string;
    close: string;
    reload: string;
    clearCacheReload: string;
    gotIt: string;
    stars: string;
    star: string;
    moves: string;
    flips: string;
    pops: string;
    pts: string;
    goal: string;
    score: string;
    best: string;
    movesLeft: string;
    language: string;
    soundMute: string;
    soundUnmute: string;
    musicPause: string;
    musicPlay: string;
    alreadyCollectedStars: string;
    newStarsAdded: string;
    newStarAdded: string;
    adBannerSpace: string;
    adAreaLabel: string;
    offlineBanner: string;
    installApp: string;
    installIosTitle: string;
    installIosStep1: string;
    installIosStep2: string;
    installIosShare: string;
    installIosAdd: string;
    errorSubtitle: string;
    goHomeLabel: string;
    openLevelsLabel: string;
    openStagesLabel: string;
    worldLabel: string;
  };
  portal: {
    title: string;
    tagline: string;
    styleShop: string;
    miniGames: string;
    gamesCountSummary: string;
    footerSafe: string;
    privacy: string;
    playLevelCount: string;
    levelsCount: string;
    stagesCount: string;
    magicBlocksTitle: string;
    memoryMatchTitle: string;
    colorPopTitle: string;
  };
  shop: {
    title: string;
    plusStars: string;
    plusStarsAria: string;
    sharedOutfitNote: string;
    exclusiveBadge: string;
    equipped: string;
    equip: string;
    categoriesLabel: string;
    chooseFriendLabel: string;
    categories: {
      hat: string;
      scarf: string;
      outfit: string;
      costume: string;
      accessory: string;
    };
    adSuccess: string;
    adDismissed: string;
    adUnavailable: string;
    adPreviewBadge: string;
    adPreviewTitle: string;
    adPreviewDesc: string;
    adPreviewPlaying: string;
    adPreviewClaim: string;
    closeAdPreview: string;
    species: {
      milo: string;
      pip: string;
      luna: string;
    };
    firstStarBanner: string;
    firstBuyTag: string;
    starterPriceTag: string;
    items: Record<string, { name: string; description: string }>;
  };
  magicBlocks: {
    title: string;
    subtitle: string;
    continueLevel: string;
    controlsHint: string;
    selectLevel: string;
    levelLabel: string;
    starsProgress: string;
    goalShort: string;
    parSummary: string;
    stuckHint: string;
    undoHint: string;
    lockedBlockHint: string;
    colorMatchHint: string;
    boardAria: string;
    levelCompleteAria: string;
    allLevelsBeat: string;
    praise3: string;
    praise2: string;
    praise1: string;
    worlds: Record<number, { name: string; subtitle: string }>;
  };
  memoryMatch: {
    title: string;
    withPip: string;
    gardenTitle: string;
    gardenSubtitle: string;
    pairsCount: string;
    bestFlips: string;
    goalFlips: string;
    parSummary: string;
    hooray: string;
    niceMatch: string;
    hiddenCard: string;
    namedCard: string;
    stageCompleteAria: string;
    superMemory: string;
    allPairsFound: string;
    peekNotice: string;
    noPeekLabel: string;
    chapters: Record<number, string>;
    stages: Record<number, string>;
  };
  colorPop: {
    title: string;
    withLuna: string;
    meadowTitle: string;
    meadowSubtitle: string;
    goalLabel: string;
    bestScore: string;
    goalAndPar3: string;
    movesHint: string;
    sparkleWin: string;
    bigCombo: string;
    tapMoreNotice: string;
    hintTapPrompt: string;
    greatPopNotice: string;
    shuffledNotice: string;
    boardClearedNotice: string;
    noMoreMovesNotice: string;
    blockAria: string;
    stageSummaryAria: string;
    rainbowMaster: string;
    awesomePops: string;
    soClose: string;
    firstStarPrompt: string;
    finalScoreLine: string;
    stonesCount: string;
    stoneAria: string;
    stoneTapNotice: string;
    stageScoreLabel: string;
    nextStarLabel: string;
    maxStarsStage: string;
    chapters: Record<number, string>;
    stages: Record<number, string>;
  };
  privacy: {
    title: string;
    intro: string;
    bullets: string[];
    footnote: string;
    updated: string;
    closeAria: string;
  };
}
