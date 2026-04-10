import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, exhaustMap, map, tap } from 'rxjs/operators';
import { AuthService } from '@core/auth/auth.service';
import { ApiService } from '@core/services/api.service';
import { User } from '@core/auth/auth.service';
import {
  login,
  loginSuccess,
  loginFailure,
  logout,
  logoutSuccess,
  loadProfile,
  loadProfileSuccess,
  loadProfileFailure,
  updateProfile,
  updateProfileSuccess,
} from './auth.reducer';

@Injectable()
export class AuthEffects {
  constructor(
    private actions$: Actions,
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router
  ) {}

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(login),
      exhaustMap(({ credentials }) =>
        this.authService.login(credentials).pipe(
          map(() => loadProfile()),
          catchError((error) => {
            const message =
              error.error?.detail ||
              error.error?.non_field_errors?.[0] ||
              'LOGIN_FAILED';
            return of(loginFailure({ error: message }));
          })
        )
      )
    )
  );

  loadProfile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadProfile),
      exhaustMap(() =>
        this.apiService.get<User>('users/me/').pipe(
          map((user) => loadProfileSuccess({ user })),
          catchError((error) => {
            const message = error.error?.detail || 'PROFILE_LOAD_FAILED';
            return of(loadProfileFailure({ error: message }));
          })
        )
      )
    )
  );

  loginSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(loadProfileSuccess),
        tap(({ user }) => {
          localStorage.setItem('user', JSON.stringify(user));
          switch (user.role) {
            case 'admin':
              this.router.navigate(['/admin/dashboard']);
              break;
            case 'instructor':
              this.router.navigate(['/instructor/dashboard']);
              break;
            case 'parent':
              this.router.navigate(['/student/dashboard']);
              break;
            default:
              this.router.navigate(['/student/dashboard']);
          }
        })
      ),
    { dispatch: false }
  );

  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(logout),
      exhaustMap(() => {
        this.authService.logout();
        return of(logoutSuccess());
      })
    )
  );

  logoutSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(logoutSuccess),
        tap(() => {
          this.router.navigate(['/']);
        })
      ),
    { dispatch: false }
  );

  updateProfile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateProfile),
      exhaustMap(({ data }) =>
        this.apiService.patch<User>('users/me/', data).pipe(
          map((user) => updateProfileSuccess({ user })),
          catchError((error) => {
            const message = error.error?.detail || 'PROFILE_UPDATE_FAILED';
            return of(loadProfileFailure({ error: message }));
          })
        )
      )
    )
  );
}
