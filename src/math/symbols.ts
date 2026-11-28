export const REELS = 5;
export const ROWS = 4;
export const CELLS = REELS * ROWS;

/** Symbol ids. Grid cells are stored reel-major: index = reel * ROWS + row. */
export const S = {
  WILD: 0, // Jerry in his red sequin vest
  JERRY: 1,
  MAMA: 2,
  VEST: 3,
  OOH: 4, // Ooh La La heart plush
  BONE: 5,
  BALL: 6,
  BOWL: 7,
  LEASH: 8,
  HYDRANT: 9, // drawn as Jerry's stuffed hippo toy
  PAW: 10, // scatter: Doggy Park
  PLATE: 11, // food plate with a value: Heart Link
  FOOD: 12, // Dog Park bonus only: park scenery (bushes, flowers), pays nothing
  JBONUS: 13, // Heart Link bonus symbol: reel 1 only
  MBONUS: 14, // Heart Link bonus symbol: reel 5 only
  // Doggy Park only: park symbols with small pays
  BUSH: 15,
  TULIPS: 16,
  DAISIES: 17,
  TREE: 18,
} as const;

export type SymbolId = (typeof S)[keyof typeof S];

export const PAYING: readonly number[] = [S.JERRY, S.MAMA, S.VEST, S.OOH, S.BONE, S.BALL, S.BOWL, S.LEASH, S.HYDRANT, S.TREE, S.BUSH, S.TULIPS, S.DAISIES];
/** Symbols that only appear on the Doggy Park reels. */
export const PARK_ONLY: readonly number[] = [S.TREE, S.BUSH, S.TULIPS, S.DAISIES];

export const SYMBOL_NAMES: Record<number, string> = {
  [S.WILD]: 'Wild Jerry',
  [S.JERRY]: 'Jerry',
  [S.MAMA]: 'Mama',
  [S.VEST]: 'Red Vest',
  [S.OOH]: 'Ooh La La',
  [S.BONE]: 'Bone',
  [S.BALL]: 'Tennis Ball',
  [S.BOWL]: 'Food Bowl',
  [S.LEASH]: 'Leash',
  [S.HYDRANT]: 'Hippo Toy',
  [S.PAW]: 'Paw Scatter',
  [S.PLATE]: 'Food Plate',
  [S.FOOD]: 'Park scenery',
  [S.JBONUS]: 'Jerry Bonus',
  [S.MBONUS]: 'Mama Bonus',
  [S.BUSH]: 'Bush',
  [S.TULIPS]: 'Tulips',
  [S.DAISIES]: 'Daisies',
  [S.TREE]: 'Tree',
};

export const cellIndex = (reel: number, row: number) => reel * ROWS + row;
export const cellReel = (i: number) => Math.floor(i / ROWS);
export const cellRow = (i: number) => i % ROWS;
