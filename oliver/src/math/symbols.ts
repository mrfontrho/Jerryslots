/** Chef Oliver: 5 reels x 3 rows, 243 ways. Grid cells are reel-major: index = reel * ROWS + row. */
export const REELS = 5;
export const ROWS = 3;
export const CELLS = REELS * ROWS;

export const S = {
  WILD: 0, // Oliver's wooden spoon (reels 2-4)
  OLIVER: 1, // Chef Oliver himself
  SAUCE: 2, // hot sauce bottle
  CHILI: 3, // red chili pepper
  JALAPENO: 4, // green jalapeño
  TACO: 5,
  TOMATO: 6,
  ONION: 7,
  GARLIC: 8,
  BONUS: 9, // the flaming spice pot: 3, 4 or 5 anywhere start the Spice Bonus
} as const;

export const PAYING: readonly number[] = [S.OLIVER, S.SAUCE, S.CHILI, S.JALAPENO, S.TACO, S.TOMATO, S.ONION, S.GARLIC];
export const PREMIUM: readonly number[] = [S.OLIVER, S.SAUCE, S.CHILI, S.JALAPENO];

export const SYMBOL_NAMES: Record<number, string> = {
  [S.WILD]: 'Wild Spoon',
  [S.OLIVER]: 'Chef Oliver',
  [S.SAUCE]: 'Hot Sauce',
  [S.CHILI]: 'Red Chili',
  [S.JALAPENO]: 'Jalapeño',
  [S.TACO]: 'Taco',
  [S.TOMATO]: 'Tomato',
  [S.ONION]: 'Onion',
  [S.GARLIC]: 'Garlic',
  [S.BONUS]: 'Spice Pot Bonus',
};
