import { notificationRepository } from '../repositories/notification.repository';

export const notificationService = {
  listForUser(userId: string) {
    return notificationRepository.listForUser(userId);
  },

  async markAsRead(id: string, userId: string) {
    await notificationRepository.markAsRead(id, userId);
    return { updated: true };
  },

  async markAllAsRead(userId: string) {
    await notificationRepository.markAllAsRead(userId);
    return { updated: true };
  },
};
