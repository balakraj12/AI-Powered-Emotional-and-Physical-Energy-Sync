import { NotificationModel } from '../models/Notification';
import { getIsConnected } from '../config/db';

export interface NotificationFilter {
  category?: 'productivity' | 'wellness' | 'exercise' | 'warning';
  completed?: boolean;
  read?: boolean;
  search?: string;
}

export interface NotificationPagination {
  page: number;
  limit: number;
}

export interface NotificationSort {
  sortBy: string; // 'createdAt' | 'category'
  sortOrder: 'asc' | 'desc';
}

let mockNotifications: any[] = [
  {
    _id: 'ins-1',
    user: 'mock-user-1',
    category: 'productivity',
    title: 'Optimal Strategic Flow Sync',
    description: 'Your physical energy is high and mind is focused. This is the optimal window to resolve high-complexity architecture design or backlog sprint plans.',
    actionableStep: 'Schedule a 45-minute distraction-free coding session.',
    estimatedTime: '45 mins',
    completed: false,
    read: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    _id: 'ins-2',
    user: 'mock-user-1',
    category: 'wellness',
    title: 'Box Breathing Stress Release',
    description: 'Logged elevated emotional tension. Taking a deliberate somatic rest reduces heart rate and calms cognitive background noise.',
    actionableStep: 'Perform a 4-second box breathing loop (Inhale, Hold, Exhale).',
    estimatedTime: '4 mins',
    completed: false,
    read: false,
    createdAt: new Date(Date.now() - 600000),
    updatedAt: new Date(Date.now() - 600000),
  },
  {
    _id: 'ins-3',
    user: 'mock-user-1',
    category: 'exercise',
    title: 'Screen-Free Somatic Recharge',
    description: 'Logged moderate physical energy fatigue. A brief screenless walk improves circulation, aligns natural sleep pressures, and decreases mental strain.',
    actionableStep: 'Stand up and perform light stretching or walk without looking at screens.',
    estimatedTime: '10 mins',
    completed: false,
    read: true,
    createdAt: new Date(Date.now() - 1200000),
    updatedAt: new Date(Date.now() - 1200000),
  },
];

export class NotificationRepository {
  static async findMany(
    userId: string,
    filters: NotificationFilter = {},
    pagination: NotificationPagination = { page: 1, limit: 10 },
    sort: NotificationSort = { sortBy: 'createdAt', sortOrder: 'desc' }
  ) {
    const isConnected = getIsConnected();
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    if (isConnected) {
      const query: any = { user: userId };

      if (filters.category) {
        query.category = filters.category;
      }
      if (filters.completed !== undefined) {
        query.completed = filters.completed;
      }
      if (filters.read !== undefined) {
        query.read = filters.read;
      }
      if (filters.search) {
        query.$or = [
          { title: { $regex: filters.search, $options: 'i' } },
          { description: { $regex: filters.search, $options: 'i' } },
        ];
      }

      const sortOption: any = {};
      sortOption[sort.sortBy] = sort.sortOrder === 'asc' ? 1 : -1;

      const items = await NotificationModel.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean();

      const total = await NotificationModel.countDocuments(query);

      return {
        items: items.map(item => ({ ...item, id: item._id.toString() })),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } else {
      let items = mockNotifications.filter(n => n.user === userId || userId === 'mock-user-1');

      if (filters.category) {
        items = items.filter(n => n.category === filters.category);
      }
      if (filters.completed !== undefined) {
        items = items.filter(n => n.completed === filters.completed);
      }
      if (filters.read !== undefined) {
        items = items.filter(n => n.read === filters.read);
      }
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        items = items.filter(
          n =>
            n.title.toLowerCase().includes(searchLower) ||
            n.description.toLowerCase().includes(searchLower)
        );
      }

      // Sorting
      items.sort((a, b) => {
        let valA = a[sort.sortBy];
        let valB = b[sort.sortBy];

        if (valA instanceof Date) valA = valA.getTime();
        if (valB instanceof Date) valB = valB.getTime();

        if (valA < valB) return sort.sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sort.sortOrder === 'asc' ? 1 : -1;
        return 0;
      });

      const total = items.length;
      const paginatedItems = items.slice(skip, skip + limit);

      return {
        items: paginatedItems.map(item => ({ ...item, id: item._id })),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    }
  }

  static async findById(id: string, userId: string) {
    const isConnected = getIsConnected();
    if (isConnected) {
      const item = await NotificationModel.findOne({ _id: id, user: userId }).lean();
      return item ? { ...item, id: item._id.toString() } : null;
    } else {
      const item = mockNotifications.find(n => n._id === id && (n.user === userId || userId === 'mock-user-1'));
      return item ? { ...item, id: item._id } : null;
    }
  }

  static async create(userId: string, data: any) {
    const isConnected = getIsConnected();
    if (isConnected) {
      const item = await NotificationModel.create({ ...data, user: userId });
      return { ...item.toObject(), id: item._id.toString() };
    } else {
      const newItem = {
        _id: 'ins-' + Math.random().toString(36).substr(2, 9),
        user: userId,
        category: data.category || 'wellness',
        title: data.title,
        description: data.description,
        actionableStep: data.actionableStep || '',
        estimatedTime: data.estimatedTime || '5 min',
        completed: data.completed || false,
        read: data.read || false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockNotifications.push(newItem);
      return { ...newItem, id: newItem._id };
    }
  }

  static async update(id: string, userId: string, data: any) {
    const isConnected = getIsConnected();
    if (isConnected) {
      const item = await NotificationModel.findOneAndUpdate(
        { _id: id, user: userId },
        { $set: data },
        { new: true }
      ).lean();
      return item ? { ...item, id: item._id.toString() } : null;
    } else {
      const idx = mockNotifications.findIndex(n => n._id === id && (n.user === userId || userId === 'mock-user-1'));
      if (idx === -1) return null;

      mockNotifications[idx] = {
        ...mockNotifications[idx],
        ...data,
        updatedAt: new Date(),
      };
      return { ...mockNotifications[idx], id: mockNotifications[idx]._id };
    }
  }

  static async delete(id: string, userId: string) {
    const isConnected = getIsConnected();
    if (isConnected) {
      const result = await NotificationModel.deleteOne({ _id: id, user: userId });
      return result.deletedCount > 0;
    } else {
      const initialLen = mockNotifications.length;
      mockNotifications = mockNotifications.filter(n => !(n._id === id && (n.user === userId || userId === 'mock-user-1')));
      return mockNotifications.length < initialLen;
    }
  }

  static async markAllRead(userId: string) {
    const isConnected = getIsConnected();
    if (isConnected) {
      await NotificationModel.updateMany({ user: userId, read: false }, { $set: { read: true } });
      return true;
    } else {
      mockNotifications.forEach(n => {
        if (n.user === userId || userId === 'mock-user-1') {
          n.read = true;
        }
      });
      return true;
    }
  }
}
