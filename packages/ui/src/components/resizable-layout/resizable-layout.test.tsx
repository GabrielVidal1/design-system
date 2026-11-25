import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ResizableLayout } from './resizable-layout';

/** A matchMedia whose `(min-width: …)` answer is `desktop`; nothing else matches. */
const stubViewport = (desktop: boolean) => {
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: q.includes('min-width') ? desktop : false,
    media: q,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
};

function Shell({ initial = false, reopen = true }: { initial?: boolean; reopen?: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <ResizableLayout
      left={{ content: <nav>Nav</nav>, reopenButton: reopen ? { title: 'Open nav' } : undefined }}
      leftOpen={open}
      onLeftOpenChange={setOpen}
    >
      <main>Center</main>
    </ResizableLayout>
  );
}

const reopen = () => {
  const el = document.querySelector<HTMLButtonElement>('[data-reopen="left"]');
  if (!el) throw new Error('no reopen button');
  return el;
};

describe('ResizableLayout reopen button', () => {
  afterEach(() => vi.unstubAllGlobals());

  describe('on mobile', () => {
    beforeEach(() => stubViewport(false));

    it('floats in the center while the drawer is closed and opens it', async () => {
      const user = userEvent.setup();
      render(<Shell />);
      expect(reopen()).toHaveAttribute('data-state', 'shown');
      expect(reopen()).not.toHaveAttribute('aria-hidden');
      await user.click(screen.getByRole('button', { name: 'Open nav' }));
      expect(reopen()).toHaveAttribute('data-state', 'hidden');
      expect(reopen()).toHaveAttribute('aria-hidden', 'true');
      expect(reopen()).toHaveAttribute('tabindex', '-1');
    });

    it('is hidden while the drawer is open', () => {
      render(<Shell initial />);
      expect(reopen()).toHaveAttribute('data-state', 'hidden');
      expect(reopen().style.pointerEvents).toBe('none');
    });

    it('is not rendered for a side that did not ask for one', () => {
      render(<Shell reopen={false} />);
      expect(document.querySelector('[data-reopen]')).toBeNull();
    });
  });
  // The desktop branch (react-resizable-panels) needs real layout: jsdom has
  // none, so it is checked in a browser (the docs demo) instead.
});
