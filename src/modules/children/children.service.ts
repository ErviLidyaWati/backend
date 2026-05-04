import { query, getClient } from '../../db/client';
import { ApiError } from '../../utils/ApiError';
import { Child } from '../../types';

export class ChildrenService {
  async create(userId: string, data: {
    name: string;
    gender: 'male' | 'female';
    date_of_birth: string;
    birth_weight?: number;
    birth_length?: number;
  }): Promise<Child> {
    const result = await query(
      `INSERT INTO children (user_id, name, gender, date_of_birth, birth_weight, birth_length)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [userId, data.name, data.gender, data.date_of_birth, data.birth_weight || null, data.birth_length || null]
    );
    
    return result.rows[0];
  }
  
  async getAll(userId: string): Promise<Child[]> {
    const result = await query(
      'SELECT * FROM children WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    
    return result.rows;
  }
  
  async getById(userId: string, childId: string): Promise<Child> {
    const result = await query(
      'SELECT * FROM children WHERE id = $1 AND user_id = $2',
      [childId, userId]
    );
    
    if (result.rows.length === 0) {
      throw new ApiError(404, 'Child not found');
    }
    
    return result.rows[0];
  }
  
  async update(userId: string, childId: string, data: Partial<{
    name: string;
    gender: 'male' | 'female';
    date_of_birth: string;
    birth_weight: number;
    birth_length: number;
  }>): Promise<Child> {
    await this.getById(userId, childId);
    
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;
    
    if (data.name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(data.name);
    }
    
    if (data.gender !== undefined) {
      updates.push(`gender = $${paramIndex++}`);
      values.push(data.gender);
    }
    
    if (data.date_of_birth !== undefined) {
      updates.push(`date_of_birth = $${paramIndex++}`);
      values.push(data.date_of_birth);
    }
    
    if (data.birth_weight !== undefined) {
      updates.push(`birth_weight = $${paramIndex++}`);
      values.push(data.birth_weight);
    }
    
    if (data.birth_length !== undefined) {
      updates.push(`birth_length = $${paramIndex++}`);
      values.push(data.birth_length);
    }
    
    updates.push(`updated_at = NOW()`);
    values.push(childId, userId);
    
    const result = await query(
      `UPDATE children SET ${updates.join(', ')}
       WHERE id = $${paramIndex++} AND user_id = $${paramIndex}
       RETURNING *`,
      values
    );
    
    return result.rows[0];
  }
  
  async delete(userId: string, childId: string): Promise<void> {
    await this.getById(userId, childId);
    
    await query('DELETE FROM children WHERE id = $1 AND user_id = $2', [childId, userId]);
  }
}