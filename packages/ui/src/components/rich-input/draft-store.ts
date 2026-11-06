import type { RichDraftStore } from './types';

/** Where the default store keeps a record: `rich-input:<key>` — the keys the
 *  composer has always used (`rich-input:draft:<k>`, `rich-input:drafts:<k>`). */
const PREFIX = 'rich-input:';

/** The same-page change event `useLocalStorage` also listens to, so a write
 *  from one hook instance reaches every other one on the same key. */
const SYNC_EVENT = 'gabvdl-ui:storage';

function webStorage(where: 'local' | 'session'): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return where === 'session' ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

function makeStore(where: 'local' | 'session'): RichDraftStore {
  return {
    get(key) {
      try {
        return webStorage(where)?.getItem(PREFIX + key) ?? null;
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        webStorage(where)?.setItem(PREFIX + key, value);
        window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: PREFIX + key }));
      } catch {
        /* quota / private mode — best effort */
      }
    },
    remove(key) {
      try {
        webStorage(where)?.removeItem(PREFIX + key);
        window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: PREFIX + key }));
      } catch {
        /* ignore */
      }
    },
    subscribe(listener) {
      if (typeof window === 'undefined') return () => {};
      const strip = (k: string | null | undefined) =>
        k && k.startsWith(PREFIX) ? k.slice(PREFIX.length) : null;
      // Another tab (localStorage only fires `storage` across tabs).
      const onStorage = (e: StorageEvent) => {
        const k = strip(e.key);
        if (k) listener(k);
      };
      // Another hook instance in this page.
      const onLocal = (e: Event) => {
        const k = strip((e as CustomEvent<string>).detail);
        if (k) listener(k);
      };
      window.addEventListener('storage', onStorage);
      window.addEventListener(SYNC_EVENT, onLocal);
      return () => {
        window.removeEventListener('storage', onStorage);
        window.removeEventListener(SYNC_EVENT, onLocal);
      };
    },
  };
}

const LOCAL = makeStore('local');
const SESSION = makeStore('session');

/**
 * The composer's default draft store: the browser's `localStorage` (or
 * `sessionStorage`), keys prefixed `rich-input:`. Tabs and hook instances
 * see each other's writes through `subscribe`.
 *
 * @summary The localStorage-backed {@link RichDraftStore} RichInput uses by default.
 */
export function localDraftStore(where: 'local' | 'session' = 'local'): RichDraftStore {
  return where === 'session' ? SESSION : LOCAL;
}
