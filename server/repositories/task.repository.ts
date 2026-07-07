import { TaskModel } from '../models/Task';
import { getIsConnected } from '../config/db';

export interface TaskFilter {
  completed?: boolean;
  energyRequired?: 'Low' | 'Medium' | 'High';
  vibeRequired?: string;
  search?: string;
}

export interface TaskPagination {
  page: number;
  limit: number;
}

export interface TaskSort {
  sortBy: string; // 'createdAt' | 'dueDate' | 'title'
  sortOrder: 'asc' | 'desc';
}

// In-memory fallback dataset
let mockTasks: any[] = [
  {
    _id: 't-1',
    user: 'mock-user-1',
    title: 'Define SaaS database schemas in MongoDB',
    energyRequired: 'High',
    vibeRequired: 'Focused',
    completed: false,
    dueDate: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    _id: 't-2',
    user: 'mock-user-1',
    title: 'Refactor Express routing modules',
    energyRequired: 'Medium',
    vibeRequired: 'Focused',
    completed: true,
    dueDate: null,
    createdAt: new Date(Date.now() - 3600000),
    updatedAt: new Date(Date.now() - 3600000),
  },
  {
    _id: 't-3',
    user: 'mock-user-1',
    title: 'Integrate MediaPipe landmark tracker',
    energyRequired: 'High',
    vibeRequired: 'Energetic',
    completed: false,
    dueDate: null,
    createdAt: new Date(Date.now() - 7200000),
    updatedAt: new Date(Date.now() - 7200000),
  },
  {
    _id: 't-4',
    user: 'mock-user-1',
    title: 'Review documentation with team',
    energyRequired: 'Low',
    vibeRequired: 'Calm',
    completed: false,
    dueDate: null,
    createdAt: new Date(Date.now() - 14400000),
    updatedAt: new Date(Date.now() - 14400000),
  },
  {
    _id: 't-5',
    user: 'mock-user-1',
    title: 'Answer developer support emails',
    energyRequired: 'Low',
    vibeRequired: 'Tired',
    completed: true,
    dueDate: null,
    createdAt: new Date(Date.now() - 28800000),
    updatedAt: new Date(Date.now() - 28800000),
  },
];

export class TaskRepository {
  static async findMany(
    userId: string,
    filters: TaskFilter = {},
    pagination: TaskPagination = { page: 1, limit: 10 },
    sort: TaskSort = { sortBy: 'createdAt', sortOrder: 'desc' }
  ) {
    const isConnected = getIsConnected();
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    if (isConnected) {
      const query: any = { user: userId };

      if (filters.completed !== undefined) {
        query.completed = filters.completed;
      }
      if (filters.energyRequired) {
        query.energyRequired = filters.energyRequired;
      }
      if (filters.vibeRequired) {
        query.vibeRequired = filters.vibeRequired;
      }
      if (filters.search) {
        query.title = { $regex: filters.search, $options: 'i' };
      }

      const sortOption: any = {};
      sortOption[sort.sortBy] = sort.sortOrder === 'asc' ? 1 : -1;

      const items = await TaskModel.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean();

      const total = await TaskModel.countDocuments(query);

      return {
        items: items.map(item => ({ ...item, id: item._id.toString() })),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } else {
      // In-memory filter, search, sorting and pagination
      let items = mockTasks.filter(t => t.user === userId || userId === 'mock-user-1');

      if (filters.completed !== undefined) {
        items = items.filter(t => t.completed === filters.completed);
      }
      if (filters.energyRequired) {
        items = items.filter(t => t.energyRequired === filters.energyRequired);
      }
      if (filters.vibeRequired) {
        items = items.filter(t => t.vibeRequired === filters.vibeRequired);
      }
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        items = items.filter(t => t.title.toLowerCase().includes(searchLower));
      }

      // Sorting
      items.sort((a, b) => {
        let valA = a[sort.sortBy];
        let valB = b[sort.sortBy];

        if (valA instanceof Date) valA = valA.getTime();
        if (valB instanceof Date) valB = valB.getTime();

        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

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
      const item = await TaskModel.findOne({ _id: id, user: userId }).lean();
      return item ? { ...item, id: item._id.toString() } : null;
    } else {
      const item = mockTasks.find(t => t._id === id && (t.user === userId || userId === 'mock-user-1'));
      return item ? { ...item, id: item._id } : null;
    }
  }

  static async create(userId: string, data: any) {
    const isConnected = getIsConnected();
    if (isConnected) {
      const item = await TaskModel.create({ ...data, user: userId });
      return { ...item.toObject(), id: item._id.toString() };
    } else {
      const newItem = {
        _id: 't-' + Math.random().toString(36).substr(2, 9),
        user: userId,
        title: data.title,
        energyRequired: data.energyRequired || 'Medium',
        vibeRequired: data.vibeRequired,
        completed: data.completed || false,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockTasks.push(newItem);
      return { ...newItem, id: newItem._id };
    }
  }

  static async update(id: string, userId: string, data: any) {
    const isConnected = getIsConnected();
    if (isConnected) {
      const item = await TaskModel.findOneAndUpdate(
        { _id: id, user: userId },
        { $set: data },
        { new: true }
      ).lean();
      return item ? { ...item, id: item._id.toString() } : null;
    } else {
      const idx = mockTasks.findIndex(t => t._id === id && (t.user === userId || userId === 'mock-user-1'));
      if (idx === -1) return null;

      mockTasks[idx] = {
        ...mockTasks[idx],
        ...data,
        updatedAt: new Date(),
      };
      return { ...mockTasks[idx], id: mockTasks[idx]._id };
    }
  }

  static async delete(id: string, userId: string) {
    const isConnected = getIsConnected();
    if (isConnected) {
      const result = await TaskModel.deleteOne({ _id: id, user: userId });
      return result.deletedCount > 0;
    } else {
      const initialLen = mockTasks.length;
      mockTasks = mockTasks.filter(t => !(t._id === id && (t.user === userId || userId === 'mock-user-1')));
      return mockTasks.length < initialLen;
    }
  }
}
