import { createAction, createReducer, on, props } from '@ngrx/store';

// ── Models ───────────────────────────────────────────────────────────────────

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  short_description: string;
  thumbnail: string;
  preview_video: string | null;
  instructor: CourseInstructor;
  category: Category;
  level: Level;
  language: string;
  price: number;
  discount_price: number | null;
  currency: string;
  duration_hours: number;
  total_lessons: number;
  total_students: number;
  average_rating: number;
  total_reviews: number;
  is_published: boolean;
  is_featured: boolean;
  requirements: string[];
  what_you_learn: string[];
  tags: string[];
  sections: Section[];
  created_at: string;
  updated_at: string;
}

export interface CourseInstructor {
  id: string;
  first_name: string;
  last_name: string;
  avatar: string | null;
  bio: string;
  total_courses: number;
  total_students: number;
  average_rating: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  course_count: number;
  parent: string | null;
}

export interface Level {
  id: string;
  name: string;
  slug: string;
  order: number;
}

export interface Section {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  type: 'video' | 'article' | 'quiz' | 'exercise';
  duration_minutes: number;
  is_free: boolean;
  order: number;
}

export interface CourseFilters {
  search?: string;
  category?: string;
  level?: string;
  language?: string;
  min_price?: number;
  max_price?: number;
  rating?: number;
  ordering?: string;
  page?: number;
  page_size?: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface Pagination {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
}

// ── Actions ──────────────────────────────────────────────────────────────────

export const loadCourses = createAction(
  '[Courses] Load Courses',
  props<{ filters?: CourseFilters }>()
);

export const loadCoursesSuccess = createAction(
  '[Courses] Load Courses Success',
  props<{ response: PaginatedResponse<Course> }>()
);

export const loadCoursesFailure = createAction(
  '[Courses] Load Courses Failure',
  props<{ error: string }>()
);

export const loadCourseDetail = createAction(
  '[Courses] Load Course Detail',
  props<{ slug: string }>()
);

export const loadCourseDetailSuccess = createAction(
  '[Courses] Load Course Detail Success',
  props<{ course: Course }>()
);

export const loadCourseDetailFailure = createAction(
  '[Courses] Load Course Detail Failure',
  props<{ error: string }>()
);

export const loadCategories = createAction('[Courses] Load Categories');

export const loadCategoriesSuccess = createAction(
  '[Courses] Load Categories Success',
  props<{ categories: Category[] }>()
);

export const loadCategoriesFailure = createAction(
  '[Courses] Load Categories Failure',
  props<{ error: string }>()
);

export const loadLevels = createAction('[Courses] Load Levels');

export const loadLevelsSuccess = createAction(
  '[Courses] Load Levels Success',
  props<{ levels: Level[] }>()
);

export const loadLevelsFailure = createAction(
  '[Courses] Load Levels Failure',
  props<{ error: string }>()
);

export const setFilters = createAction(
  '[Courses] Set Filters',
  props<{ filters: CourseFilters }>()
);

export const clearFilters = createAction('[Courses] Clear Filters');

export const clearSelectedCourse = createAction('[Courses] Clear Selected Course');

// ── State ────────────────────────────────────────────────────────────────────

export interface CoursesState {
  courses: Course[];
  selectedCourse: Course | null;
  categories: Category[];
  levels: Level[];
  filters: CourseFilters;
  pagination: Pagination;
  loading: boolean;
  detailLoading: boolean;
  error: string | null;
}

export const initialCoursesState: CoursesState = {
  courses: [],
  selectedCourse: null,
  categories: [],
  levels: [],
  filters: {
    page: 1,
    page_size: 12,
    ordering: '-created_at',
  },
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 12,
  },
  loading: false,
  detailLoading: false,
  error: null,
};

// ── Reducer ──────────────────────────────────────────────────────────────────

export const coursesReducer = createReducer(
  initialCoursesState,

  // Load courses
  on(loadCourses, (state, { filters }) => ({
    ...state,
    loading: true,
    error: null,
    filters: filters ? { ...state.filters, ...filters } : state.filters,
  })),

  on(loadCoursesSuccess, (state, { response }) => {
    const pageSize = state.filters.page_size || 12;
    return {
      ...state,
      courses: response.results,
      pagination: {
        currentPage: state.filters.page || 1,
        totalPages: Math.ceil(response.count / pageSize),
        totalCount: response.count,
        pageSize,
      },
      loading: false,
    };
  }),

  on(loadCoursesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Load course detail
  on(loadCourseDetail, (state) => ({
    ...state,
    detailLoading: true,
    error: null,
  })),

  on(loadCourseDetailSuccess, (state, { course }) => ({
    ...state,
    selectedCourse: course,
    detailLoading: false,
  })),

  on(loadCourseDetailFailure, (state, { error }) => ({
    ...state,
    detailLoading: false,
    error,
  })),

  // Categories
  on(loadCategories, (state) => ({
    ...state,
    loading: true,
  })),

  on(loadCategoriesSuccess, (state, { categories }) => ({
    ...state,
    categories,
    loading: false,
  })),

  on(loadCategoriesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Levels
  on(loadLevels, (state) => ({
    ...state,
    loading: true,
  })),

  on(loadLevelsSuccess, (state, { levels }) => ({
    ...state,
    levels,
    loading: false,
  })),

  on(loadLevelsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Filters
  on(setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters, page: 1 },
  })),

  on(clearFilters, (state) => ({
    ...state,
    filters: { ...initialCoursesState.filters },
  })),

  // Clear selected
  on(clearSelectedCourse, (state) => ({
    ...state,
    selectedCourse: null,
  })),
);
