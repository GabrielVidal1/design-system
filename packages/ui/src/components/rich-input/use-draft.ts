import { useCallback, useEffect, useRef, useState } from 'react';

import { localDraftStore } from './draft-store';
import type { RichDraftStore, RichFile } from './types';

const PREFIX = 'draft:';
const DEFAULT_DEBOUNCE_MS = 250;

type Where = 'local' | 'session';

/** What the live (auto-persisted) draft remembers besides the text. */
export interface DraftMeta {
  /** Ids of the tags selected with the draft. */
  tags: string[];
  /** State of the master switch, when the composer shows one. */
  masterOn?: boolean;
}

interface Loaded {
  text: string;
  meta: DraftMeta | null;
  files: RichFile[];
}

const EMPTY: Loaded = { text: '', meta: null, files: [] };

function isFile(f: unknown): f is RichFile {
  return (
    typeof f === 'object' &&
    f !== null &&
    typeof (f as RichFile).id === 'string' &&
    typeof (f as RichFile).name === 'string'
  );
}

/**
 * The attachments a draft can keep: the ones that survive a JSON round-trip —
 * uploaded files (a `url` and plain data), never a browser `File`/`Blob` or an
 * object URL, which die with the page.
 */
export function persistableFiles(files: RichFile[]): RichFile[] {
  return files.filter((f) => {
    if (typeof Blob !== 'undefined' && f.meta instanceof Blob) return false;
    if (f.url?.startsWith('blob:')) return false;
    return true;
  });
}

/** Parse a stored draft — the JSON record, or a legacy plain-string draft. */
function parse(raw: string | null): Loaded {
  if (!raw) return EMPTY;
  if (raw.startsWith('{')) {
    try {
      const obj = JSON.parse(raw) as { text?: unknown; tags?: unknown; masterOn?: unknown; files?: unknown };
      if (typeof obj === 'object' && obj !== null) {
        return {
          text: typeof obj.text === 'string' ? obj.text : '',
          meta: Array.isArray(obj.tags)
            ? {
                tags: obj.tags.filter((t): t is string => typeof t === 'string'),
                ...(typeof obj.masterOn === 'boolean' ? { masterOn: obj.masterOn } : {}),
              }
            : null,
          files: Array.isArray(obj.files) ? obj.files.filter(isFile) : [],
        };
      }
    } catch {
      /* fall through to the legacy read */
    }
  }
  return { text: raw, meta: null, files: [] };
}

function serialize(s: Loaded): string | null {
  if (!s.text && !s.meta && s.files.length === 0) return null;
  return JSON.stringify({ text: s.text, ...(s.meta ?? {}), ...(s.files.length ? { files: s.files } : {}) });
}

function write(store: RichDraftStore, key: string, s: Loaded) {
  const v = serialize(s);
  try {
    if (v != null) store.set(key, v);
    else store.remove(key);
  } catch {
    /* best-effort */
  }
}

function read(store: RichDraftStore, key: string | null): Loaded {
  if (!key) return EMPTY;
  try {
    return parse(store.get(key));
  } catch {
    return EMPTY;
  }
}

export interface Draft {
  /** The draft text (live, un-debounced). */
  text: string;
  setText: (v: string) => void;
  /** Tag selection & switches saved with the draft (null until first persisted). */
  meta: DraftMeta | null;
  setMeta: (meta: DraftMeta | null) => void;
  /** The attachments saved with the draft (persistable ones only). */
  files: RichFile[];
  setFiles: (files: RichFile[]) => void;
  /** Drop the draft — text, meta, files and the stored record. */
  clear: () => void;
  /**
   * Bumped whenever the draft was (re)loaded from the store rather than typed:
   * a key change, or a change made elsewhere (another tab or device) taken in.
   * The composer re-applies the tags and files then.
   */
  loadId: number;
  /** Take a change made elsewhere that arrived while it couldn't be applied. */
  refresh: () => void;
}

export interface DraftOptions {
  where?: Where;
  debounceMs?: number;
  /** Where to keep it; default `localStorage` (or `sessionStorage` for `where: 'session'`). */
  store?: RichDraftStore;
  /**
   * May a change made elsewhere replace what is on screen right now? Asked on
   * each change from `store.subscribe`; when it says no (the user is typing),
   * the change waits for {@link Draft.refresh}. A change never replaces a
   * write still owed by the debounce — that write goes out and wins.
   */
  canReplace?: () => boolean;
}

/**
 * A debounced, storage-backed draft: the composer text plus {@link DraftMeta}
 * (selected tag ids, master switch) and the uploaded attachments. Stored as
 * one JSON record under `draft:<key>` in a {@link RichDraftStore} (default:
 * localStorage, `rich-input:draft:<key>`); legacy plain-string drafts are
 * still read. When `key` is falsy the value is kept purely in memory. An
 * empty draft removes the stored key; changing `key` re-loads its draft.
 *
 * The debounce never drops a keystroke: what it still owes is written at once
 * when `key` changes (a composer reused for another conversation), when the
 * composer unmounts, and when the page goes away (`pagehide` — a reload, a
 * closed tab, a phone backgrounding the app).
 *
 * A store with `subscribe` (another tab, a server-synced store) pushes changes
 * made elsewhere in: taken at once when `canReplace` allows, else on `refresh`.
 */
