import { SessionRepository, SessionFilter, SessionPagination, SessionSort } from '../repositories/session.repository';
import { AuthService } from './auth.service';

export class SessionService {
  static async listSessions(
    userId: string,
    filters: SessionFilter,
    pagination: SessionPagination,
    sort: SessionSort
  ) {
    console.log(`[SessionService] Fetching sync sessions for User: ${userId} | Page: ${pagination.page}, Limit: ${pagination.limit}`);
    return await SessionRepository.findMany(userId, filters, pagination, sort);
  }

  static async getSession(id: string, userId: string) {
    console.log(`[SessionService] Fetching single session ID: ${id} for User: ${userId}`);
    const session = await SessionRepository.findById(id, userId);
    if (!session) {
      throw new Error('Session not found or access unauthorized');
    }
    return session;
  }

  static async createSession(userId: string, data: any) {
    console.log(`[SessionService] Creating breathing sync session for User: ${userId} | Duration: ${data.duration}s`);
    
    // Save the session in repository
    const session = await SessionRepository.create(userId, data);

    // Sync biological activity (streak and minutes synced) on user account
    // duration is in seconds, convert to minutes (round up to nearest minute)
    const minutes = Math.ceil(data.duration / 60);
    try {
      console.log(`[SessionService] Syncing biological activity: +${minutes} mins to user profile`);
      const updatedUser = await AuthService.syncActivity(userId, minutes);
      return {
        session,
        user: updatedUser.user,
      };
    } catch (err: any) {
      console.warn('[SessionService] User stats sync failed but session was saved:', err.message);
      return {
        session,
      };
    }
  }

  static async updateSession(id: string, userId: string, data: any) {
    console.log(`[SessionService] Updating session ID: ${id} for User: ${userId}`);
    const updated = await SessionRepository.update(id, userId, data);
    if (!updated) {
      throw new Error('Session not found or access unauthorized for update');
    }
    return updated;
  }

  static async deleteSession(id: string, userId: string) {
    console.log(`[SessionService] Deleting session ID: ${id} for User: ${userId}`);
    const success = await SessionRepository.delete(id, userId);
    if (!success) {
      throw new Error('Session not found or access unauthorized for deletion');
    }
    return true;
  }
}
