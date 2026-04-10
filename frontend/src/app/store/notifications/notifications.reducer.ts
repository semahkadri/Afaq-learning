import { createAction, createReducer, on, props } from '@ngrx/store';
import { Notification } from '@core/services/notification.service';

// ── Actions ──────────────────────────────────────────────────────────────────

export const loadNotifications = createAction('[Notifications] Load');

export const loadNotificationsSuccess = createAction(
  '[Notifications] Load Success',
  props<{ notifications: Notification[] }>()
);

export const loadNotificationsFailure = createAction(
  '[Notifications] Load Failure',
  props<{ error: string }>()
);

export const receiveNotification = createAction(
  '[Notifications] Receive',
  props<{ notification: Notification }>()
);

export const markAsRead = createAction(
  '[Notifications] Mark As Read',
  props<{ ids: string[] }>()
);

export const markAsReadSuccess = createAction(
  '[Notifications] Mark As Read Success',
  props<{ ids: string[] }>()
);

export const markAllAsRead = createAction('[Notifications] Mark All As Read');

export const markAllAsReadSuccess = createAction(
  '[Notifications] Mark All As Read Success'
);

export const deleteNotification = createAction(
  '[Notifications] Delete',
  props<{ id: string }>()
);

export const deleteNotificationSuccess = createAction(
  '[Notifications] Delete Success',
  props<{ id: string }>()
);

export const clearNotifications = createAction('[Notifications] Clear All');

// ── State ────────────────────────────────────────────────────────────────────

export interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
}

export const initialNotificationsState: NotificationsState = {
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function computeUnreadCount(notifications: Notification[]): number {
  return notifications.filter((n) => !n.is_read).length;
}

// ── Reducer ──────────────────────────────────────────────────────────────────

export const notificationsReducer = createReducer(
  initialNotificationsState,

  on(loadNotifications, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(loadNotificationsSuccess, (state, { notifications }) => ({
    ...state,
    notifications,
    unreadCount: computeUnreadCount(notifications),
    loading: false,
  })),

  on(loadNotificationsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(receiveNotification, (state, { notification }) => {
    const notifications = [notification, ...state.notifications];
    return {
      ...state,
      notifications,
      unreadCount: computeUnreadCount(notifications),
    };
  }),

  on(markAsReadSuccess, (state, { ids }) => {
    const notifications = state.notifications.map((n) =>
      ids.includes(n.id) ? { ...n, is_read: true } : n
    );
    return {
      ...state,
      notifications,
      unreadCount: computeUnreadCount(notifications),
    };
  }),

  on(markAllAsReadSuccess, (state) => ({
    ...state,
    notifications: state.notifications.map((n) => ({ ...n, is_read: true })),
    unreadCount: 0,
  })),

  on(deleteNotificationSuccess, (state, { id }) => {
    const notifications = state.notifications.filter((n) => n.id !== id);
    return {
      ...state,
      notifications,
      unreadCount: computeUnreadCount(notifications),
    };
  }),

  on(clearNotifications, () => ({
    ...initialNotificationsState,
  })),
);
