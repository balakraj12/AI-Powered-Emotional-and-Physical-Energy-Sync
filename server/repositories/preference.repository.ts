import { PreferenceModel } from '../models/Preference';
import { getIsConnected } from '../config/db';

let mockPreferences: any[] = [
  {
    _id: 'p-1',
    user: 'mock-user-1',
    notificationsEnabled: true,
    audioBreathsEnabled: true,
    sensitivity: 5,
    theme: 'dark',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export class PreferenceRepository {
  static async findByUser(userId: string) {
    const isConnected = getIsConnected();
    if (isConnected) {
      let item = await PreferenceModel.findOne({ user: userId }).lean();
      if (!item) {
        // Automatically create a default preference if not found
        item = await PreferenceModel.create({ user: userId });
      }
      return { ...item, id: item._id.toString() };
    } else {
      let item = mockPreferences.find(p => p.user === userId || userId === 'mock-user-1');
      if (!item) {
        item = {
          _id: 'p-' + Math.random().toString(36).substr(2, 9),
          user: userId,
          notificationsEnabled: true,
          audioBreathsEnabled: true,
          sensitivity: 5,
          theme: 'dark',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        mockPreferences.push(item);
      }
      return { ...item, id: item._id };
    }
  }

  static async update(userId: string, data: any) {
    const isConnected = getIsConnected();
    if (isConnected) {
      const item = await PreferenceModel.findOneAndUpdate(
        { user: userId },
        { $set: data },
        { new: true, upsert: true }
      ).lean();
      return { ...item, id: item._id.toString() };
    } else {
      let idx = mockPreferences.findIndex(p => p.user === userId || userId === 'mock-user-1');
      if (idx === -1) {
        const newItem = {
          _id: 'p-' + Math.random().toString(36).substr(2, 9),
          user: userId,
          notificationsEnabled: true,
          audioBreathsEnabled: true,
          sensitivity: 5,
          theme: 'dark',
          ...data,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        mockPreferences.push(newItem);
        return { ...newItem, id: newItem._id };
      }

      mockPreferences[idx] = {
        ...mockPreferences[idx],
        ...data,
        updatedAt: new Date(),
      };
      return { ...mockPreferences[idx], id: mockPreferences[idx]._id };
    }
  }
}
