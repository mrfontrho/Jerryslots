import { JACKPOTS } from './config';

/**
 * The three progressive pots, kept as multiples of the bet (shown as pot x bet).
 * Every paid spin adds to each pot; a pot stops growing at its cap and resets when won.
 */
export class JackpotPots {
  values: number[];

  constructor(saved?: number[]) {
    this.values = JACKPOTS.tiers.map((t, i) => {
      const v = saved?.[i];
      return typeof v === 'number' && v >= t.seed && v <= t.cap ? v : t.seed;
    });
  }

  /** Add a paid stake (in bets: 1 for a spin, the price for a bought bonus). */
  contribute(stake = 1) {
    JACKPOTS.tiers.forEach((t, i) => { this.values[i] = Math.min(t.cap, this.values[i] + t.contrib * stake); });
  }

  /** Pay a pot (multiple of bet) and reset it. */
  award(tier: number): number {
    const won = this.values[tier];
    this.values[tier] = JACKPOTS.tiers[tier].seed;
    return won;
  }
}
