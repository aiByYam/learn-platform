import { NotificationType } from '@prisma/client';
import { prisma } from '../prisma/client';

export const notificationRepository = {
  async listForUser(userId: string, limit = 25) {
    const [items, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
      prisma.notification.count({
        where: { userId, isRead: false },
      }),
    ]);
    return { items, unreadCount };
  },

  markAsRead(id: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
  },

  markAllAsRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  },

  create(data: {
    userId: string;
    type: NotificationType;
    title: string;
    titleMy?: string;
    message: string;
    messageMy?: string;
    link?: string;
  }) {
    return prisma.notification.create({ data });
  },
};
