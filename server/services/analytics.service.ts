import { AnalyticsRepository } from '../repositories/analytics.repository';

export class AnalyticsService {
  static async getLogs(userId: string) {
    console.log(`[AnalyticsService] Retrieving biometric history logs for User: ${userId}`);
    return await AnalyticsRepository.findMany(userId);
  }

  static async upsertLog(userId: string, data: any) {
    console.log(`[AnalyticsService] Logging daily somatic records for User: ${userId} on Date: ${data.date}`);
    return await AnalyticsRepository.upsert(userId, data);
  }

  static async deleteLog(userId: string, date: string) {
    console.log(`[AnalyticsService] Deleting daily record on Date: ${date} for User: ${userId}`);
    const success = await AnalyticsRepository.delete(userId, date);
    if (!success) {
      throw new Error(`No logs found for date "${date}" or unauthorized`);
    }
    return true;
  }

  static async getAdvancedAnalytics(userId: string) {
    console.log(`[AnalyticsService] Aggregating multi-dimensional advanced productivity metrics for User: ${userId}`);
    return await AnalyticsRepository.getAdvancedAnalytics(userId);
  }
}
