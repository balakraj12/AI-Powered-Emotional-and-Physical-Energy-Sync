import { NotificationRepository, NotificationFilter, NotificationPagination, NotificationSort } from '../repositories/notification.repository';

export class NotificationService {
  static async listNotifications(
    userId: string,
    filters: NotificationFilter,
    pagination: NotificationPagination,
    sort: NotificationSort
  ) {
    console.log(`[NotificationService] Fetching notifications/insights for User: ${userId} | Page: ${pagination.page}, Limit: ${pagination.limit}`);
    return await NotificationRepository.findMany(userId, filters, pagination, sort);
  }

  static async getNotification(id: string, userId: string) {
    console.log(`[NotificationService] Fetching notification ID: ${id} for User: ${userId}`);
    const notification = await NotificationRepository.findById(id, userId);
    if (!notification) {
      throw new Error('Notification not found or access unauthorized');
    }
    return notification;
  }

  static async createNotification(userId: string, data: any) {
    console.log(`[NotificationService] Creating alert notification for User: ${userId} | Title: "${data.title}"`);
    return await NotificationRepository.create(userId, data);
  }

  static async updateNotification(id: string, userId: string, data: any) {
    console.log(`[NotificationService] Updating notification ID: ${id} for User: ${userId}`);
    const updated = await NotificationRepository.update(id, userId, data);
    if (!updated) {
      throw new Error('Notification not found or access unauthorized for update');
    }
    return updated;
  }

  static async deleteNotification(id: string, userId: string) {
    console.log(`[NotificationService] Deleting notification ID: ${id} for User: ${userId}`);
    const success = await NotificationRepository.delete(id, userId);
    if (!success) {
      throw new Error('Notification not found or access unauthorized for deletion');
    }
    return true;
  }

  static async markAllAsRead(userId: string) {
    console.log(`[NotificationService] Marking all notifications as read for User: ${userId}`);
    return await NotificationRepository.markAllRead(userId);
  }
}
