import * as React from 'react';

import { cn } from '../../lib/utils';
import { DOT_COUNT, extendPattern } from './pattern';

export type PatternPadStatus = 'idle' | 'busy' | 'error' | 'success';

/** Drive the pad from outside — what `PageLock` does with the keyboard. */
export interface PatternPadHandle {
  /** Connect dot `dot` (0–8), as a finger passing over it would. */
  press: (dot: number) => void;
  /** Take the last dot back. */
  back: () => void;
  /** Hand the dots drawn so far to `onComplete`. */
  submit: () => void;
  /** Wipe the drawing. */
  clear: () => void;
}

export interface PatternPadProps {
  /** The finger left the pad (or Enter was pressed) with these dots connected, in order. */
  onComplete: (pattern: number[]) => void;
  /**
   * What the caller made of the last pattern. `busy` holds it while you check
   * it, `error` paints it red and shakes, `success` keeps it drawn; input is off
   * in all three. Going back to `idle` wipes it.
   */
  status?: PatternPadStatus;
  disabled?: boolean;
  /** Draw the line and light the dots as they are connected (Android's "make pattern visible"). */
  showLine?: boolean;
  /** A short buzz per dot and a longer one on `error`, where the device can (Android). */
  vibrate?: boolean;
  /** Change it to wipe the drawing. */
  resetKey?: string | number;
  /** Accessible name of the pad. */
  label?: string;
  className?: string;
}

/** The viewBox is 300 × 300: dot centres sit at 50, 150 and 250 on each axis. */
const VIEW = 300;
const HIT = 36;
const centre = (dot: number) => ({ x: 50 + (dot % 3) * 100, y: 50 + Math.floor(dot / 3) * 100 });
const DOTS = Array.from({ length: DOT_COUNT }, (_, i) => i);

function dotAt(x: number, y: number): number | null {
  for (const d of DOTS) {
    const c = centre(d);
    if ((c.x - x) ** 2 + (c.y - y) ** 2 <= HIT * HIT) return d;
  }
  return null;
}

function buzz(on: boolean, pattern: number | number[]) {
  if (on && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* a browser may refuse before the first tap */
    }
  }
}

/**
 * A 3×3 grid of dots joined by one stroke — the Android unlock pattern as an
 * input. Pointer events with capture, so a finger, a pen and a mouse all draw;
 * a stroke that passes straight over a free dot picks it up on the way (0 → 2
 * takes 1), and no dot is used twice. On a keyboard the digits 1–9 are the dots
 * (laid out like a phone keypad), Backspace takes one back, Enter submits and
 * Escape wipes. It only collects the pattern: checking it is the caller's job,
 * reported back through `status`. Plain CSS (`page-lock.css`), so it works on
 * a page that has no Tailwind.
 *
 * @summary 3×3 dot-pattern input (Android unlock pattern), drawn with a finger, a
 * mouse or the keys 1–9. The drawing half of `PageLock`.
 */
