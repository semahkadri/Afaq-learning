import { createAction, createReducer, on, props } from '@ngrx/store';
import { User, LoginRequest } from '@core/auth/auth.service';

// ── Actions ──────────────────────────────────────────────────────────────────

export const login = createAction(
  '[Auth] Login',
  props<{ credentials: LoginRequest }>()
);

export const loginSuccess = createAction(
  '[Auth] Login Success',
  props<{ user: User }>()
);

export const loginFailure = createAction(
  '[Auth] Login Failure',
  props<{ error: string }>()
);

export const logout = createAction('[Auth] Logout');

export const logoutSuccess = createAction('[Auth] Logout Success');

export const loadProfile = createAction('[Auth] Load Profile');

export const loadProfileSuccess = createAction(
  '[Auth] Load Profile Success',
  props<{ user: User }>()
);

export const loadProfileFailure = createAction(
  '[Auth] Load Profile Failure',
  props<{ error: string }>()
);

export const updateProfile = createAction(
  '[Auth] Update Profile',
  props<{ data: Partial<User> }>()
);

export const updateProfileSuccess = createAction(
  '[Auth] Update Profile Success',
  props<{ user: User }>()
);

export const clearAuthError = createAction('[Auth] Clear Error');

// ── State ────────────────────────────────────────────────────────────────────

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export const initialAuthState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

// ── Reducer ──────────────────────────────────────────────────────────────────

export const authReducer = createReducer(
  initialAuthState,

  on(login, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(loginSuccess, (state, { user }) => ({
    ...state,
    user,
    isAuthenticated: true,
    loading: false,
    error: null,
  })),

  on(loginFailure, (state, { error }) => ({
    ...state,
    user: null,
    isAuthenticated: false,
    loading: false,
    error,
  })),

  on(logout, (state) => ({
    ...state,
    loading: true,
  })),

  on(logoutSuccess, () => ({
    ...initialAuthState,
  })),

  on(loadProfile, (state) => ({
    ...state,
    loading: true,
  })),

  on(loadProfileSuccess, (state, { user }) => ({
    ...state,
    user,
    isAuthenticated: true,
    loading: false,
  })),

  on(loadProfileFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(updateProfile, (state) => ({
    ...state,
    loading: true,
  })),

  on(updateProfileSuccess, (state, { user }) => ({
    ...state,
    user,
    loading: false,
  })),

  on(clearAuthError, (state) => ({
    ...state,
    error: null,
  })),
);
