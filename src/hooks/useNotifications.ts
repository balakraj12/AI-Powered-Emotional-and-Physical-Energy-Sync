import { useNotificationContext } from '../contexts/NotificationContext';

export function useNotifications() {
  const {
    notifications,
    toasts,
    isLoading,
    browserPermission,
    settings,
    requestBrowserPermission,
    triggerNotification,
    addToast,
    removeToast,
    loadNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    updateSettings,
    triggerBreakReminder,
    triggerLowFocusAlert,
    triggerAchievementAlert,
    triggerSessionCompleteAlert,
  } = useNotificationContext();

  return {
    notifications,
    toasts,
    isLoading,
    browserPermission,
    settings,
    requestBrowserPermission,
    triggerNotification,
    addToast,
    removeToast,
    loadNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    updateSettings,
    triggerBreakReminder,
    triggerLowFocusAlert,
    triggerAchievementAlert,
    triggerSessionCompleteAlert,
  };
}
