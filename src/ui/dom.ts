export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}

/** Spin speed: level 1 (normal), 2 (fast) or 3 (fastest). `hurry` is a tap to skip ahead. */
export const speed = {
  /** The level the player picked with the SPEED button. */
  chosen: 1 as 1 | 2 | 3,
  /** While above 0, everything plays at normal speed (lucky moments, bonus scenes, big wins). */
  slow: 0,
  /** The level in effect right now. */
  get level(): 1 | 2 | 3 { return this.slow > 0 ? 1 : this.chosen; },
  set level(v: 1 | 2 | 3) { this.chosen = v; },
  hurry: false,
  /** True at the two faster levels. */
  get turbo() { return this.level > 1; },
  /** How much animations and pauses are scaled at this level. */
  get factor() { return this.level === 3 ? 0.3 : this.level === 2 ? 0.55 : 1; },
};

/** Wait, shortened at faster speeds and skipped when the player taps to hurry. */
export function wait(ms: number): Promise<void> {
  const t = speed.hurry ? Math.min(ms, 60) : ms * speed.factor;
  return new Promise((r) => setTimeout(r, t));
}

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function fmt(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Round to whole cents. */
export const cents = (n: number) => Math.round(n * 100) / 100;

export function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

/** Animate a number in an element from `from` to `to`. */
export function countUp(node: HTMLElement, from: number, to: number, ms: number, format = fmt, onTick?: () => void): Promise<void> {
  return new Promise((resolve) => {
    const dur = speed.hurry ? 0 : ms * speed.factor;
    const start = performance.now();
    let lastTick = 0;
    const frame = (now: number) => {
      const p = dur <= 0 ? 1 : Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      node.textContent = format(from + (to - from) * eased);
      if (onTick && now - lastTick > 70 && p < 1) { onTick(); lastTick = now; }
      if (p < 1) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });
}
