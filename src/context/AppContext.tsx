import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { TOOL_MAP, ToolMeta } from '../data/tools';

export type PageRoute =
  | { type: 'home' }
  | { type: 'all-tools' }
  | { type: 'popular' }
  | { type: 'recent' }
  | { type: 'favorites' }
  | { type: 'category'; categoryId: ToolMeta['category'] }
  | { type: 'tool'; toolId: string }
  | { type: 'settings' }
  | { type: 'legal'; section?: string };

export interface RecentItem {
  toolId: string;
  timestamp: number;
}

export interface UserPreferences {
  defaultIndent: 2 | 4;
  clock24h: boolean;
  soundAlerts: boolean;
  compactCards: boolean;
}

interface AppContextValue {
  route: PageRoute;
  navigate: (route: PageRoute) => void;
  openTool: (toolId: string) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  setDarkMode: (dark: boolean) => void;
  favorites: string[];
  toggleFavorite: (toolId: string) => void;
  isFavorite: (toolId: string) => boolean;
  recent: RecentItem[];
  clearRecent: () => void;
  preferences: UserPreferences;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  resetAllLocalData: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
}

const DEFAULT_FAVORITES = [
  'discord-timestamp-generator',
  'json-formatter',
  'word-counter',
  'password-generator',
];

const now = Date.now();
const DEFAULT_RECENT: RecentItem[] = [
  { toolId: 'discord-embed-builder', timestamp: now - 14 * 60 * 1000 },
  { toolId: 'regex-tester', timestamp: now - 60 * 60 * 1000 },
  { toolId: 'pomodoro-timer', timestamp: now - 24 * 60 * 60 * 1000 },
];

const DEFAULT_PREFS: UserPreferences = {
  defaultIndent: 2,
  clock24h: false,
  soundAlerts: true,
  compactCards: false,
};

const STORAGE_KEYS = {
  dark: 'alltools_dark_mode',
  favorites: 'alltools_favorites',
  recent: 'alltools_recent',
  prefs: 'alltools_preferences',
};

function parseHashRoute(): PageRoute {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (!raw || raw === 'home') return { type: 'home' };
  if (raw === 'all-tools') return { type: 'all-tools' };
  if (raw === 'popular') return { type: 'popular' };
  if (raw === 'recent') return { type: 'recent' };
  if (raw === 'favorites') return { type: 'favorites' };
  if (raw === 'settings') return { type: 'settings' };
  if (raw.startsWith('legal')) {
    const [, section] = raw.split('/');
    return { type: 'legal', section };
  }
  if (raw.startsWith('category/')) {
    const cat = raw.replace('category/', '') as ToolMeta['category'];
    return { type: 'category', categoryId: cat };
  }
  if (raw.startsWith('tool/')) {
    const toolId = raw.replace('tool/', '');
    if (TOOL_MAP[toolId]) return { type: 'tool', toolId };
  }
  return { type: 'home' };
}

function routeToHash(route: PageRoute): string {
  switch (route.type) {
    case 'home':
      return '#/home';
    case 'all-tools':
      return '#/all-tools';
    case 'popular':
      return '#/popular';
    case 'recent':
      return '#/recent';
    case 'favorites':
      return '#/favorites';
    case 'settings':
      return '#/settings';
    case 'legal':
      return route.section ? `#/legal/${route.section}` : '#/legal';
    case 'category':
      return `#/category/${route.categoryId}`;
    case 'tool':
      return `#/tool/${route.toolId}`;
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<PageRoute>(() => parseHashRoute());
  const [darkMode, setDarkModeState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.dark);
      if (saved !== null) return saved === 'true';
    } catch {
      // ignore
    }
    return false;
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.favorites);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_FAVORITES;
  });

  const [recent, setRecent] = useState<RecentItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.recent);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_RECENT;
  });

  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.prefs);
      if (saved) return { ...DEFAULT_PREFS, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return DEFAULT_PREFS;
  });

  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(STORAGE_KEYS.dark, String(darkMode));
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(recent));
    } catch {
      // ignore
    }
  }, [recent]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(preferences));
    } catch {
      // ignore
    }
  }, [preferences]);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = (next: PageRoute) => {
    setRoute(next);
    setMobileNavOpen(false);
    const targetHash = routeToHash(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const openTool = (toolId: string) => {
    if (!TOOL_MAP[toolId]) return;
    setRecent((prev) => {
      const filtered = prev.filter((item) => item.toolId !== toolId);
      return [{ toolId, timestamp: Date.now() }, ...filtered].slice(0, 20);
    });
    navigate({ type: 'tool', toolId });
  };

  const toggleDarkMode = () => setDarkModeState((prev) => !prev);
  const setDarkMode = (dark: boolean) => setDarkModeState(dark);

  const toggleFavorite = (toolId: string) => {
    setFavorites((prev) =>
      prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [...prev, toolId],
    );
  };

  const isFavorite = (toolId: string) => favorites.includes(toolId);

  const clearRecent = () => setRecent([]);

  const updatePreferences = (patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  };

  const resetAllLocalData = () => {
    setFavorites(DEFAULT_FAVORITES);
    setRecent([]);
    setPreferences(DEFAULT_PREFS);
    setDarkModeState(false);
    try {
      localStorage.removeItem(STORAGE_KEYS.favorites);
      localStorage.removeItem(STORAGE_KEYS.recent);
      localStorage.removeItem(STORAGE_KEYS.prefs);
      localStorage.removeItem(STORAGE_KEYS.dark);
    } catch {
      // ignore
    }
  };

  const value = useMemo<AppContextValue>(
    () => ({
      route,
      navigate,
      openTool,
      darkMode,
      toggleDarkMode,
      setDarkMode,
      favorites,
      toggleFavorite,
      isFavorite,
      recent,
      clearRecent,
      preferences,
      updatePreferences,
      resetAllLocalData,
      searchOpen,
      setSearchOpen,
      mobileNavOpen,
      setMobileNavOpen,
    }),
    [route, darkMode, favorites, recent, preferences, searchOpen, mobileNavOpen],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function formatRelativeTime(ts: number): string {
  const diff = Math.max(0, Date.now() - ts);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}
