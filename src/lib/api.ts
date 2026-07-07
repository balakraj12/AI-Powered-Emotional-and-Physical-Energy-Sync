import axios, { AxiosInstance } from 'axios';
import { UserProfile, Task, SyncSession, DailyLog, AppNotification } from '../types';

interface AuthResponse {
  success: boolean;
  message: string;
  user: UserProfile;
  accessToken: string;
  refreshToken: string;
}

class ApiClient {
  private static instance: ApiClient;
  private axiosInstance: AxiosInstance;
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];

  private constructor() {
    this.axiosInstance = axios.create({
      baseURL: '',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to automatically add authorization headers
    this.axiosInstance.interceptors.request.use(
      (config) => {
        const token = this.getAccessToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle 401 Unauthorized token refresh
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        
        // Check if the error is 401 and we have a refresh token
        if (
          error.response &&
          error.response.status === 401 &&
          !originalRequest._retry &&
          this.getRefreshToken()
        ) {
          originalRequest._retry = true;

          if (!this.isRefreshing) {
            this.isRefreshing = true;
            try {
              const newAccessToken = await this.performRefresh();
              this.isRefreshing = false;
              if (newAccessToken) {
                this.onRefreshed(newAccessToken);
              } else {
                this.refreshSubscribers = [];
                window.dispatchEvent(new Event('auth_session_expired'));
                return Promise.reject(new Error('Your session has expired. Please log in again.'));
              }
            } catch (refreshErr) {
              this.isRefreshing = false;
              this.refreshSubscribers = [];
              window.dispatchEvent(new Event('auth_session_expired'));
              return Promise.reject(refreshErr);
            }
          }

          // Return a promise that resolves when the token is refreshed
          return new Promise((resolve) => {
            this.subscribeTokenRefresh((token) => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              resolve(this.axiosInstance(originalRequest));
            });
          });
        }

        // Return a customized error message from the response if available
        const serverMessage = error.response?.data?.message;
        const apiError = serverMessage || error.message || 'API request failed';
        return Promise.reject(new Error(apiError));
      }
    );
  }

  public static getInstance(): ApiClient {
    if (!ApiClient.instance) {
      ApiClient.instance = new ApiClient();
    }
    return ApiClient.instance;
  }

  // Token management helpers
  public getAccessToken(): string | null {
    return localStorage.getItem('access_token');
  }

  public getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token');
  }

  public setTokens(accessToken: string, refreshToken: string) {
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
  }

  public clearTokens() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  private subscribeTokenRefresh(cb: (token: string) => void) {
    this.refreshSubscribers.push(cb);
  }

  private onRefreshed(token: string) {
    this.refreshSubscribers.forEach((cb) => cb(token));
    this.refreshSubscribers = [];
  }

  // Trigger refreshToken rotation in backend
  private async performRefresh(): Promise<string | null> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return null;

    try {
      const response = await axios.post('/api/auth/refresh-token', { refreshToken });
      const { accessToken, refreshToken: newRefreshToken } = response.data;
      this.setTokens(accessToken, newRefreshToken);
      return accessToken;
    } catch (error) {
      this.clearTokens();
      return null;
    }
  }

  // --- Auth Actions ---

  async register(username: string, email: string, password: string): Promise<AuthResponse> {
    const response = await this.axiosInstance.post('/api/auth/register', { username, email, password });
    const data = response.data;
    if (data.accessToken && data.refreshToken) {
      this.setTokens(data.accessToken, data.refreshToken);
    }
    return data;
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await this.axiosInstance.post('/api/auth/login', { email, password });
    const data = response.data;
    if (data.accessToken && data.refreshToken) {
      this.setTokens(data.accessToken, data.refreshToken);
    }
    return data;
  }

  async logout(): Promise<void> {
    try {
      await this.axiosInstance.post('/api/auth/logout');
    } catch (e) {
      console.warn('Logout request failed or session expired on server:', e);
    } finally {
      this.clearTokens();
    }
  }

  async forgotPassword(email: string): Promise<{ success: boolean; message: string; resetToken?: string }> {
    const response = await this.axiosInstance.post('/api/auth/forgot-password', { email });
    return response.data;
  }

  async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    const response = await this.axiosInstance.post('/api/auth/reset-password', { token, password: newPassword });
    return response.data;
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    const response = await this.axiosInstance.post('/api/auth/change-password', { currentPassword, newPassword });
    return response.data;
  }

  async updateProfile(updates: { username?: string; bio?: string; avatarUrl?: string }): Promise<{ success: boolean; user: UserProfile }> {
    const response = await this.axiosInstance.put('/api/auth/profile', updates);
    return response.data;
  }

  async syncActivity(additionalMinutes: number): Promise<{ success: boolean; user: UserProfile }> {
    const response = await this.axiosInstance.post('/api/auth/sync-activity', { additionalMinutes });
    return response.data;
  }

  async getMe(): Promise<{ success: boolean; user: UserProfile }> {
    const response = await this.axiosInstance.get('/api/auth/me');
    return response.data;
  }

  async getDatabaseStatus(): Promise<{ success: boolean; database: string; timestamp: string }> {
    const response = await this.axiosInstance.get('/api/status');
    return response.data;
  }

  // --- Task API Actions ---

  async getTasks(params?: { completed?: boolean; energyRequired?: string; vibeRequired?: string; search?: string }): Promise<{ success: boolean; items: Task[]; total: number }> {
    const response = await this.axiosInstance.get('/api/tasks', { params });
    return response.data;
  }

  async getTask(id: string): Promise<{ success: boolean; task: Task }> {
    const response = await this.axiosInstance.get(`/api/tasks/${id}`);
    return response.data;
  }

  async createTask(taskData: Partial<Task>): Promise<{ success: boolean; task: Task }> {
    const response = await this.axiosInstance.post('/api/tasks', taskData);
    return response.data;
  }

  async updateTask(id: string, taskData: Partial<Task>): Promise<{ success: boolean; task: Task }> {
    const response = await this.axiosInstance.put(`/api/tasks/${id}`, taskData);
    return response.data;
  }

  async deleteTask(id: string): Promise<{ success: boolean; message: string }> {
    const response = await this.axiosInstance.delete(`/api/tasks/${id}`);
    return response.data;
  }

  // --- Session API Actions ---

  async getSessions(params?: { rating?: number; emotionBefore?: string; emotionAfter?: string; search?: string }): Promise<{ success: boolean; items: SyncSession[]; total: number }> {
    const response = await this.axiosInstance.get('/api/sessions', { params });
    return response.data;
  }

  async getSession(id: string): Promise<{ success: boolean; session: SyncSession }> {
    const response = await this.axiosInstance.get(`/api/sessions/${id}`);
    return response.data;
  }

  async createSession(sessionData: Partial<SyncSession>): Promise<{ success: boolean; session: SyncSession; user?: UserProfile }> {
    const response = await this.axiosInstance.post('/api/sessions', sessionData);
    return response.data;
  }

  async updateSession(id: string, sessionData: Partial<SyncSession>): Promise<{ success: boolean; session: SyncSession }> {
    const response = await this.axiosInstance.put(`/api/sessions/${id}`, sessionData);
    return response.data;
  }

  async deleteSession(id: string): Promise<{ success: boolean; message: string }> {
    const response = await this.axiosInstance.delete(`/api/sessions/${id}`);
    return response.data;
  }

  // --- Analytics API Actions ---

  async getAnalyticsLogs(): Promise<{ success: boolean; logs: DailyLog[] }> {
    const response = await this.axiosInstance.get('/api/analytics');
    return response.data;
  }

  async getAdvancedAnalytics(): Promise<{ success: boolean; analytics: any }> {
    const response = await this.axiosInstance.get('/api/analytics/advanced');
    return response.data;
  }

  async upsertAnalyticsLog(logData: Partial<DailyLog>): Promise<{ success: boolean; log: DailyLog }> {
    const response = await this.axiosInstance.post('/api/analytics', logData);
    return response.data;
  }

  async deleteAnalyticsLog(date: string): Promise<{ success: boolean; message: string }> {
    const response = await this.axiosInstance.delete(`/api/analytics/${date}`);
    return response.data;
  }

  // --- Preferences API Actions ---

  async getPreferences(): Promise<{ success: boolean; preferences: any }> {
    const response = await this.axiosInstance.get('/api/preferences');
    return response.data;
  }

  async updatePreferences(prefs: any): Promise<{ success: boolean; preferences: any }> {
    const response = await this.axiosInstance.put('/api/preferences', prefs);
    return response.data;
  }

  // --- Notifications API Actions ---

  async getNotifications(params?: { category?: string; completed?: boolean; read?: boolean; search?: string; page?: number; limit?: number }): Promise<{ success: boolean; items: AppNotification[]; total: number; page: number; limit: number; totalPages: number }> {
    const response = await this.axiosInstance.get('/api/notifications', { params });
    return response.data;
  }

  async getNotification(id: string): Promise<{ success: boolean; notification: AppNotification }> {
    const response = await this.axiosInstance.get(`/api/notifications/${id}`);
    return response.data;
  }

  async createNotification(data: Partial<AppNotification>): Promise<{ success: boolean; notification: AppNotification }> {
    const response = await this.axiosInstance.post('/api/notifications', data);
    return response.data;
  }

  async updateNotification(id: string, data: Partial<AppNotification>): Promise<{ success: boolean; notification: AppNotification }> {
    const response = await this.axiosInstance.put(`/api/notifications/${id}`, data);
    return response.data;
  }

  async deleteNotification(id: string): Promise<{ success: boolean; message: string }> {
    const response = await this.axiosInstance.delete(`/api/notifications/${id}`);
    return response.data;
  }

  async markAllNotificationsAsRead(): Promise<{ success: boolean; message: string }> {
    const response = await this.axiosInstance.put('/api/notifications/mark-all-read');
    return response.data;
  }
}

export const api = ApiClient.getInstance();
export default api;
