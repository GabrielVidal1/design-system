import * as React from 'react';
import { flushSync, createPortal } from 'react-dom';
import { Lock } from 'lucide-react';

import { cn } from '../../lib/utils';
import { useScrollLock } from '../../hooks/use-overlay';
import { samePattern } from './pattern';
import { PatternPad } from './pattern-pad';
import type { PatternPadHandle, PatternPadStatus } from './pattern-pad';

/** What `verify` answers: right or wrong, and optionally how long the server makes you wait. */
export type PageLockVerdict = boolean | { ok: boolean; retryInMs?: number };

export interface PageLockProps {
  /** Check a drawn pattern. Throwing means "couldn't check" — it doesn't count as a wrong try. */
  verify: (pattern: number[]) => PageLockVerdict | Promise<PageLockVerdict>;
  /**
   * Whether a pattern exists. `false`: the first lock asks for a new one, drawn
   * twice. Leave it `undefined` while you find out — the page stays covered,
   * without a pad.
   */
  hasPattern?: boolean;
  /** Save a new pattern; `current` is the old one (null on first setup). Throw to refuse. */
  onSetPattern?: (pattern: number[], current: number[] | null) => void | Promise<void>;
  /** The site's name, shown above the pad. */
  title?: React.ReactNode;
  /** Shown above the title (a padlock by default). */
  icon?: React.ReactNode;
  /** Off: no lock, nothing rendered. */
  enabled?: boolean;
  /** Lock the moment the window loses focus or the tab is hidden. */
  lockOnBlur?: boolean;
  /**
   * Start locked on every load and reload. A same-site navigation from an
   * unlocked page of the same tab (a link to another page of the site, Back)
   * carries the unlock over.
   */
  lockOnLoad?: boolean;
  /** Wrong tries before a wait. */
  maxTries?: number;
  /** The wait after `maxTries` wrong tries. */
  lockoutMs?: number;
  /** The shortest pattern a new one may be. */
  minDots?: number;
  showLine?: boolean;
  vibrate?: boolean;
  /** Pause every playing `<video>` and `<audio>` when the page locks. */
  pauseMedia?: boolean;
  /** Names this lock's try counter in localStorage, when several sites share an origin. */
  storageKey?: string;
  onLock?: () => void;
  onUnlock?: () => void;
  className?: string;
}

type Mode = 'open' | 'unlock' | 'current' | 'new' | 'confirm';

const EVENT = 'ds-page-lock';
const HANDOFF = 'ds-page-lock:handoff';
/** How long a same-tab navigation may take to carry an unlock over. */
const HANDOFF_MS = 10_000;
/** The fade-out in page-lock.css is 200 ms. */
const EXIT_MS = 220;

/**
 * Lock or re-key a mounted `PageLock` from anywhere — a menu row, a shortcut,
 * a script on a page that isn't React.
 */
export const pageLock = {
  /** Cover the page now. */
  lock: () => window.dispatchEvent(new CustomEvent(EVENT, { detail: 'lock' })),
  /** Ask for the current pattern, then a new one twice. Cancel leaves it unlocked. */
  change: () => window.dispatchEvent(new CustomEvent(EVENT, { detail: 'change' })),
};

let arrivedUnlocked: boolean | undefined;

/** Did an unlocked page of this tab and site hand over to this one a moment ago? Read once per page. */
function consumeHandoff(): boolean {
  if (arrivedUnlocked !== undefined) return arrivedUnlocked;
  arrivedUnlocked = false;
  try {
    const at = Number(sessionStorage.getItem(HANDOFF));
    sessionStorage.removeItem(HANDOFF);
    const nav = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined;
    arrivedUnlocked = at > 0 && Date.now() - at < HANDOFF_MS && nav?.type !== 'reload';
  } catch {
    /* no storage: lock */
  }
  return arrivedUnlocked;
}

interface Tries {
  count: number;
  until: number;
}

function readTries(key: string): Tries {
  try {
    const t = JSON.parse(localStorage.getItem(key) ?? '') as Tries;
    if (typeof t.count === 'number' && typeof t.until === 'number') return t;
  } catch {
    /* fresh */
  }
  return { count: 0, until: 0 };
}

function writeTries(key: string, t: Tries) {
  try {
    localStorage.setItem(key, JSON.stringify(t));
  } catch {
    /* private mode: the counter lives until reload */
  }
}

