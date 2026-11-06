import { useCallback, useEffect, useState } from 'react';

import { localDraftStore } from './draft-store';
import type { RichDraft, RichDraftStore } from './types';

const PREFIX = 'drafts:';
const MAX_DRAFTS = 100;

function uid(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function load(store: RichDraftStore, key: string): RichDraft[] {
  try {
    const raw = store.get(key);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed)
      ? parsed.filter(
          (d): d is RichDraft =>
            typeof d === 'object' && d !== null && typeof (d as RichDraft).id === 'string',
        )
      : [];
  } catch {
    return [];
  }
}

function store(s: RichDraftStore, key: string, drafts: RichDraft[]) {
  try {
    if (drafts.length) s.set(key, JSON.stringify(drafts));
    else s.remove(key);
  } catch {
    /* best effort */
  }
}

export interface SavedDrafts {
  /** Newest first. */
  drafts: RichDraft[];
  /** Store a new draft (id/savedAt stamped here); returns the stored record. */
  save: (draft: Omit<RichDraft, 'id' | 'savedAt'>) => RichDraft;
  remove: (id: string) => void;
}

/**
 * The composer's saved-drafts shelf: a list of {@link RichDraft} records
 * (text + selected tag ids + files + caller extra), newest first, kept under
 * `drafts:<key>` in a {@link RichDraftStore} (default: localStorage,
 * `rich-input:drafts:<key>`) and shared across tabs and hook instances — and
 * across devices with a synced store. Namespaced by the composer's draft key
 * so different composers keep separate shelves.
 */
export function useSavedDrafts(key: string | null | undefined, draftStore?: RichDraftStore): SavedDrafts {
  const s = draftStore ?? localDraftStore();
  const storageKey = PREFIX + (key ?? 'default');
  const [drafts, setDrafts] = useState<RichDraft[]>(() => load(s, storageKey));

  // A key/store change, or a write from elsewhere, re-reads.
  useEffect(() => {
    setDrafts(load(s, storageKey));
    if (!s.subscribe) return;
    return s.subscribe((k) => {
      if (k === storageKey) setDrafts(load(s, storageKey));
    });
  }, [s, storageKey]);

  // Each change starts from what is stored now, not this instance's copy, so
  // two composers (or tabs) on one shelf never drop each other's drafts.
  const save = useCallback(
    (draft: Omit<RichDraft, 'id' | 'savedAt'>): RichDraft => {
      const record: RichDraft = { ...draft, id: uid(), savedAt: Date.now() };
      const next = [record, ...load(s, storageKey)].slice(0, MAX_DRAFTS);
      store(s, storageKey, next);
      setDrafts(next);
      return record;
    },
    [s, storageKey],
  );

  const remove = useCallback(
    (id: string) => {
      const next = load(s, storageKey).filter((d) => d.id !== id);
      store(s, storageKey, next);
      setDrafts(next);
    },
    [s, storageKey],
  );

  return { drafts, save, remove };
}
