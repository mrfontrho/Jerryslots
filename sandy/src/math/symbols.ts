/** When Jerry Met Sandy: 6 reels. 3 rows in regular spins, 6 rows in the bonuses. */
export const REELS = 6;
export const BASE_ROWS = 3;
export const BONUS_ROWS = 6;

/** Symbol ids. Grid cells are reel-major: index = reel * rows + row. */
export const S = {
  WILD: 0, // Sandy, flopped over a 2x2 square (bonus only)
  JERRY: 1,
  SANDY: 2,
  VEST: 3, // Jerry's red sequin vest
  HEART: 4, // the Ooh La La heart
  BONE: 5,
  BALL: 6,
  BOWL: 7,
  LEASH: 8,
  HIPPO: 9, // Jerry's stuffed hippo
  COIN_J: 10, // Jerry coin: kicks up to Jerry's bowl
  COIN_S: 11, // Sandy coin: kicks up to Sandy's bowl
  COIN_JS: 12, // Jerry & Sandy coin: kicks up to both bowls
} as const;

export const PAYING: readonly number[] = [S.JERRY, S.SANDY, S.VEST, S.HEART, S.BONE, S.BALL, S.BOWL, S.LEASH, S.HIPPO];
export const PREMIUM: readonly number[] = [S.JERRY, S.SANDY, S.VEST, S.HEART];
export const LOW: readonly number[] = [S.BONE, S.BALL, S.BOWL, S.LEASH, S.HIPPO];
export const COINS: readonly number[] = [S.COIN_J, S.COIN_S, S.COIN_JS];
export const isCoin = (s: number) => s >= S.COIN_J && s <= S.COIN_JS;

export const SYMBOL_NAMES: Record<number, string> = {
  [S.WILD]: 'Wild Sandy',
  [S.JERRY]: 'Jerry',
  [S.SANDY]: 'Sandy',
  [S.VEST]: 'Red Vest',
  [S.HEART]: 'Ooh La La',
  [S.BONE]: 'Bone',
  [S.BALL]: 'Tennis Ball',
  [S.BOWL]: 'Food Bowl',
  [S.LEASH]: 'Leash',
  [S.HIPPO]: 'Hippo Toy',
  [S.COIN_J]: 'Jerry Coin',
  [S.COIN_S]: 'Sandy Coin',
  [S.COIN_JS]: 'Jerry & Sandy Coin',
};