/**
 * A full-screen pattern lock over the whole page — the Android lock screen for
 * a web app. It drops over the page the instant the window loses focus or the
 * tab is hidden (painted synchronously, so the app switcher's thumbnail is
 * already the lock), and on every load; the page underneath is made inert,
 * its keyboard shortcuts swallowed, its media paused.
 *
 * Storage-agnostic: `verify` checks a pattern (a server call, usually — a lock
 * whose answer ships in the bundle stops nobody), `onSetPattern` saves one.
 * With `hasPattern={false}` the first lock is the setup: draw, then draw again
 * to confirm. `pageLock.change()` re-keys it (current pattern, then the new one
 * twice). After `maxTries` wrong patterns the pad rests for `lockoutMs`; a
 * verdict's `retryInMs` (the server's own count) wins over the local one.
 *
 * Styled by `page-lock.css` alone, with the theme tokens and dark fallbacks, so
 * a page that has no Tailwind (or none of the tokens) can carry it too.
 *
 * @summary Full-screen privacy lock with an Android-style 9-dot pattern: comes
 * down when the tab loses focus and on load, unlocks with a pattern the app
 * checks (server-side, usually); first-run setup and pattern change built in.
 */
export function PageLock({
  verify,
  hasPattern,
  onSetPattern,
  title,
  icon,
  enabled = true,
  lockOnBlur = true,
  lockOnLoad = true,
  maxTries = 5,
  lockoutMs = 30_000,
  minDots = 4,
  showLine = true,
  vibrate = true,
  pauseMedia = true,
  storageKey = 'default',
  onLock,
  onUnlock,
  className,
}: PageLockProps) {
  const triesKey = `ds-page-lock:tries:${storageKey}`;
  const [mode, setModeState] = React.useState<Mode>(() =>
    enabled && lockOnLoad && !(typeof window !== 'undefined' && consumeHandoff()) ? 'unlock' : 'open',
  );
  const modeRef = React.useRef(mode);
  const [leaving, setLeaving] = React.useState(false);
  const [status, setStatus] = React.useState<PatternPadStatus>('idle');
  const [note, setNote] = React.useState<{ text: string; error?: boolean } | null>(null);
  const [until, setUntil] = React.useState(() => (typeof window === 'undefined' ? 0 : readTries(triesKey).until));
  const [now, setNow] = React.useState(() => Date.now());
  const draft = React.useRef<number[] | null>(null);
  const current = React.useRef<number[] | null>(null);
  const lockedAt = React.useRef(0);
  const root = React.useRef<HTMLDivElement>(null);
  const pad = React.useRef<PatternPadHandle>(null);
  const errorTimer = React.useRef<number>(0);
  const cb = React.useRef({ onLock, onUnlock });
  cb.current = { onLock, onUnlock };
  const hasPatternRef = React.useRef(hasPattern);
  hasPatternRef.current = hasPattern;

  const setMode = React.useCallback((m: Mode) => {
    modeRef.current = m;
    setModeState(m);
  }, []);

  const locked = mode !== 'open';
  const shown = enabled && (locked || leaving);

  const reset = React.useCallback(() => {
    window.clearTimeout(errorTimer.current);
    setStatus('idle');
    setNote(null);
    draft.current = null;
    current.current = null;
  }, []);

  const lockNow = React.useCallback(() => {
    if (modeRef.current === 'unlock') return;
    const was = modeRef.current;
    if (was === 'open') lockedAt.current = Date.now();
    // Painted before the event returns: the tab switcher snapshots the lock, not the page.
    flushSync(() => {
      setLeaving(false);
      setMode('unlock');
      reset();
    });
    if (was === 'open') {
      if (pauseMedia) {
        document.querySelectorAll<HTMLMediaElement>('video, audio').forEach((m) => {
          if (!m.paused) m.pause();
        });
      }
      cb.current.onLock?.();
    }
  }, [pauseMedia, reset, setMode]);

  const close = React.useCallback(() => {
    reset();
    setLeaving(true);
    setMode('open');
  }, [reset, setMode]);

  const unlock = React.useCallback(() => {
    close();
    cb.current.onUnlock?.();
  }, [close]);

  // The triggers: blur, hidden, bfcache restore, and pageLock.lock()/.change().
  React.useEffect(() => {
    if (!enabled) return;
    const onBlur = () => lockOnBlur && lockNow();
    const onVisibility = () => lockOnBlur && document.hidden && lockNow();
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted || !lockOnLoad) return;
      arrivedUnlocked = undefined;
      if (!consumeHandoff()) lockNow();
    };
    const onHide = () => {
      // Leaving for another page of the site: hand the unlock over. Navigating
      // away hides the page first, so a lock from the last second still counts.
      const fresh = modeRef.current === 'unlock' && Date.now() - lockedAt.current < 1000;
      try {
        if (modeRef.current === 'open' || fresh) sessionStorage.setItem(HANDOFF, String(Date.now()));
        else sessionStorage.removeItem(HANDOFF);
      } catch {
        /* no storage */
      }
    };
    const onCommand = (e: Event) => {
      const what = (e as CustomEvent<string>).detail;
      if (what === 'lock') lockNow();
      else if (what === 'change' && modeRef.current === 'open') {
        flushSync(() => {
          reset();
          setLeaving(false);
          setMode(hasPatternRef.current === false ? 'new' : 'current');
        });
      }
    };
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pageshow', onShow);
    window.addEventListener('pagehide', onHide);
    window.addEventListener(EVENT, onCommand);
    return () => {
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pageshow', onShow);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener(EVENT, onCommand);
    };
  }, [enabled, lockOnBlur, lockOnLoad, lockNow, reset, setMode]);

  // While locked, the page's own keyboard handlers never see a key: the pad does.
  React.useEffect(() => {
    if (!locked || !enabled) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as Element | null;
      const button = target?.tagName === 'BUTTON' && root.current?.contains(target);
      if (button && (e.key === 'Enter' || e.key === ' ' || e.key === 'Tab')) return;
      e.stopImmediatePropagation();
      // Modifier combos keep their browser meaning (reload, close the tab), just not the page's.
      if (e.type !== 'keydown' || e.ctrlKey || e.metaKey || e.altKey) return;
      const p = pad.current;
      if (/^[1-9]$/.test(e.key)) p?.press(Number(e.key) - 1);
      else if (e.key === 'Backspace') p?.back();
      else if (e.key === 'Enter') p?.submit();
      else if (e.key === 'Escape') p?.clear();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('keyup', onKey, true);
    window.addEventListener('keypress', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('keyup', onKey, true);
      window.removeEventListener('keypress', onKey, true);
    };
  }, [locked, enabled]);

  // The page behind is inert: no focus, no screen reader, no clicks.
  React.useEffect(() => {
    if (!locked || !enabled) return;
    const own = root.current;
    const made: Element[] = [];
    for (const el of Array.from(document.body.children)) {
      if (el === own || el.hasAttribute('inert') || el.tagName === 'SCRIPT') continue;
      el.setAttribute('inert', '');
      made.push(el);
    }
    own?.focus({ preventScroll: true });
    return () => made.forEach((el) => el.removeAttribute('inert'));
  }, [locked, enabled]);

  useScrollLock(locked && enabled);

  // The unlock fades out, then unmounts.
  React.useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => setLeaving(false), EXIT_MS);
    return () => window.clearTimeout(t);
  }, [leaving]);

  // The lockout countdown (`now` only drives the re-render).
  const waiting = until > Math.max(now, Date.now());
  React.useEffect(() => {
    if (!locked || until <= Date.now()) return;
    setNow(Date.now());
    const t = window.setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= until) window.clearInterval(t);
    }, 250);
    return () => window.clearInterval(t);
  }, [locked, until]);

  // No pattern yet: the lock is the setup.
  React.useEffect(() => {
    if (hasPattern === false && modeRef.current === 'unlock') {
      draft.current = null;
      setMode('new');
    }
  }, [hasPattern, mode, setMode]);

  React.useEffect(() => () => window.clearTimeout(errorTimer.current), []);

  const fail = (text: string, then?: () => void) => {
    setStatus('error');
    setNote({ text, error: true });
    window.clearTimeout(errorTimer.current);
    errorTimer.current = window.setTimeout(() => {
      setStatus('idle');
      if (then) {
        setNote(null);
        then();
      }
    }, 900);
  };

  const wait = (ms: number) => {
    const t = { count: 0, until: Date.now() + ms };
    writeTries(triesKey, t);
    setUntil(t.until);
    setNow(Date.now());
  };

  const check = async (pattern: number[]): Promise<boolean | null> => {
    let verdict: PageLockVerdict;
    try {
      verdict = await verify(pattern);
    } catch {
      return null;
    }
    const v = typeof verdict === 'boolean' ? { ok: verdict } : verdict;
    if (v.ok) {
      writeTries(triesKey, { count: 0, until: 0 });
      return true;
    }
    if (v.retryInMs && v.retryInMs > 0) {
      wait(v.retryInMs);
      return false;
    }
    const tries = readTries(triesKey);
    const count = tries.count + 1;
    if (count >= maxTries) wait(lockoutMs);
    else writeTries(triesKey, { count, until: 0 });
    return false;
  };

  const save = async (pattern: number[]) => {
    try {
      await onSetPattern?.(pattern, current.current);
      return true;
    } catch (e) {
      fail(e instanceof Error && e.message ? `Couldn't save it: ${e.message}` : "Couldn't save the pattern", () => {
        draft.current = null;
        setMode('new');
      });
      return false;
    }
  };

  const onComplete = async (pattern: number[]) => {
    const m = modeRef.current;
    if (m === 'unlock' || m === 'current') {
      setStatus('busy');
      setNote(null);
      const ok = await check(pattern);
      if (modeRef.current !== m) return; // re-locked meanwhile
      if (ok === null) return fail("Couldn't check it — try again");
      if (!ok) {
        const tries = readTries(triesKey);
        if (tries.until > Date.now()) return fail(''); // the wait's countdown says it
        const left = maxTries - tries.count;
        return fail(left <= 2 ? `Wrong pattern · ${left} ${left > 1 ? 'tries' : 'try'} left` : 'Wrong pattern');
      }
      if (m === 'unlock') return unlock();
      current.current = pattern;
      setStatus('idle');
      setNote(null);
      return setMode('new');
    }
    if (m === 'new') {
      if (pattern.length < minDots) return fail(`Connect at least ${minDots} dots`);
      draft.current = pattern;
      setStatus('idle');
      setNote(null);
      return setMode('confirm');
    }
    if (m === 'confirm') {
      if (!draft.current || !samePattern(draft.current, pattern)) {
        return fail("They don't match — start again", () => {
          draft.current = null;
          setMode('new');
        });
      }
      setStatus('busy');
      if (await save(pattern)) unlock();
    }
  };

  if (!shown || typeof document === 'undefined') return null;

  const seconds = Math.ceil((until - Date.now()) / 1000);
  const loading = mode === 'unlock' && hasPattern === undefined;
  const hint = waiting
    ? `Too many tries — wait ${seconds} s`
    : note?.text
      ? note.text
      : mode === 'unlock'
        ? 'Draw your pattern'
        : mode === 'current'
          ? 'Draw your current pattern'
          : mode === 'new'
            ? current.current || hasPattern
              ? 'Draw a new pattern'
              : 'Choose an unlock pattern'
            : 'Draw it again to confirm';
  const padStatus: PatternPadStatus = waiting && status === 'idle' ? 'busy' : status;

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="Locked"
      tabIndex={-1}
      data-state={leaving && !locked ? 'closed' : 'open'}
      data-mode={mode}
      className={cn('ds-page-lock', className)}
    >
      <div className="ds-page-lock__body">
        <div className="ds-page-lock__head">
          <span className="ds-page-lock__icon">{icon ?? <Lock aria-hidden="true" />}</span>
          {title != null && <div className="ds-page-lock__title">{title}</div>}
          <p className="ds-page-lock__hint" data-error={(note?.error && !waiting) || undefined} aria-live="polite">
            {loading ? ' ' : hint}
          </p>
        </div>
        {!loading && (
          <PatternPad
            ref={pad}
            onComplete={onComplete}
            status={padStatus}
            showLine={showLine}
            vibrate={vibrate}
            resetKey={mode}
            label={hint}
            className="ds-page-lock__pad"
          />
        )}
        <div className="ds-page-lock__foot">
          {(mode === 'current' || ((mode === 'new' || mode === 'confirm') && current.current)) && (
            <button type="button" className="ds-page-lock__cancel" onClick={close}>
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
