import bcrypt from 'bcrypt';
import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { query, getClient } from '../../db/client';
import { config } from '../../config/env';
import { ApiError } from '../../utils/ApiError';
import { OTP_CONFIG } from '../../config/constants';

export class AuthService {
  async register(data: {
    full_name: string;
    email: string;
    phone?: string;
    password: string;
    address?: string;
  }) {
    const client = await getClient();
    
    try {
      await client.query('BEGIN');
      
      const existingUser = await client.query(
        'SELECT id FROM users WHERE email = $1',
        [data.email]
      );
      
      if (existingUser.rows.length > 0) {
        throw new ApiError(400, 'Email already registered');
      }
      
      const passwordHash = await bcrypt.hash(data.password, 12);
      
      const result = await client.query(
        `INSERT INTO users (full_name, email, phone, password_hash, address, email_verified)
         VALUES ($1, $2, $3, $4, $5, false)
         RETURNING id, full_name, email, phone, address, email_verified, created_at`,
        [data.full_name, data.email, data.phone || null, passwordHash, data.address || null]
      );
      
      const user = result.rows[0];
      
      const accessToken = this.generateAccessToken(user.id);
      const refreshToken = this.generateRefreshToken(user.id);
      
      await client.query(
        'UPDATE users SET refresh_token = $1 WHERE id = $2',
        [refreshToken, user.id]
      );
      
      await client.query('COMMIT');
      
      return {
        user,
        tokens: {
          accessToken,
          refreshToken,
        },
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
  
  async login(email: string, password: string) {
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    
    if (result.rows.length === 0) {
      throw new ApiError(401, 'Invalid email or password');
    }
    
    const user = result.rows[0];
    
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    
    if (!isPasswordValid) {
      throw new ApiError(401, 'Invalid email or password');
    }
    
    const accessToken = this.generateAccessToken(user.id);
    const refreshToken = this.generateRefreshToken(user.id);
    
    await query(
      'UPDATE users SET refresh_token = $1 WHERE id = $2',
      [refreshToken, user.id]
    );
    
    delete user.password_hash;
    delete user.refresh_token;
    
    return {
      user,
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }
  
  async refreshToken(refreshToken: string) {
    try {
      const decoded = jwt.verify(refreshToken, config.jwt.secret as Secret) as { userId: string };
      
      const result = await query(
        'SELECT id, refresh_token FROM users WHERE id = $1',
        [decoded.userId]
      );
      
      if (result.rows.length === 0 || result.rows[0].refresh_token !== refreshToken) {
        throw new ApiError(401, 'Invalid refresh token');
      }
      
      const newAccessToken = this.generateAccessToken(decoded.userId);
      const newRefreshToken = this.generateRefreshToken(decoded.userId);
      
      await query(
        'UPDATE users SET refresh_token = $1 WHERE id = $2',
        [newRefreshToken, decoded.userId]
      );
      
      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new ApiError(401, 'Invalid refresh token');
      }
      throw error;
    }
  }
  
  async logout(userId: string) {
    await query('UPDATE users SET refresh_token = NULL WHERE id = $1', [userId]);
  }
  
  async forgotPassword(email: string) {
    const result = await query('SELECT id FROM users WHERE email = $1', [email]);
    
    if (result.rows.length === 0) {
      throw new ApiError(404, 'Email not found');
    }
    
    const otpCode = this.generateOTP();
    const expiresAt = new Date(Date.now() + OTP_CONFIG.EXPIRATION_MINUTES * 60 * 1000);
    
    await query(
      `INSERT INTO otp_verifications (email, otp_code, expires_at)
       VALUES ($1, $2, $3)`,
      [email, otpCode, expiresAt]
    );
    
    return { otpCode };
  }
  
  async verifyOtp(email: string, otpCode: string) {
    const result = await query(
      `SELECT * FROM otp_verifications
       WHERE email = $1 AND otp_code = $2 AND expires_at > NOW() AND verified = false
       ORDER BY created_at DESC LIMIT 1`,
      [email, otpCode]
    );
    
    if (result.rows.length === 0) {
      throw new ApiError(400, 'Invalid or expired OTP');
    }
    
    await query(
      'UPDATE otp_verifications SET verified = true WHERE id = $1',
      [result.rows[0].id]
    );
    
    return { verified: true };
  }
  
  async resetPassword(email: string, otpCode: string, newPassword: string) {
    const client = await getClient();
    
    try {
      await client.query('BEGIN');
      
      const otpResult = await client.query(
        `SELECT * FROM otp_verifications
         WHERE email = $1 AND otp_code = $2 AND expires_at > NOW() AND verified = true
         ORDER BY created_at DESC LIMIT 1`,
        [email, otpCode]
      );
      
      if (otpResult.rows.length === 0) {
        throw new ApiError(400, 'Invalid or expired OTP');
      }
      
      const passwordHash = await bcrypt.hash(newPassword, 12);
      
      await client.query(
        'UPDATE users SET password_hash = $1, refresh_token = NULL WHERE email = $2',
        [passwordHash, email]
      );
      
      await client.query(
        'DELETE FROM otp_verifications WHERE email = $1',
        [email]
      );
      
      await client.query('COMMIT');
      
      return { message: 'Password reset successfully' };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
  
  private generateAccessToken(userId: string): string {
    const payload = { userId };
    const secret = config.jwt.secret as Secret;
    const options = {
      expiresIn: config.jwt.accessExpiration,
    } as SignOptions;
    
    return jwt.sign(payload, secret, options);
  }
  
  private generateRefreshToken(userId: string): string {
    const payload = { userId };
    const secret = config.jwt.secret as Secret;
    const options = {
      expiresIn: config.jwt.refreshExpiration,
    } as SignOptions;
    
    return jwt.sign(payload, secret, options);
  }
  
  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}