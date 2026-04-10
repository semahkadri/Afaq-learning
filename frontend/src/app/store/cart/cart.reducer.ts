import { createAction, createReducer, on, props } from '@ngrx/store';

// ── Models ───────────────────────────────────────────────────────────────────

export interface CartItem {
  id: string;
  type: 'course' | 'plan';
  title: string;
  slug: string;
  thumbnail: string;
  instructor_name: string;
  price: number;
  discount_price: number | null;
}

export interface Coupon {
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_purchase: number;
}

// ── Actions ──────────────────────────────────────────────────────────────────

export const addToCart = createAction(
  '[Cart] Add Item',
  props<{ item: CartItem }>()
);

export const removeFromCart = createAction(
  '[Cart] Remove Item',
  props<{ itemId: string }>()
);

export const applyCoupon = createAction(
  '[Cart] Apply Coupon',
  props<{ code: string }>()
);

export const applyCouponSuccess = createAction(
  '[Cart] Apply Coupon Success',
  props<{ coupon: Coupon }>()
);

export const applyCouponFailure = createAction(
  '[Cart] Apply Coupon Failure',
  props<{ error: string }>()
);

export const removeCoupon = createAction('[Cart] Remove Coupon');

export const clearCart = createAction('[Cart] Clear Cart');

export const loadCartFromStorage = createAction('[Cart] Load From Storage');

export const loadCartFromStorageSuccess = createAction(
  '[Cart] Load From Storage Success',
  props<{ items: CartItem[]; coupon: Coupon | null }>()
);

// ── State ────────────────────────────────────────────────────────────────────

export interface CartState {
  items: CartItem[];
  coupon: Coupon | null;
  couponLoading: boolean;
  couponError: string | null;
}

export const initialCartState: CartState = {
  items: [],
  coupon: null,
  couponLoading: false,
  couponError: null,
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function persistCart(items: CartItem[], coupon: Coupon | null): void {
  localStorage.setItem('cart_items', JSON.stringify(items));
  if (coupon) {
    localStorage.setItem('cart_coupon', JSON.stringify(coupon));
  } else {
    localStorage.removeItem('cart_coupon');
  }
}

// ── Reducer ──────────────────────────────────────────────────────────────────

export const cartReducer = createReducer(
  initialCartState,

  on(addToCart, (state, { item }) => {
    const exists = state.items.some((i) => i.id === item.id);
    if (exists) return state;

    const items = [...state.items, item];
    persistCart(items, state.coupon);
    return {
      ...state,
      items,
    };
  }),

  on(removeFromCart, (state, { itemId }) => {
    const items = state.items.filter((i) => i.id !== itemId);
    persistCart(items, state.coupon);
    return {
      ...state,
      items,
    };
  }),

  on(applyCoupon, (state) => ({
    ...state,
    couponLoading: true,
    couponError: null,
  })),

  on(applyCouponSuccess, (state, { coupon }) => {
    persistCart(state.items, coupon);
    return {
      ...state,
      coupon,
      couponLoading: false,
      couponError: null,
    };
  }),

  on(applyCouponFailure, (state, { error }) => ({
    ...state,
    couponLoading: false,
    couponError: error,
  })),

  on(removeCoupon, (state) => {
    persistCart(state.items, null);
    return {
      ...state,
      coupon: null,
    };
  }),

  on(clearCart, () => {
    localStorage.removeItem('cart_items');
    localStorage.removeItem('cart_coupon');
    return { ...initialCartState };
  }),

  on(loadCartFromStorageSuccess, (state, { items, coupon }) => ({
    ...state,
    items,
    coupon,
  })),
);

// ── Computed selectors are in cart.selectors.ts ──────────────────────────────
