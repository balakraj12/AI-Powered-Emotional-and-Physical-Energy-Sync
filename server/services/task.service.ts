import { TaskRepository, TaskFilter, TaskPagination, TaskSort } from '../repositories/task.repository';

export class TaskService {
  static async listTasks(
    userId: string,
    filters: TaskFilter,
    pagination: TaskPagination,
    sort: TaskSort
  ) {
    console.log(`[TaskService] Fetching tasks for User: ${userId} | Page: ${pagination.page}, Limit: ${pagination.limit}`);
    return await TaskRepository.findMany(userId, filters, pagination, sort);
  }

  static async getTask(id: string, userId: string) {
    console.log(`[TaskService] Fetching single task ID: ${id} for User: ${userId}`);
    const task = await TaskRepository.findById(id, userId);
    if (!task) {
      throw new Error('Task not found or access unauthorized');
    }
    return task;
  }

  static async createTask(userId: string, data: any) {
    console.log(`[TaskService] Creating new task for User: ${userId} | Title: "${data.title}"`);
    return await TaskRepository.create(userId, data);
  }

  static async updateTask(id: string, userId: string, data: any) {
    console.log(`[TaskService] Updating task ID: ${id} for User: ${userId}`);
    const updated = await TaskRepository.update(id, userId, data);
    if (!updated) {
      throw new Error('Task not found or access unauthorized for update');
    }
    return updated;
  }

  static async deleteTask(id: string, userId: string) {
    console.log(`[TaskService] Deleting task ID: ${id} for User: ${userId}`);
    const success = await TaskRepository.delete(id, userId);
    if (!success) {
      throw new Error('Task not found or access unauthorized for deletion');
    }
    return true;
  }
}
