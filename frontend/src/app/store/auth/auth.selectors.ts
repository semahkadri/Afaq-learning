import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AuthState } from './auth.reducer';

export const selectAuthState = createFeatureSelector<AuthState>('auth');

export const selectUser = createSelector(
  selectAuthState,
  (state) => state.user
);

export const selectIsAuthenticated = createSelector(
  selectAuthState,
  (state) => state.isAuthenticated
);

export const selectAuthLoading = createSelector(
  selectAuthState,
  (state) => state.loading
);

export const selectAuthError = createSelector(
  selectAuthState,
  (state) => state.error
);

export const selectUserRole = createSelector(
  selectUser,
  (user) => user?.role ?? null
);

export const selectUserFullName = createSelector(
  selectUser,
  (user) => (user ? `${user.first_name} ${user.last_name}` : null)
);

export const selectUserAvatar = createSelector(
  selectUser,
  (user) => user?.avatar ?? null
);

export const selectIsAdmin = createSelector(
  selectUserRole,
  (role) => role === 'admin'
);

export const selectIsInstructor = createSelector(
  selectUserRole,
  (role) => role === 'instructor'
);

export const selectIsStudent = createSelector(
  selectUserRole,
  (role) => role === 'student'
);

export const selectIsVerified = createSelector(
  selectUser,
  (user) => user?.is_verified ?? false
);
