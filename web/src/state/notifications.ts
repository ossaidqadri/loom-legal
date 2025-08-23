import { atom, computed } from 'nanostores';
import type { Notification } from '@/components/home/notifications-popover';

// Notification state store
export const $notifications = atom<Notification[]>([]);

// Computed stores for derived state
export const $unreadCount = computed($notifications, (notifications) => 
  notifications.filter(n => !n.read).length
);

export const $highPriorityUnreadCount = computed($notifications, (notifications) => 
  notifications.filter(n => !n.read && n.metadata?.priority === 'high').length
);

// Actions
export const notificationActions = {
  setNotifications: (notifications: Notification[]) => {
    $notifications.set(notifications);
  },

  markAsRead: (id: string) => {
    $notifications.set(
      $notifications.get().map(n => 
        n.id === id ? { ...n, read: true } : n
      )
    );
  },

  markAllAsRead: () => {
    $notifications.set(
      $notifications.get().map(n => ({ ...n, read: true }))
    );
  },

  deleteNotification: (id: string) => {
    $notifications.set(
      $notifications.get().filter(n => n.id !== id)
    );
  },

  addNotification: (notification: Notification) => {
    $notifications.set([notification, ...$notifications.get()]);
  },

  // Bulk operations
  markMultipleAsRead: (ids: string[]) => {
    $notifications.set(
      $notifications.get().map(n => 
        ids.includes(n.id) ? { ...n, read: true } : n
      )
    );
  },

  deleteMultiple: (ids: string[]) => {
    $notifications.set(
      $notifications.get().filter(n => !ids.includes(n.id))
    );
  }
};