export const PatternPad = React.forwardRef<PatternPadHandle, PatternPadProps>(function PatternPad(
  {
    onComplete,
    status = 'idle',
    disabled = false,
    showLine = true,
    vibrate = true,
    resetKey,
    label = 'Unlock pattern',
    className,
  },
  ref,
) {
  const svg = React.useRef<SVGSVGElement>(null);
  const [path, setPathState] = React.useState<number[]>([]);
  const pathRef = React.useRef<number[]>([]);
  const [cursor, setCursor] = React.useState<{ x: number; y: number } | null>(null);
  const last = React.useRef<{ x: number; y: number } | null>(null);
  const pointer = React.useRef<number | null>(null);
  const interactive = status === 'idle' && !disabled;

  const setPath = React.useCallback((next: number[]) => {
    pathRef.current = next;
    setPathState(next);
  }, []);

  const add = React.useCallback(
    (dot: number) => {
      const next = extendPattern(pathRef.current, dot);
      if (next.length === pathRef.current.length) return;
      setPath(next);
      buzz(vibrate, 12);
    },
    [setPath, vibrate],
  );

  const finish = React.useCallback(() => {
    const done = pathRef.current;
    pointer.current = null;
    last.current = null;
    setCursor(null);
    if (done.length > 0) onComplete([...done]);
  }, [onComplete]);

  // Back to idle wipes the board; an error buzzes.
  React.useEffect(() => {
    if (status === 'idle') setPath([]);
    if (status === 'error') buzz(vibrate, [70, 50, 70]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on a status change only
  }, [status]);

  React.useEffect(() => setPath([]), [resetKey, setPath]);

  React.useImperativeHandle(
    ref,
    () => ({
      press: (dot) => interactive && add(dot),
      back: () => interactive && setPath(pathRef.current.slice(0, -1)),
      submit: () => interactive && pointer.current === null && finish(),
      clear: () => interactive && setPath([]),
    }),
    [interactive, add, finish, setPath],
  );

  const toLocal = (e: React.PointerEvent) => {
    const box = svg.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - box.left) / (box.width || 1)) * VIEW,
      y: ((e.clientY - box.top) / (box.height || 1)) * VIEW,
    };
  };

  // Sample the segment since the last event, so a fast flick still lands on
  // every dot it crosses.
  const track = (to: { x: number; y: number }) => {
    const from = last.current ?? to;
    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 12));
    for (let i = 1; i <= steps; i++) {
      const d = dotAt(from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps);
      if (d !== null) add(d);
    }
    last.current = to;
    setCursor(to);
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive || pointer.current !== null || e.button > 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pointer.current = e.pointerId;
    setPath([]);
    last.current = null;
    track(toLocal(e));
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (pointer.current !== e.pointerId) return;
    track(toLocal(e));
  };

  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (pointer.current !== e.pointerId) return;
    finish();
  };

  const onPointerCancel = (e: React.PointerEvent<SVGSVGElement>) => {
    if (pointer.current !== e.pointerId) return;
    pointer.current = null;
    last.current = null;
    setCursor(null);
    setPath([]);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!interactive) return;
    if (/^[1-9]$/.test(e.key)) add(Number(e.key) - 1);
    else if (e.key === 'Backspace') setPath(pathRef.current.slice(0, -1));
    else if (e.key === 'Enter') finish();
    else if (e.key === 'Escape') setPath([]);
    else return;
    e.preventDefault();
  };

  const tail = path.length > 0 ? centre(path[path.length - 1]) : null;
  const points = path.map((d) => `${centre(d).x},${centre(d).y}`).join(' ');
  const lit = showLine || status === 'error';

  return (
    <div
      role="group"
      aria-label={label}
      aria-disabled={!interactive || undefined}
      tabIndex={disabled ? -1 : 0}
      data-status={status}
      onKeyDown={onKeyDown}
      className={cn('ds-pattern-pad', className)}
    >
      <svg
        ref={svg}
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        className="ds-pattern-pad__svg"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onLostPointerCapture={onPointerUp}
        aria-hidden="true"
      >
        {lit && path.length > 1 && <polyline className="ds-pattern-pad__line" points={points} />}
        {lit && tail && cursor && <line className="ds-pattern-pad__line" x1={tail.x} y1={tail.y} x2={cursor.x} y2={cursor.y} />}
        {DOTS.map((d) => {
          const on = lit && path.includes(d);
          const c = centre(d);
          return (
            <g key={d} className="ds-pattern-pad__dot" data-on={on || undefined}>
              <circle className="ds-pattern-pad__halo" cx={c.x} cy={c.y} r={28} />
              <circle className="ds-pattern-pad__core" cx={c.x} cy={c.y} r={8} />
            </g>
          );
        })}
      </svg>
      <span className="ds-pattern-pad__sr" aria-live="polite">
        {path.length === 0 ? '' : `${path.length} dot${path.length > 1 ? 's' : ''} connected`}
      </span>
    </div>
  );
});
