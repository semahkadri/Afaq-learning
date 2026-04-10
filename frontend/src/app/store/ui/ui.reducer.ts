import { createAction, createReducer, on, props } from '@ngrx/store';

// ── Actions ──────────────────────────────────────────────────────────────────

export const setLanguage = createAction(
  '[UI] Set Language',
  props<{ language: 'ar' | 'fr' | 'en' }>()
);

export const toggleSidebar = createAction('[UI] Toggle Sidebar');

export const setSidebarOpen = createAction(
  '[UI] Set Sidebar Open',
  props<{ open: boolean }>()
);

export const toggleDarkMode = createAction('[UI] Toggle Dark Mode');

export const setDarkMode = createAction(
  '[UI] Set Dark Mode',
  props<{ enabled: boolean }>()
);

export const setLoading = createAction(
  '[UI] Set Loading',
  props<{ loading: boolean }>()
);

export const showToast = createAction(
  '[UI] Show Toast',
  props<{ message: string; toastType: 'success' | 'error' | 'warning' | 'info' }>()
);

export const setMobileView = createAction(
  '[UI] Set Mobile View',
  props<{ isMobile: boolean }>()
);

// ── State ────────────────────────────────────────────────────────────────────

export interface UiState {
  language: 'ar' | 'fr' | 'en';
  sidebarOpen: boolean;
  darkMode: boolean;
  loading: boolean;
  isMobile: boolean;
}

function getStoredLanguage(): 'ar' | 'fr' | 'en' {
  if (typeof localStorage !== 'undefined') {
    const stored = localStorage.getItem('language');
    if (stored === 'ar' || stored === 'fr' || stored === 'en') {
      if (typeof document !== 'undefined') {
        document.documentElement.lang = stored;
        document.documentElement.dir = stored === 'ar' ? 'rtl' : 'ltr';
      }
      return stored;
    }
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
  }
  return 'ar';
}

function getStoredDarkMode(): boolean {
  if (typeof localStorage !== 'undefined') {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark && typeof document !== 'undefined') {
      document.documentElement.classList.add('dark');
    }
    return isDark;
  }
  return false;
}

export const initialUiState: UiState = {
  language: getStoredLanguage(),
  sidebarOpen: true,
  darkMode: getStoredDarkMode(),
  loading: false,
  isMobile: false,
};

// ── Reducer ──────────────────────────────────────────────────────────────────

export const uiReducer = createReducer(
  initialUiState,

  on(setLanguage, (state, { language }) => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    return {
      ...state,
      language,
    };
  }),

  on(toggleSidebar, (state) => ({
    ...state,
    sidebarOpen: !state.sidebarOpen,
  })),

  on(setSidebarOpen, (state, { open }) => ({
    ...state,
    sidebarOpen: open,
  })),

  on(toggleDarkMode, (state) => {
    const darkMode = !state.darkMode;
    localStorage.setItem('darkMode', String(darkMode));
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', darkMode);
    }
    return {
      ...state,
      darkMode,
    };
  }),

  on(setDarkMode, (state, { enabled }) => {
    localStorage.setItem('darkMode', String(enabled));
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', enabled);
    }
    return {
      ...state,
      darkMode: enabled,
    };
  }),

  on(setLoading, (state, { loading }) => ({
    ...state,
    loading,
  })),

  on(setMobileView, (state, { isMobile }) => ({
    ...state,
    isMobile,
    sidebarOpen: isMobile ? false : state.sidebarOpen,
  })),
);
