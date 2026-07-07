import { PreferenceRepository } from '../repositories/preference.repository';

export class PreferenceService {
  static async getPreferences(userId: string) {
    console.log(`[PreferenceService] Retrieving control preferences for User: ${userId}`);
    return await PreferenceRepository.findByUser(userId);
  }

  static async updatePreferences(userId: string, data: any) {
    console.log(`[PreferenceService] Calibrating system thresholds for User: ${userId}`);
    return await PreferenceRepository.update(userId, data);
  }
}