export function useDraft(
  key: string | null | undefined,
  whereOrOptions: Where | DraftOptions = 'local',
  debounceMsArg = DEFAULT_DEBOUNCE_MS,
): Draft {
  const opts: DraftOptions =
    typeof whereOrOptions === 'string' ? { where: whereOrOptions, debounceMs: debounceMsArg } : whereOrOptions;
  const where = opts.where ?? 'local';
  const debounceMs = opts.debounceMs ?? DEFAULT_DEBOUNCE_MS;
  const store = opts.store ?? localDraftStore(where);
  const canReplaceRef = useRef(opts.canReplace);
  canReplaceRef.current = opts.canReplace;

  const storageKey = key ? PREFIX + key : null;
  const [state, setState] = useState(() => ({ ...read(store, storageKey), loadId: 0 }));
  // The write the debounce still owes — for the key it was typed under.
  const owed = useRef<{ key: string; s: Loaded } | null>(null);
  // What the store holds for this key, as far as we know (serialized; null =
  // nothing). A state equal to it is never written — a load or a change taken
  // in from elsewhere doesn't echo back.
  const inStore = useRef<string | null>(serialize(state));
  // A change from elsewhere that arrived while the user was typing.
  const stale = useRef(false);

  // Re-load when the key (or store) changes (reset during render, no effect flash).
  const prevKey = useRef(storageKey);
  const prevStore = useRef(store);
  if (prevKey.current !== storageKey || prevStore.current !== store) {
    prevKey.current = storageKey;
    prevStore.current = store;
    stale.current = false;
    const loaded = read(store, storageKey);
    inStore.current = serialize(loaded);
    setState((p) => ({ ...loaded, loadId: p.loadId + 1 }));
  }

  const pay = useCallback(() => {
    const w = owed.current;
    owed.current = null;
    if (!w) return;
    write(store, w.key, w.s);
    if (w.key === prevKey.current) inStore.current = serialize(w.s);
  }, [store]);

  const { text, meta, files } = state;
  useEffect(() => {
    // The key changed under a pending write: that one is the old key's.
    if (owed.current && owed.current.key !== storageKey) pay();
    if (!storageKey) return;
    const s = { text, meta, files };
    if (serialize(s) === inStore.current) {
      owed.current = null; // back to what is stored: nothing to write
      return;
    }
    owed.current = { key: storageKey, s };
    const t = window.setTimeout(pay, debounceMs);
    return () => window.clearTimeout(t);
  }, [text, meta, files, storageKey, debounceMs, pay]);

  useEffect(() => {
    window.addEventListener('pagehide', pay);
    return () => {
      window.removeEventListener('pagehide', pay);
      pay(); // unmount
    };
  }, [pay]);

  // Take in what changed elsewhere — unless a write of ours is still owed (it
  // goes out and wins) or the user is typing (it waits for `refresh`).
  const takeIn = useCallback(() => {
    if (!storageKey || owed.current) return;
    stale.current = false;
    const next = read(store, storageKey);
    const ser = serialize(next);
    if (ser === inStore.current) return;
    inStore.current = ser;
    setState((p) => ({ ...next, loadId: p.loadId + 1 }));
  }, [store, storageKey]);

  useEffect(() => {
    if (!storageKey || !store.subscribe) return;
    return store.subscribe((k) => {
      if (k !== storageKey) return;
      if (owed.current) return;
      if (canReplaceRef.current && !canReplaceRef.current()) {
        stale.current = true;
        return;
      }
      takeIn();
    });
  }, [store, storageKey, takeIn]);

  const refresh = useCallback(() => {
    if (stale.current) takeIn();
  }, [takeIn]);

  const setText = useCallback((v: string) => setState((p) => (p.text === v ? p : { ...p, text: v })), []);
  const setMeta = useCallback((m: DraftMeta | null) => setState((p) => ({ ...p, meta: m })), []);
  const setFiles = useCallback(
    (f: RichFile[]) => setState((p) => ({ ...p, files: persistableFiles(f) })),
    [],
  );

  const clear = useCallback(() => {
    owed.current = null; // nothing typed before the clear may come back
    stale.current = false;
    inStore.current = null;
    setState((p) => ({ ...EMPTY, loadId: p.loadId }));
    if (!storageKey) return;
    try {
      store.remove(storageKey);
    } catch {
      /* ignore */
    }
  }, [storageKey, store]);

  return { text, setText, meta, setMeta, files, setFiles, clear, loadId: state.loadId, refresh };
}
