import { onDestroy } from 'svelte';

// svelte-core is framework-agnostic, so detect the browser directly instead of
// importing SvelteKit's `$app/environment`. Evaluated once at module load.
const browser = typeof window !== 'undefined';

export type StorageType = 'local' | 'session';

export interface LocalStorageStateOptions {
  /** Which Web Storage area to persist to. Defaults to `'local'`. */
  storage?: StorageType;
}

const mockStorage: Storage = {
  length: 0,
  clear: () => {},
  getItem: () => null,
  key: () => null,
  removeItem: () => {},
  setItem: () => {},
};

/**
 * Accessing the storage getters throws when site data is blocked, and they are
 * null in WebViews without DOM storage. State is then kept in memory only.
 */
function getStorage(type: StorageType): Storage {
  if (!browser) return mockStorage;
  try {
    return (type === 'session' ? sessionStorage : localStorage) ?? mockStorage;
  } catch {
    return mockStorage;
  }
}

export class PersistedState<T> {
  readonly #key: string;
  readonly defaultValue: T;
  readonly #storage: Storage;
  #value: T;

  constructor(key: string, defaultValue: T, options: LocalStorageStateOptions = {}) {
    this.#key = key;
    this.defaultValue = defaultValue;
    this.#storage = getStorage(options.storage ?? 'local');

    this.#value = $state<T>(this.#read(this.#getItem()));

    // Only localStorage fires storage events across tabs; sessionStorage is tab-scoped.
    if (browser && options.storage !== 'session') {
      window.addEventListener('storage', this.#onStorage);
    }
  }

  /** Detach the cross-tab `storage` listener. No-op if none was attached. */
  dispose() {
    if (browser) {
      window.removeEventListener('storage', this.#onStorage);
    }
  }

  #onStorage = (event: StorageEvent) => {
    if (event.storageArea !== this.#storage) return;
    // A null key means the whole area was cleared.
    if (event.key !== null && event.key !== this.#key) return;
    this.#update(this.#read(event.key === null ? null : event.newValue));
  };

  /** Deserialize a stored value, falling back to the default if it is corrupt. */
  #read(raw: string | null): T {
    try {
      return this.deserialize(raw);
    } catch {
      return this.defaultValue;
    }
  }

  #getItem(): string | null {
    try {
      return this.#storage.getItem(this.#key);
    } catch {
      return null;
    }
  }

  #update(value: T) {
    this.#value = value;
    this.onChange(value);
  }

  get value() {
    return this.#value;
  }
  set value(value: T) {
    this.#update(value);
    const raw = this.serialize(value);
    try {
      this.#storage.setItem(this.#key, raw);
    } catch {
      // Quota exceeded or storage blocked: the in-memory value still applies.
    }
  }

  reset() {
    this.#update(this.defaultValue);
    try {
      this.#storage.removeItem(this.#key);
    } catch {
      // Storage blocked: the in-memory value still applies.
    }
  }

  /** Hook called whenever the value changes, regardless of source (setter, reset, or storage event). */
  protected onChange(_value: T): void {}

  protected serialize(value: T): string {
    return JSON.stringify(value);
  }

  protected deserialize(raw: string | null): T {
    if (raw === null) return this.defaultValue;
    return JSON.parse(raw) as T;
  }
}

/** Component-aware `PersistedState` that detaches the storage listener on unmount. */
export function usePersistedState<T>(
  key: string,
  defaultValue: T,
  options?: LocalStorageStateOptions
): PersistedState<T> {
  const state = new PersistedState(key, defaultValue, options);
  onDestroy(() => state.dispose());
  return state;
}
