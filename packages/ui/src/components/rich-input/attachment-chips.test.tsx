import { createRef, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AttachmentChips } from './parts';
import { RichInput } from './rich-input';
import type { RichFile, RichInputHandle } from './types';

const file = (i: number): RichFile => ({
  id: `f${i}`,
  name: `file-${i}.txt`,
  size: 100,
  contentType: 'text/plain',
});
const files = (n: number) => Array.from({ length: n }, (_, i) => file(i + 1));
const names = () => screen.queryAllByText(/^file-\d+\.txt$/).map((el) => el.textContent);

describe('AttachmentChips', () => {
  it('shows every file, with no pills, up to showMax', () => {
    render(<AttachmentChips files={files(5)} onRemove={() => {}} onClear={() => {}} />);
    expect(names()).toHaveLength(5);
    expect(screen.queryByText(/more$/)).toBeNull();
    expect(screen.queryByText('Clear all')).toBeNull();
  });

  it('collapses past showMax to the first files behind "+N more"', () => {
    render(<AttachmentChips files={files(12)} onRemove={() => {}} onClear={() => {}} />);
    expect(names()).toEqual(['file-1.txt', 'file-2.txt', 'file-3.txt', 'file-4.txt', 'file-5.txt']);
    expect(screen.getByText('+7 more')).toBeInTheDocument();
    expect(screen.getByText('Clear all')).toBeInTheDocument();
  });

  it('expands into a capped scroll box with "Show less", and folds back', () => {
    const { container } = render(
      <AttachmentChips files={files(12)} onRemove={() => {}} onClear={() => {}} />,
    );
    fireEvent.click(screen.getByText('+7 more'));
    expect(names()).toHaveLength(12);
    const box = container.querySelector('[data-attachments="expanded"]') as HTMLElement;
    expect(box.style.maxHeight).not.toBe('');
    expect(box.className).toContain('overflow-y-auto');
    expect(screen.getByText('Clear all')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Show less'));
    expect(names()).toHaveLength(5);
    expect(screen.getByText('+7 more')).toBeInTheDocument();
  });

  it('honours a custom showMax and Infinity', () => {
    const { rerender } = render(
      <AttachmentChips files={files(4)} onRemove={() => {}} showMax={2} />,
    );
    expect(screen.getByText('+2 more')).toBeInTheDocument();
    // No onClear: no "Clear all", even collapsed.
    expect(screen.queryByText('Clear all')).toBeNull();
    rerender(<AttachmentChips files={files(40)} onRemove={() => {}} showMax={Infinity} />);
    expect(names()).toHaveLength(40);
  });

  it('starts collapsed again once the batch is small, then big again', () => {
    function Harness() {
      const [list, setList] = useState(files(8));
      return (
        <>
          <button type="button" onClick={() => setList(files(2))}>
            shrink
          </button>
          <button type="button" onClick={() => setList(files(9))}>
            grow
          </button>
          <AttachmentChips files={list} onRemove={() => {}} />
        </>
      );
    }
    render(<Harness />);
    fireEvent.click(screen.getByText('+3 more'));
    expect(screen.getByText('Show less')).toBeInTheDocument();
    fireEvent.click(screen.getByText('shrink'));
    fireEvent.click(screen.getByText('grow'));
    expect(screen.getByText('+4 more')).toBeInTheDocument();
    expect(screen.queryByText('Show less')).toBeNull();
  });
});

describe('RichInput attachments', () => {
  it('collapses past 5 files by default and "Clear all" empties them', () => {
    const ref = createRef<RichInputHandle>();
    render(<RichInput ref={ref} uploadFiles={async () => []} />);
    act(() => ref.current!.setFiles(files(9)));
    expect(names()).toHaveLength(5);
    expect(screen.getByText('+4 more')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Clear all'));
    expect(names()).toHaveLength(0);
  });

  it('filesShowMax changes the cut', () => {
    const ref = createRef<RichInputHandle>();
    render(<RichInput ref={ref} uploadFiles={async () => []} filesShowMax={2} />);
    act(() => ref.current!.setFiles(files(3)));
    expect(names()).toHaveLength(2);
    expect(screen.getByText('+1 more')).toBeInTheDocument();
  });
});
