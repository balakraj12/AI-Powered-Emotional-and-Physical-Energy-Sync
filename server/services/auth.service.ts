import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { User } from '../models/User';
import { getIsConnected } from '../config/db';

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'access_secret_super_secure_key_12345!';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'refresh_secret_super_secure_key_67890!';
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

// Stateful in-memory database fallback when MongoDB is not connected.
// This allows immediate, fully functional previews for transient/offline sessions.
interface MockUser {
  _id: string;
  username: string;
  email: string;
  passwordHash: string;
  bio: string;
  avatarUrl: string;
  totalMinutesSynced: number;
  currentStreak: number;
  refreshToken?: string | null;
  resetPasswordToken?: string | null;
  resetPasswordExpire?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const mockUsers: MockUser[] = [
  {
    _id: 'mock-user-1',
    username: 'balakraj46',
    email: 'balakraj46@gmail.com',
    passwordHash: bcrypt.hashSync('Password123!', 10),
    bio: 'Senior Software Architect mapping biological flows for peak performance.',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256&h=256',
    totalMinutesSynced: 120,
    currentStreak: 4,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
];

export class AuthService {
  // Generate Access Token
  static generateAccessToken(userId: string, email: string): string {
    return jwt.sign({ id: userId, email }, JWT_ACCESS_SECRET, {
      expiresIn: ACCESS_TOKEN_EXPIRY,
    });
  }

  // Generate Refresh Token
  static generateRefreshToken(userId: string): string {
    return jwt.sign({ id: userId }, JWT_REFRESH_SECRET, {
      expiresIn: REFRESH_TOKEN_EXPIRY,
    });
  }

  // Verify Access Token
  static verifyAccessToken(token: string): any {
    try {
      return jwt.verify(token, JWT_ACCESS_SECRET);
    } catch (err) {
      return null;
    }
  }

  // Verify Refresh Token
  static verifyRefreshToken(token: string): any {
    try {
      return jwt.verify(token, JWT_REFRESH_SECRET);
    } catch (err) {
      return null;
    }
  }

  // REGISTER USER
  static async register(username: string, email: string, password: string) {
    const isDbConnected = getIsConnected();

    if (isDbConnected) {
      // Real DB Operations
      const userExists = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
      if (userExists) {
        throw new Error('User with this email or username already exists');
      }

      const user = await User.create({
        username,
        email: email.toLowerCase(),
        password,
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`,
      });

      // Exclude password and refresh token from output
      const userObj = user.toObject();
      delete userObj.password;
      delete userObj.refreshToken;

      const accessToken = this.generateAccessToken(user.id, user.email);
      const refreshToken = this.generateRefreshToken(user.id);

      user.refreshToken = refreshToken;
      await user.save();

      return { user: userObj, accessToken, refreshToken };
    } else {
      // Mock In-Memory Mode
      const userExists = mockUsers.find(
        (u) => u.email === email.toLowerCase() || u.username.toLowerCase() === username.toLowerCase()
      );
      if (userExists) {
        throw new Error('User with this email or username already exists');
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const newUser: MockUser = {
        _id: `mock-user-${Date.now()}`,
        username,
        email: email.toLowerCase(),
        passwordHash,
        bio: 'Sync user mapping physical and emotional flows.',
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`,
        totalMinutesSynced: 0,
        currentStreak: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const accessToken = this.generateAccessToken(newUser._id, newUser.email);
      const refreshToken = this.generateRefreshToken(newUser._id);
      newUser.refreshToken = refreshToken;

      mockUsers.push(newUser);

      const { passwordHash: _, refreshToken: __, ...userResponse } = newUser;
      return { user: userResponse, accessToken, refreshToken };
    }
  }

  // LOGIN USER
  static async login(email: string, password: string) {
    const isDbConnected = getIsConnected();

    if (isDbConnected) {
      const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
      if (!user) {
        throw new Error('Invalid credentials');
      }

      const isMatch = await (user as any).matchPassword(password);
      if (!isMatch) {
        throw new Error('Invalid credentials');
      }

      const accessToken = this.generateAccessToken(user.id, user.email);
      const refreshToken = this.generateRefreshToken(user.id);

      user.refreshToken = refreshToken;
      await user.save();

      const userObj = user.toObject();
      delete userObj.password;
      delete userObj.refreshToken;

      return { user: userObj, accessToken, refreshToken };
    } else {
      const user = mockUsers.find((u) => u.email === email.toLowerCase());
      if (!user) {
        throw new Error('Invalid credentials');
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        throw new Error('Invalid credentials');
      }

      const accessToken = this.generateAccessToken(user._id, user.email);
      const refreshToken = this.generateRefreshToken(user._id);
      user.refreshToken = refreshToken;

      const { passwordHash: _, refreshToken: __, ...userResponse } = user;
      return { user: userResponse, accessToken, refreshToken };
    }
  }

  // LOGOUT USER
  static async logout(userId: string) {
    const isDbConnected = getIsConnected();

    if (isDbConnected) {
      const user = await User.findById(userId);
      if (user) {
        user.refreshToken = null;
        await user.save();
      }
    } else {
      const user = mockUsers.find((u) => u._id === userId);
      if (user) {
        user.refreshToken = null;
      }
    }
    return { success: true, message: 'Logged out successfully' };
  }

  // REFRESH TOKEN
  static async refreshToken(token: string) {
    const decoded = this.verifyRefreshToken(token);
    if (!decoded) {
      throw new Error('Invalid or expired refresh token');
    }

    const isDbConnected = getIsConnected();

    if (isDbConnected) {
      const user = await User.findById(decoded.id).select('+refreshToken');
      if (!user || user.refreshToken !== token) {
        throw new Error('Invalid refresh token');
      }

      const accessToken = this.generateAccessToken(user.id, user.email);
      const newRefreshToken = this.generateRefreshToken(user.id);

      user.refreshToken = newRefreshToken;
      await user.save();

      return { accessToken, refreshToken: newRefreshToken };
    } else {
      const user = mockUsers.find((u) => u._id === decoded.id);
      if (!user || user.refreshToken !== token) {
        throw new Error('Invalid refresh token');
      }

      const accessToken = this.generateAccessToken(user._id, user.email);
      const newRefreshToken = this.generateRefreshToken(user._id);
      user.refreshToken = newRefreshToken;

      return { accessToken, refreshToken: newRefreshToken };
    }
  }

  // FORGOT PASSWORD
  static async forgotPassword(email: string) {
    const isDbConnected = getIsConnected();

    // Create unique token
    const resetToken = crypto.randomBytes(20).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    const expireTime = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    if (isDbConnected) {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        throw new Error('No user found with that email address');
      }

      user.resetPasswordToken = hashedToken;
      user.resetPasswordExpire = expireTime;
      await user.save();
    } else {
      const user = mockUsers.find((u) => u.email === email.toLowerCase());
      if (!user) {
        throw new Error('No user found with that email address');
      }

      user.resetPasswordToken = hashedToken;
      user.resetPasswordExpire = expireTime;
    }

    // In a full enterprise system, this sends an email.
    // In our implementation, we'll log it and return it for seamless testing!
    const resetUrl = `/auth/reset-password/${resetToken}`;
    console.log(`[MAIL SERVER SIMULATION] Password reset URL: ${resetUrl}`);

    return {
      message: 'Password reset link generated. Follow reset instructions.',
      resetToken, // Return the token so the interface can simulate the email action
    };
  }

  // RESET PASSWORD
  static async resetPassword(resetToken: string, newPassword: string) {
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    const isDbConnected = getIsConnected();

    if (isDbConnected) {
      const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpire: { $gt: new Date() },
      });

      if (!user) {
        throw new Error('Invalid or expired password reset token');
      }

      user.password = newPassword;
      user.resetPasswordToken = null;
      user.resetPasswordExpire = null;
      user.refreshToken = null; // Revoke refresh tokens on security change
      await user.save();

      return { success: true, message: 'Password reset successfully' };
    } else {
      const user = mockUsers.find(
        (u) => u.resetPasswordToken === hashedToken && u.resetPasswordExpire && u.resetPasswordExpire > new Date()
      );

      if (!user) {
        throw new Error('Invalid or expired password reset token');
      }

      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(newPassword, salt);
      user.resetPasswordToken = null;
      user.resetPasswordExpire = null;
      user.refreshToken = null;

      return { success: true, message: 'Password reset successfully' };
    }
  }

  // CHANGE PASSWORD (AUTHENTICATED)
  static async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const isDbConnected = getIsConnected();

    if (isDbConnected) {
      const user = await User.findById(userId).select('+password');
      if (!user) {
        throw new Error('User not found');
      }

      const isMatch = await (user as any).matchPassword(currentPassword);
      if (!isMatch) {
        throw new Error('Incorrect current password');
      }

      user.password = newPassword;
      await user.save();

      return { success: true, message: 'Password updated successfully' };
    } else {
      const user = mockUsers.find((u) => u._id === userId);
      if (!user) {
        throw new Error('User not found');
      }

      const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isMatch) {
        throw new Error('Incorrect current password');
      }

      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(newPassword, salt);
      user.updatedAt = new Date();

      return { success: true, message: 'Password updated successfully' };
    }
  }

  // UPDATE PROFILE
  static async updateProfile(userId: string, updates: { username?: string; bio?: string; avatarUrl?: string }) {
    const isDbConnected = getIsConnected();

    if (isDbConnected) {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      if (updates.username) {
        // Check uniqueness if username changes
        if (updates.username !== user.username) {
          const usernameExists = await User.findOne({ username: updates.username });
          if (usernameExists) {
            throw new Error('Username is already taken');
          }
          user.username = updates.username;
        }
      }

      if (updates.bio !== undefined) user.bio = updates.bio;
      if (updates.avatarUrl !== undefined) user.avatarUrl = updates.avatarUrl;

      await user.save();
      const userObj = user.toObject();
      delete userObj.password;
      delete userObj.refreshToken;

      return { user: userObj };
    } else {
      const user = mockUsers.find((u) => u._id === userId);
      if (!user) {
        throw new Error('User not found');
      }

      if (updates.username) {
        if (updates.username !== user.username) {
          const usernameExists = mockUsers.find(
            (u) => u._id !== userId && u.username.toLowerCase() === updates.username!.toLowerCase()
          );
          if (usernameExists) {
            throw new Error('Username is already taken');
          }
          user.username = updates.username;
        }
      }

      if (updates.bio !== undefined) user.bio = updates.bio;
      if (updates.avatarUrl !== undefined) user.avatarUrl = updates.avatarUrl;
      user.updatedAt = new Date();

      const { passwordHash: _, refreshToken: __, ...userResponse } = user;
      return { user: userResponse };
    }
  }

  // SYNC ACTIVITY STATS
  static async syncActivity(userId: string, additionalMinutes: number) {
    const isDbConnected = getIsConnected();

    if (isDbConnected) {
      const user = await User.findById(userId);
      if (!user) throw new Error('User not found');

      user.totalMinutesSynced += additionalMinutes;
      user.currentStreak += 1;
      await user.save();

      const userObj = user.toObject();
      delete userObj.password;
      delete userObj.refreshToken;

      return { user: userObj };
    } else {
      const user = mockUsers.find((u) => u._id === userId);
      if (!user) throw new Error('User not found');

      user.totalMinutesSynced += additionalMinutes;
      user.currentStreak += 1;
      user.updatedAt = new Date();

      const { passwordHash: _, refreshToken: __, ...userResponse } = user;
      return { user: userResponse };
    }
  }

  // GET CURRENT USER BY ID
  static async getUserById(userId: string) {
    const isDbConnected = getIsConnected();

    if (isDbConnected) {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }
      const userObj = user.toObject();
      delete userObj.password;
      delete userObj.refreshToken;
      return userObj;
    } else {
      const user = mockUsers.find((u) => u._id === userId);
      if (!user) {
        throw new Error('User not found');
      }
      const { passwordHash: _, refreshToken: __, ...userResponse } = user;
      return userResponse;
    }
  }
}
