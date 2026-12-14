/**
 * The geometry of a 3×3 unlock pattern. A pattern is the list of dots it
 * connects, in order: 0 is the top-left dot, 8 the bottom-right, row by row.
 */

/** How many dots the pad has. */
export const DOT_COUNT = 9;

/** The dot a straight stroke from `a` to `b` passes over (0 → 2 crosses 1, 0 → 8 crosses 4), or null. */
export function between(a: number, b: number): number | null {
  const [ar, ac, br, bc] = [Math.floor(a / 3), a % 3, Math.floor(b / 3), b % 3];
  if ((ar + br) % 2 !== 0 || (ac + bc) % 2 !== 0) return null;
  const mid = ((ar + br) / 2) * 3 + (ac + bc) / 2;
  return mid === a || mid === b ? null : mid;
}

/**
 * `path` with `dot` connected, the way Android draws it: a dot the stroke
 * passes over joins first if it is still free, and no dot is used twice
 * (connecting a used one again changes nothing).
 */
export function extendPattern(path: readonly number[], dot: number): number[] {
  if (!Number.isInteger(dot) || dot < 0 || dot >= DOT_COUNT || path.includes(dot)) return [...path];
  const out = [...path];
  const last = out[out.length - 1];
  if (last !== undefined) {
    const mid = between(last, dot);
    if (mid !== null && !out.includes(mid)) out.push(mid);
  }
  out.push(dot);
  return out;
}

/** The same dots in the same order. */
export function samePattern(a: readonly number[], b: readonly number[]): boolean {
  return a.length === b.length && a.every((d, i) => d === b[i]);
}

/** A list a server can trust: whole numbers 0–8, none twice, at least `minDots` of them. */
export function isValidPattern(pattern: readonly unknown[], minDots = 4): pattern is number[] {
  return (
    pattern.length >= minDots &&
    pattern.length <= DOT_COUNT &&
    pattern.every((d) => Number.isInteger(d) && (d as number) >= 0 && (d as number) < DOT_COUNT) &&
    new Set(pattern).size === pattern.length
  );
}
