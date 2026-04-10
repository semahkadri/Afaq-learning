import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CoursesState } from './courses.reducer';

export const selectCoursesState = createFeatureSelector<CoursesState>('courses');

export const selectAllCourses = createSelector(
  selectCoursesState,
  (state) => state.courses
);

export const selectSelectedCourse = createSelector(
  selectCoursesState,
  (state) => state.selectedCourse
);

export const selectCategories = createSelector(
  selectCoursesState,
  (state) => state.categories
);

export const selectLevels = createSelector(
  selectCoursesState,
  (state) => state.levels
);

export const selectCoursesLoading = createSelector(
  selectCoursesState,
  (state) => state.loading
);

export const selectCourseDetailLoading = createSelector(
  selectCoursesState,
  (state) => state.detailLoading
);

export const selectCoursesError = createSelector(
  selectCoursesState,
  (state) => state.error
);

export const selectCoursesPagination = createSelector(
  selectCoursesState,
  (state) => state.pagination
);

export const selectCoursesFilters = createSelector(
  selectCoursesState,
  (state) => state.filters
);

export const selectCoursesCount = createSelector(
  selectCoursesPagination,
  (pagination) => pagination.totalCount
);

export const selectFeaturedCourses = createSelector(
  selectAllCourses,
  (courses) => courses.filter((c) => c.is_featured)
);

export const selectCoursesByCategory = (categorySlug: string) =>
  createSelector(selectAllCourses, (courses) =>
    courses.filter((c) => c.category.slug === categorySlug)
  );

export const selectCourseSections = createSelector(
  selectSelectedCourse,
  (course) => course?.sections ?? []
);

export const selectCourseTotalLessons = createSelector(
  selectCourseSections,
  (sections) =>
    sections.reduce((total, section) => total + section.lessons.length, 0)
);

export const selectCourseInstructor = createSelector(
  selectSelectedCourse,
  (course) => course?.instructor ?? null
);

export const selectHasActiveFilters = createSelector(
  selectCoursesFilters,
  (filters) =>
    !!(
      filters.search ||
      filters.category ||
      filters.level ||
      filters.language ||
      filters.min_price != null ||
      filters.max_price != null ||
      filters.rating != null
    )
);
