import { query } from '../../db/client';
import { ApiError } from '../../utils/ApiError';

export class UsersService {
  async getProfile(userId: string) {
    const result = await query(
      `SELECT id, full_name, email, phone, address, email_verified, created_at, updated_at
       FROM users WHERE id = $1`,
      [userId]
    );
    
    if (result.rows.length === 0) {
      throw new ApiError(404, 'User not found');
    }
    
    return result.rows[0];
  }
  
  async updateProfile(userId: string, data: {
    full_name?: string;
    phone?: string;
    address?: string;
  }) {
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;
    
    if (data.full_name !== undefined) {
      updates.push(`full_name = $${paramIndex++}`);
      values.push(data.full_name);
    }
    
    if (data.phone !== undefined) {
      updates.push(`phone = $${paramIndex++}`);
      values.push(data.phone);
    }
    
    if (data.address !== undefined) {
      updates.push(`address = $${paramIndex++}`);
      values.push(data.address);
    }
    
    updates.push(`updated_at = NOW()`);
    values.push(userId);
    
    const result = await query(
      `UPDATE users SET ${updates.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING id, full_name, email, phone, address, email_verified, created_at, updated_at`,
      values
    );
    
    return result.rows[0];
  }
}