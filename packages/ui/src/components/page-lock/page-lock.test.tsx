import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PageLock, pageLock } from './page-lock';

const PATTERN = [0, 1, 2, 5];
const right = (p: number[]) => p.join() === PATTERN.join();

/** Type a pattern the way a desktop user would: digits, then Enter. */
async function draw(dots: number[]) {
  for (const d of dots) fireEvent.keyDown(document.body, { key: String(d + 1) });
  fireEvent.keyDown(document.body, { key: 'Enter' });
  await act(async () => {}); // verify / onSetPattern resolve
}

const lock = () => document.querySelector('.ds-page-lock');
const hint = () => document.querySelector('.ds-page-lock__hint')?.textContent;

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.useFakeTimers({ shouldAdvanceTime: true });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('PageLock', () => {
  it('starts locked, unlocks on the right pattern, then fades out', async () => {
    const onUnlock = vi.fn();
    render(<PageLock title="af" hasPattern verify={right} onUnlock={onUnlock} />);
    expect(screen.getByRole('dialog', { name: 'Locked' })).toBeInTheDocument();
    expect(screen.getByText('af')).toBeInTheDocument();
    expect(hint()).toBe('Draw your pattern');

    await draw(PATTERN);
    expect(onUnlock).toHaveBeenCalledTimes(1);
    expect(lock()).toHaveAttribute('data-state', 'closed');
    act(() => vi.advanceTimersByTime(300));
    expect(lock()).toBeNull();
  });

  it('locks again the moment the window loses focus or the tab hides', async () => {
    const onLock = vi.fn();
    render(<PageLock hasPattern verify={right} onLock={onLock} lockOnLoad={false} />);
    expect(lock()).toBeNull();

    act(() => window.dispatchEvent(new Event('blur')));
    expect(lock()).toHaveAttribute('data-state', 'open');
    expect(onLock).toHaveBeenCalledTimes(1);

    await draw(PATTERN);
    act(() => vi.advanceTimersByTime(300));
    expect(lock()).toBeNull();

    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    act(() => document.dispatchEvent(new Event('visibilitychange')));
    expect(lock()).not.toBeNull();
    Object.defineProperty(document, 'hidden', { value: false, configurable: true });
  });

  it('pauses media when it locks', () => {
    render(<PageLock hasPattern verify={right} lockOnLoad={false} />);
    const video = document.createElement('video');
    const pause = vi.fn();
    Object.defineProperty(video, 'paused', { value: false });
    video.pause = pause;
    document.body.appendChild(video);
    act(() => window.dispatchEvent(new Event('blur')));
    expect(pause).toHaveBeenCalled();
    video.remove();
  });

  it('counts wrong tries, then makes you wait', async () => {
    const verify = vi.fn(right);
    render(<PageLock hasPattern verify={verify} maxTries={3} lockoutMs={30_000} />);

    await draw([0, 1, 2]);
    expect(hint()).toBe('Wrong pattern · 2 tries left');
    act(() => vi.advanceTimersByTime(1000));
    await draw([0, 1, 2]);
    expect(hint()).toBe('Wrong pattern · 1 try left');
    act(() => vi.advanceTimersByTime(1000));
    await draw([0, 1, 2]);
    expect(hint()).toMatch(/^Too many tries — wait \d+ s$/);

    // the pad is off while waiting
    act(() => vi.advanceTimersByTime(1000));
    await draw(PATTERN);
    expect(verify).toHaveBeenCalledTimes(3);

    act(() => vi.advanceTimersByTime(30_000));
    await draw(PATTERN);
    expect(verify).toHaveBeenCalledTimes(4);
    expect(lock()).toHaveAttribute('data-state', 'closed');
  });

  it("takes the server's wait over its own count", async () => {
    render(<PageLock hasPattern verify={() => ({ ok: false, retryInMs: 12_000 })} />);
    await draw([0, 1, 2]);
    expect(hint()).toBe('Too many tries — wait 12 s');
  });

  it("doesn't count a check that failed", async () => {
    render(
      <PageLock
        hasPattern
        maxTries={1}
        verify={() => {
          throw new Error('offline');
        }}
      />,
    );
    await draw(PATTERN);
    expect(hint()).toBe("Couldn't check it — try again");
  });

  it('first run: choose a pattern, at least 4 dots, drawn twice', async () => {
    const onSetPattern = vi.fn();
    render(<PageLock hasPattern={false} verify={right} onSetPattern={onSetPattern} />);
    expect(hint()).toBe('Choose an unlock pattern');

    await draw([0, 1, 2]);
    expect(hint()).toBe('Connect at least 4 dots');
    act(() => vi.advanceTimersByTime(1000));

    await draw([6, 7, 8, 5]);
    expect(hint()).toBe('Draw it again to confirm');
    await draw([6, 7, 8, 4]);
    expect(hint()).toBe("They don't match — start again");
    act(() => vi.advanceTimersByTime(1000));
    expect(hint()).toBe('Choose an unlock pattern');

    await draw([6, 7, 8, 5]);
    await draw([6, 7, 8, 5]);
    expect(onSetPattern).toHaveBeenCalledWith([6, 7, 8, 5], null);
    expect(lock()).toHaveAttribute('data-state', 'closed');
  });

  it('pageLock.change(): current pattern, then the new one twice; Cancel backs out', async () => {
    const onSetPattern = vi.fn();
    render(<PageLock hasPattern verify={right} onSetPattern={onSetPattern} lockOnLoad={false} />);

    act(() => pageLock.change());
    expect(hint()).toBe('Draw your current pattern');
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    act(() => vi.advanceTimersByTime(300));
    expect(lock()).toBeNull();

    act(() => pageLock.change());
    await draw(PATTERN);
    expect(hint()).toBe('Draw a new pattern');
    await draw([8, 7, 6, 3]);
    await draw([8, 7, 6, 3]);
    expect(onSetPattern).toHaveBeenCalledWith([8, 7, 6, 3], PATTERN);
  });

  it('keeps the keyboard from the page and makes it inert', () => {
    const page = document.createElement('div');
    page.id = 'app';
    document.body.appendChild(page);
    const onKey = vi.fn();
    document.addEventListener('keydown', onKey);

    render(<PageLock hasPattern verify={right} />);
    fireEvent.keyDown(document.body, { key: 'j' });
    fireEvent.keyDown(document.body, { key: 'z', ctrlKey: true });
    expect(onKey).not.toHaveBeenCalled();
    expect(page).toHaveAttribute('inert');

    document.removeEventListener('keydown', onKey);
    page.remove();
  });

  it('covers the page without a pad while it learns whether a pattern exists', () => {
    render(<PageLock verify={right} />);
    expect(lock()).not.toBeNull();
    expect(screen.queryByRole('group')).toBeNull();
  });

  it('pageLock.lock() locks from anywhere; enabled={false} renders nothing', () => {
    const { rerender } = render(<PageLock hasPattern verify={right} lockOnLoad={false} />);
    act(() => pageLock.lock());
    expect(lock()).not.toBeNull();
    rerender(<PageLock hasPattern verify={right} lockOnLoad={false} enabled={false} />);
    expect(lock()).toBeNull();
  });

  it('carries an unlock over to the next page of the same tab, not to a reload', async () => {
    vi.resetModules();
    sessionStorage.setItem('ds-page-lock:handoff', String(Date.now()));
    const fresh = await import('./page-lock');
    render(<fresh.PageLock hasPattern verify={right} />);
    expect(lock()).toBeNull();
    // read once: the next page load starts locked again
    expect(sessionStorage.getItem('ds-page-lock:handoff')).toBeNull();
  });

  it('writes the hand-over when an unlocked page goes away', async () => {
    render(<PageLock hasPattern verify={right} lockOnLoad={false} />);
    act(() => window.dispatchEvent(new Event('pagehide')));
    expect(Number(sessionStorage.getItem('ds-page-lock:handoff'))).toBeGreaterThan(0);
  });
});
