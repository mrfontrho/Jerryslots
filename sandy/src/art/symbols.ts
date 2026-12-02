import { ball3D, bone3D, bowl3D, hippo3D, leash3D, ooh3D, vest3D } from '../../../src/art/pixar';
import { S } from '../math/symbols';
import { coinBoth, coinJerry, coinSandy, jerrySymbol, sandySymbol } from './sandy';

const draw: Record<number, () => string> = {
  [S.JERRY]: jerrySymbol,
  [S.SANDY]: sandySymbol,
  [S.VEST]: vest3D,
  [S.HEART]: () => ooh3D(),
  [S.BONE]: bone3D,
  [S.BALL]: ball3D,
  [S.BOWL]: bowl3D,
  [S.LEASH]: leash3D,
  [S.HIPPO]: hippo3D,
  [S.COIN_J]: coinJerry,
  [S.COIN_S]: coinSandy,
  [S.COIN_JS]: coinBoth,
};

const cache = new Map<number, string>();
/** Art for a symbol (cached: every symbol is drawn the same each time). */
export function symbolArt(sym: number): string {
  let s = cache.get(sym);
  if (s === undefined) { s = draw[sym]?.() ?? ''; cache.set(sym, s); }
  return s;
}
