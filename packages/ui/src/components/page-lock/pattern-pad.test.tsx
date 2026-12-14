import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { PatternPad } from './pattern-pad';

const pad = () => screen.getByRole('group', { name: 'Unlock pattern' });
const lit = (container: HTMLElement) =>
  [...container.querySelectorAll('.ds-pattern-pad__dot')].map((g) => g.hasAttribute('data-on'));

function svgOf(container: HTMLElement) {
  const svg = container.querySelector('svg')!;
  svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 300, height: 300, right: 300, bottom: 300, x: 0, y: 0, toJSON() {} });
  return svg;
}

describe('PatternPad', () => {
  it('draws with the keys 1–9 and submits on Enter', () => {
    const onComplete = vi.fn();
    const { container } = render(<PatternPad onComplete={onComplete} />);
    for (const key of ['1', '3', '9', 'Enter']) fireEvent.keyDown(pad(), { key });
    // 1 → 3 crosses 2 and 3 → 9 crosses 6: both picked up on the way
    expect(onComplete).toHaveBeenCalledWith([0, 1, 2, 5, 8]);
    expect(lit(container)).toEqual([true, true, true, false, false, true, false, false, true]);
  });

  it('Backspace takes a dot back, Escape wipes', () => {
    const onComplete = vi.fn();
    const { container } = render(<PatternPad onComplete={onComplete} />);
    for (const key of ['5', '6', 'Backspace']) fireEvent.keyDown(pad(), { key });
    expect(lit(container).filter(Boolean)).toHaveLength(1);
    fireEvent.keyDown(pad(), { key: 'Escape' });
    expect(lit(container).filter(Boolean)).toHaveLength(0);
    fireEvent.keyDown(pad(), { key: 'Enter' });
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('draws with a pointer, sampling the stroke between events', () => {
    const onComplete = vi.fn();
    const { container } = render(<PatternPad onComplete={onComplete} />);
    const svg = svgOf(container);
    fireEvent.pointerDown(svg, { pointerId: 1, clientX: 50, clientY: 50 });
    fireEvent.pointerMove(svg, { pointerId: 1, clientX: 250, clientY: 50 }); // one jump over the top row
    fireEvent.pointerMove(svg, { pointerId: 1, clientX: 250, clientY: 250 });
    fireEvent.pointerUp(svg, { pointerId: 1, clientX: 250, clientY: 250 });
    expect(onComplete).toHaveBeenCalledWith([0, 1, 2, 5, 8]);
  });

  it('takes no input unless idle, and wipes when it goes back to idle', () => {
    const onComplete = vi.fn();
    const { container, rerender } = render(<PatternPad onComplete={onComplete} />);
    for (const key of ['1', '2', '3', '6', 'Enter']) fireEvent.keyDown(pad(), { key });
    rerender(<PatternPad onComplete={onComplete} status="error" />);
    expect(pad()).toHaveAttribute('data-status', 'error');
    fireEvent.keyDown(pad(), { key: '9' });
    expect(lit(container)[8]).toBe(false);
    expect(lit(container).filter(Boolean)).toHaveLength(4); // the wrong pattern stays drawn
    rerender(<PatternPad onComplete={onComplete} status="idle" />);
    expect(lit(container).filter(Boolean)).toHaveLength(0);
  });

  it('hides the line and the lit dots when showLine is off', () => {
    const { container } = render(<PatternPad onComplete={() => {}} showLine={false} />);
    for (const key of ['1', '2']) fireEvent.keyDown(pad(), { key });
    expect(lit(container).filter(Boolean)).toHaveLength(0);
    expect(container.querySelector('.ds-pattern-pad__line')).toBeNull();
  });

  it('buzzes per dot and on error when it can', () => {
    const vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true });
    const { rerender } = render(<PatternPad onComplete={() => {}} />);
    fireEvent.keyDown(pad(), { key: '1' });
    expect(vibrate).toHaveBeenCalledWith(12);
    rerender(<PatternPad onComplete={() => {}} status="error" />);
    expect(vibrate).toHaveBeenLastCalledWith([70, 50, 70]);
    // @ts-expect-error — cleanup of the stub
    delete navigator.vibrate;
  });
});
