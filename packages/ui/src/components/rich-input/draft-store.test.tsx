import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RichInput } from './rich-input';
import { useDraft } from './use-draft';
import { useSavedDrafts } from './use-saved-drafts';
import type { RichDraftStore, RichFile } from './types';

/** An in-memory store standing in for a server-synced one: `remote` writes as
 *  another device would — the value lands and the listeners hear the key. */
function memoryStore() {
  const data = new Map<string, string>();
  const listeners = new Set<(k: string) => void>();
  const store: RichDraftStore = {
    get: (k) => data.get(k) ?? null,
    set: (k, v) => void data.set(k, v),
    remove: (k) => void data.delete(k),
    subscribe(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
  const remote = (k: string, v: unknown) => {
    if (v == null) data.delete(k);
    else data.set(k, JSON.stringify(v));
    listeners.forEach((l) => l(k));
  };
  return { store, data, remote };
}

const text = (data: Map<string, string>, k: string) => {
  const raw = data.get(k);
  return raw ? (JSON.parse(raw) as { text: string }).text : null;
};

describe('useDraft with a custom store', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('keeps the live draft under draft:<key>', () => {
    const { store, data } = memoryStore();
    const { result } = renderHook(() => useDraft('spawn:p1', { store }));
    act(() => result.current.setText('hello'));
    act(() => vi.advanceTimersByTime(250));
    expect(text(data, 'draft:spawn:p1')).toBe('hello');
    expect(localStorage.getItem('rich-input:draft:spawn:p1')).toBeNull();
  });

  it('takes a change made elsewhere at once when it may, and does not echo it back', () => {
    const { store, data, remote } = memoryStore();
    const set = vi.spyOn(store, 'set');
    const { result } = renderHook(() => useDraft('k', { store, canReplace: () => true }));
    const before = result.current.loadId;
    act(() => remote('draft:k', { text: 'from the phone', tags: ['a'] }));
    expect(result.current.text).toBe('from the phone');
    expect(result.current.meta?.tags).toEqual(['a']);
    expect(result.current.loadId).toBe(before + 1);
    act(() => vi.advanceTimersByTime(1000));
    expect(set).not.toHaveBeenCalled();
    expect(text(data, 'draft:k')).toBe('from the phone');
  });

  it('waits while the user types, then takes it on refresh', () => {
    const { store, remote } = memoryStore();
    let typing = true;
    const { result } = renderHook(() => useDraft('k', { store, canReplace: () => !typing }));
    act(() => remote('draft:k', { text: 'elsewhere' }));
    expect(result.current.text).toBe('');
    typing = false;
    act(() => result.current.refresh());
    expect(result.current.text).toBe('elsewhere');
  });

  it("a write still owed wins over a change made elsewhere", () => {
    const { store, data, remote } = memoryStore();
    const { result } = renderHook(() => useDraft('k', { store, canReplace: () => true }));
    act(() => result.current.setText('mine'));
    act(() => remote('draft:k', { text: 'theirs' }));
    expect(result.current.text).toBe('mine');
    act(() => vi.advanceTimersByTime(250));
    expect(text(data, 'draft:k')).toBe('mine');
  });

  it('keeps the uploaded files, never a browser File or an object URL', () => {
    const { store, data } = memoryStore();
    const { result } = renderHook(() => useDraft('k', { store }));
    const up: RichFile = { id: 'u', name: 'a.png', size: 1, contentType: 'image/png', url: '/api/upload/a.png' };
    const local: RichFile = { id: 'l', name: 'b.txt', size: 1, contentType: 'text/plain', meta: new Blob(['x']) };
    const blob: RichFile = { id: 'b', name: 'c.png', size: 1, contentType: 'image/png', url: 'blob:x' };
    act(() => result.current.setFiles([up, local, blob]));
    act(() => vi.advanceTimersByTime(250));
    expect(JSON.parse(data.get('draft:k')!).files).toEqual([up]);
    const again = renderHook(() => useDraft('k', { store }));
    expect(again.result.current.files).toEqual([up]);
  });

  it('a draft emptied elsewhere is removed here too', () => {
    const { store, remote } = memoryStore();
    store.set('draft:k', JSON.stringify({ text: 'old' }));
    const { result } = renderHook(() => useDraft('k', { store, canReplace: () => true }));
    expect(result.current.text).toBe('old');
    act(() => remote('draft:k', null));
    expect(result.current.text).toBe('');
  });
});

describe('useSavedDrafts with a custom store', () => {
  it('reads, writes and follows the shelf under drafts:<key>', () => {
    const { store, data, remote } = memoryStore();
    const { result } = renderHook(() => useSavedDrafts('k', store));
    act(() => void result.current.save({ text: 'one', tags: [], files: [] }));
    expect(JSON.parse(data.get('drafts:k')!)).toHaveLength(1);
    act(() =>
      remote('drafts:k', [
        { id: 'x', text: 'from the phone', tags: [], files: [], savedAt: 1 },
        ...JSON.parse(data.get('drafts:k')!),
      ]),
    );
    expect(result.current.drafts.map((d) => d.text)).toEqual(['from the phone', 'one']);
    act(() => result.current.remove('x'));
    expect(JSON.parse(data.get('drafts:k')!).map((d: { text: string }) => d.text)).toEqual(['one']);
  });

  it('two instances on one shelf never drop each other’s drafts', () => {
    const { store } = memoryStore();
    const a = renderHook(() => useSavedDrafts('k', store));
    const b = renderHook(() => useSavedDrafts('k', store));
    act(() => void a.result.current.save({ text: 'a', tags: [], files: [] }));
    act(() => void b.result.current.save({ text: 'b', tags: [], files: [] }));
    expect(JSON.parse(store.get('drafts:k')!).map((d: { text: string }) => d.text)).toEqual(['b', 'a']);
  });
});

describe('RichInput draftStore / draftKey', () => {
  it('shows a change made on another device while not focused, and keeps the history key apart', () => {
    const { store, remote } = memoryStore();
    render(<RichInput cacheKey="hist" draftKey="spawn:work" draftStore={store} />);
    const ta = screen.getByRole('textbox') as HTMLTextAreaElement;
    act(() => remote('draft:spawn:work', { text: 'started on the phone' }));
    expect(ta.value).toBe('started on the phone');
  });

  it('holds a change made elsewhere while focused and takes it on blur', () => {
    const { store, remote } = memoryStore();
    render(
      <div>
        <RichInput draftKey="k" draftStore={store} />
        <button type="button">elsewhere</button>
      </div>,
    );
    const ta = screen.getByRole('textbox') as HTMLTextAreaElement;
    fireEvent.focus(ta);
    act(() => remote('draft:k', { text: 'from the desk' }));
    expect(ta.value).toBe('');
    fireEvent.blur(ta, { relatedTarget: screen.getByText('elsewhere') });
    expect(ta.value).toBe('from the desk');
  });
});
