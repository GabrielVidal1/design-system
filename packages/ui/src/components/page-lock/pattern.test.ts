import { describe, expect, it } from 'vitest';

import { between, extendPattern, isValidPattern, samePattern } from './pattern';

describe('pattern geometry', () => {
  it('finds the dot a straight stroke passes over', () => {
    expect(between(0, 2)).toBe(1);
    expect(between(0, 8)).toBe(4);
    expect(between(6, 0)).toBe(3);
    expect(between(2, 6)).toBe(4);
    expect(between(1, 7)).toBe(4);
    expect(between(0, 1)).toBeNull();
    expect(between(0, 5)).toBeNull(); // a knight's move crosses no dot
    expect(between(0, 7)).toBeNull();
  });

  it('picks up a free dot on the way, never one already used', () => {
    expect(extendPattern([0], 2)).toEqual([0, 1, 2]);
    expect(extendPattern([1, 0], 2)).toEqual([1, 0, 2]);
    expect(extendPattern([0, 1], 1)).toEqual([0, 1]);
    expect(extendPattern([], 4)).toEqual([4]);
    expect(extendPattern([3], 9)).toEqual([3]);
  });

  it('compares and validates', () => {
    expect(samePattern([0, 1, 2], [0, 1, 2])).toBe(true);
    expect(samePattern([0, 1, 2], [2, 1, 0])).toBe(false);
    expect(isValidPattern([0, 1, 2, 5])).toBe(true);
    expect(isValidPattern([0, 1, 2])).toBe(false);
    expect(isValidPattern([0, 1, 1, 2])).toBe(false);
    expect(isValidPattern([0, 1, 2, 9])).toBe(false);
    expect(isValidPattern([0, 1, 2, 1.5])).toBe(false);
  });
});
