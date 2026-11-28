export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}

export const speed = { turbo: false, hurry: false };

/** Wait, shortened in turbo mode and skipped when the player taps to hurry. */
export function wait(ms: number): Promise<void> {
  const t = speed.hurry ? Math.min(ms, 60) : speed.turbo ? ms * 0.45 : ms;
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
    const dur = speed.hurry ? 0 : speed.turbo ? ms * 0.45 : ms;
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
