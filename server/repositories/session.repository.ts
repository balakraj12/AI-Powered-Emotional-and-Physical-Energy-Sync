import { SessionModel } from '../models/Session';
import { getIsConnected } from '../config/db';

export interface SessionFilter {
  minDuration?: number;
  maxDuration?: number;
  rating?: number;
  emotionBefore?: string;
  emotionAfter?: string;
  search?: string;
}

export interface SessionPagination {
  page: number;
  limit: number;
}

export interface SessionSort {
  sortBy: string; // 'createdAt' | 'duration' | 'rating'
  sortOrder: 'asc' | 'desc';
}

let mockSessions: any[] = [
  {
    _id: 's-1',
    user: 'mock-user-1',
    duration: 1500,
    emotionBefore: 'Stressed',
    physicalBefore: 4,
    emotionAfter: 'Calm',
    physicalAfter: 6,
    notes: 'Completed MongoDB setup block. Stress level decreased nicely.',
    rating: 5,
    createdAt: new Date(Date.now() - 3600000 * 4),
    updatedAt: new Date(Date.now() - 3600000 * 4),
  },
  {
    _id: 's-2',
    user: 'mock-user-1',
    duration: 1200,
    emotionBefore: 'Focused',
    physicalBefore: 8,
    emotionAfter: 'Focused',
    physicalAfter: 7,
    notes: 'Sprint completed. Clean, high-throughput distraction-free coding session.',
    rating: 4,
    createdAt: new Date(Date.now() - 3600000 * 24),
    updatedAt: new Date(Date.now() - 3600000 * 24),
  },
];

export class SessionRepository {
  static async findMany(
    userId: string,
    filters: SessionFilter = {},
    pagination: SessionPagination = { page: 1, limit: 10 },
    sort: SessionSort = { sortBy: 'createdAt', sortOrder: 'desc' }
  ) {
    const isConnected = getIsConnected();
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    if (isConnected) {
      const query: any = { user: userId };

      if (filters.rating !== undefined) {
        query.rating = filters.rating;
      }
      if (filters.emotionBefore) {
        query.emotionBefore = filters.emotionBefore;
      }
      if (filters.emotionAfter) {
        query.emotionAfter = filters.emotionAfter;
      }
      if (filters.minDuration !== undefined || filters.maxDuration !== undefined) {
        query.duration = {};
        if (filters.minDuration !== undefined) query.duration.$gte = filters.minDuration;
        if (filters.maxDuration !== undefined) query.duration.$lte = filters.maxDuration;
      }
      if (filters.search) {
        query.notes = { $regex: filters.search, $options: 'i' };
      }

      const sortOption: any = {};
      sortOption[sort.sortBy] = sort.sortOrder === 'asc' ? 1 : -1;

      const items = await SessionModel.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean();

      const total = await SessionModel.countDocuments(query);

      return {
        items: items.map(item => ({ ...item, id: item._id.toString() })),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } else {
      let items = mockSessions.filter(s => s.user === userId || userId === 'mock-user-1');

      if (filters.rating !== undefined) {
        items = items.filter(s => s.rating === filters.rating);
      }
      if (filters.emotionBefore) {
        items = items.filter(s => s.emotionBefore === filters.emotionBefore);
      }
      if (filters.emotionAfter) {
        items = items.filter(s => s.emotionAfter === filters.emotionAfter);
      }
      if (filters.minDuration !== undefined) {
        items = items.filter(s => s.duration >= (filters.minDuration as number));
      }
      if (filters.maxDuration !== undefined) {
        items = items.filter(s => s.duration <= (filters.maxDuration as number));
      }
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        items = items.filter(s => s.notes.toLowerCase().includes(searchLower));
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
      const item = await SessionModel.findOne({ _id: id, user: userId }).lean();
      return item ? { ...item, id: item._id.toString() } : null;
    } else {
      const item = mockSessions.find(s => s._id === id && (s.user === userId || userId === 'mock-user-1'));
      return item ? { ...item, id: item._id } : null;
    }
  }

  static async create(userId: string, data: any) {
    const isConnected = getIsConnected();
    if (isConnected) {
      const item = await SessionModel.create({ ...data, user: userId });
      return { ...item.toObject(), id: item._id.toString() };
    } else {
      const newItem = {
        _id: 's-' + Math.random().toString(36).substr(2, 9),
        user: userId,
        duration: data.duration,
        emotionBefore: data.emotionBefore,
        physicalBefore: data.physicalBefore,
        emotionAfter: data.emotionAfter,
        physicalAfter: data.physicalAfter,
        notes: data.notes || '',
        rating: data.rating,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockSessions.push(newItem);
      return { ...newItem, id: newItem._id };
    }
  }

  static async update(id: string, userId: string, data: any) {
    const isConnected = getIsConnected();
    if (isConnected) {
      const item = await SessionModel.findOneAndUpdate(
        { _id: id, user: userId },
        { $set: data },
        { new: true }
      ).lean();
      return item ? { ...item, id: item._id.toString() } : null;
    } else {
      const idx = mockSessions.findIndex(s => s._id === id && (s.user === userId || userId === 'mock-user-1'));
      if (idx === -1) return null;

      mockSessions[idx] = {
        ...mockSessions[idx],
        ...data,
        updatedAt: new Date(),
      };
      return { ...mockSessions[idx], id: mockSessions[idx]._id };
    }
  }

  static async delete(id: string, userId: string) {
    const isConnected = getIsConnected();
    if (isConnected) {
      const result = await SessionModel.deleteOne({ _id: id, user: userId });
      return result.deletedCount > 0;
    } else {
      const initialLen = mockSessions.length;
      mockSessions = mockSessions.filter(s => !(s._id === id && (s.user === userId || userId === 'mock-user-1')));
      return mockSessions.length < initialLen;
    }
  }
}
