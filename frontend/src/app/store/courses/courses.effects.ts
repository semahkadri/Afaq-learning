import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { ApiService } from '@core/services/api.service';
import {
  Course,
  Category,
  Level,
  PaginatedResponse,
  loadCourses,
  loadCoursesSuccess,
  loadCoursesFailure,
  loadCourseDetail,
  loadCourseDetailSuccess,
  loadCourseDetailFailure,
  loadCategories,
  loadCategoriesSuccess,
  loadCategoriesFailure,
  loadLevels,
  loadLevelsSuccess,
  loadLevelsFailure,
  setFilters,
} from './courses.reducer';
import { selectCoursesFilters } from './courses.selectors';

@Injectable()
export class CoursesEffects {
  constructor(
    private actions$: Actions,
    private apiService: ApiService,
    private store: Store
  ) {}

  loadCourses$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadCourses),
      withLatestFrom(this.store.select(selectCoursesFilters)),
      switchMap(([_, filters]) => {
        const params: Record<string, string> = {};
        if (filters.search) params['search'] = filters.search;
        if (filters.category) params['category'] = filters.category;
        if (filters.level) params['level'] = filters.level;
        if (filters.language) params['language'] = filters.language;
        if (filters.min_price != null) params['min_price'] = String(filters.min_price);
        if (filters.max_price != null) params['max_price'] = String(filters.max_price);
        if (filters.rating != null) params['rating'] = String(filters.rating);
        if (filters.ordering) params['ordering'] = filters.ordering;
        if (filters.page) params['page'] = String(filters.page);
        if (filters.page_size) params['page_size'] = String(filters.page_size);

        return this.apiService.get<PaginatedResponse<Course>>('courses/', params).pipe(
          map((response) => loadCoursesSuccess({ response })),
          catchError((error) => {
            const message = error.error?.detail || 'COURSES_LOAD_FAILED';
            return of(loadCoursesFailure({ error: message }));
          })
        );
      })
    )
  );

  loadCourseDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadCourseDetail),
      switchMap(({ slug }) =>
        this.apiService.get<Course>(`courses/${slug}/`).pipe(
          map((course) => loadCourseDetailSuccess({ course })),
          catchError((error) => {
            const message = error.error?.detail || 'COURSE_DETAIL_LOAD_FAILED';
            return of(loadCourseDetailFailure({ error: message }));
          })
        )
      )
    )
  );

  loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadCategories),
      switchMap(() =>
        this.apiService.get<Category[]>('courses/categories/').pipe(
          map((categories) => loadCategoriesSuccess({ categories })),
          catchError((error) => {
            const message = error.error?.detail || 'CATEGORIES_LOAD_FAILED';
            return of(loadCategoriesFailure({ error: message }));
          })
        )
      )
    )
  );

  loadLevels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadLevels),
      switchMap(() =>
        this.apiService.get<Level[]>('courses/levels/').pipe(
          map((levels) => loadLevelsSuccess({ levels })),
          catchError((error) => {
            const message = error.error?.detail || 'LEVELS_LOAD_FAILED';
            return of(loadLevelsFailure({ error: message }));
          })
        )
      )
    )
  );

  reloadOnFilterChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(setFilters),
      map(() => loadCourses({}))
    )
  );
}
