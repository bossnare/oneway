export interface Form {
  destination: string;
  meeting: string;
  travel: number;
  prep: number;
  buffer: number;
}

export interface HistoryEntry extends Form {
  savedAt: number;
}

export interface Favorite {
  name: string;
  travel: number;
}

export type Theme = 'dark' | 'light';

const KEYS = {
  form: 'wtl:form',
  history: 'wtl:history',
  favorites: 'wtl:favorites',
  theme: 'wtl:theme',
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or blocked: the app still works, it just won't remember
  }
}

export const HISTORY_LIMIT = 6;

export const storage = {
  loadForm: () => read<Partial<Form>>(KEYS.form, {}),
  saveForm: (form: Form) => write(KEYS.form, form),

  loadHistory: () => read<HistoryEntry[]>(KEYS.history, []),
  saveHistory: (list: HistoryEntry[]) => write(KEYS.history, list),

  loadFavorites: () => read<Favorite[]>(KEYS.favorites, []),
  saveFavorites: (list: Favorite[]) => write(KEYS.favorites, list),

  loadTheme: (): Theme | null => {
    const value = read<string | null>(KEYS.theme, null);
    return value === 'dark' || value === 'light' ? value : null;
  },
  saveTheme: (theme: Theme) => write(KEYS.theme, theme),
};
