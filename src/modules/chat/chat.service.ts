import { query, getClient } from '../../db/client';
import { ApiError } from '../../utils/ApiError';
import { ChatSession, ChatMessage } from '../../types';
import { AIService } from './ai.service';

const aiService = new AIService();

export class ChatService {
  async createSession(userId: string, title?: string): Promise<ChatSession> {
    const result = await query(
      `INSERT INTO chat_sessions (user_id, title)
       VALUES ($1, $2)
       RETURNING *`,
      [userId, title || 'New Conversation']
    );
    
    return result.rows[0];
  }
  
  async getSessions(userId: string): Promise<ChatSession[]> {
    const result = await query(
      'SELECT * FROM chat_sessions WHERE user_id = $1 ORDER BY updated_at DESC',
      [userId]
    );
    
    return result.rows;
  }
  
  async getSessionById(userId: string, sessionId: string): Promise<ChatSession> {
    const result = await query(
      'SELECT * FROM chat_sessions WHERE id = $1 AND user_id = $2',
      [sessionId, userId]
    );
    
    if (result.rows.length === 0) {
      throw new ApiError(404, 'Chat session not found');
    }
    
    return result.rows[0];
  }
  
  async getMessages(userId: string, sessionId: string): Promise<ChatMessage[]> {
    await this.getSessionById(userId, sessionId);
    
    const result = await query(
      'SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC',
      [sessionId]
    );
    
    return result.rows;
  }
  
  async sendMessage(userId: string, sessionId: string | undefined, message: string) {
    const client = await getClient();
    
    try {
      await client.query('BEGIN');
      
      let actualSessionId = sessionId;
      
      if (!sessionId) {
        const sessionResult = await client.query(
          `INSERT INTO chat_sessions (user_id, title)
           VALUES ($1, $2)
           RETURNING id`,
          [userId, 'New Conversation']
        );
        actualSessionId = sessionResult.rows[0].id;
      } else {
        const sessionCheck = await client.query(
          'SELECT id FROM chat_sessions WHERE id = $1 AND user_id = $2',
          [sessionId, userId]
        );
        
        if (sessionCheck.rows.length === 0) {
          throw new ApiError(404, 'Chat session not found');
        }
      }
      
      const userMessageResult = await client.query(
        `INSERT INTO chat_messages (session_id, role, content)
         VALUES ($1, 'user', $2)
         RETURNING *`,
        [actualSessionId, message]
      );
      
      const conversationHistory = await client.query(
        `SELECT role, content FROM chat_messages
         WHERE session_id = $1 AND id < $2
         ORDER BY created_at DESC
         LIMIT 10`,
        [actualSessionId, userMessageResult.rows[0].id]
      );
      
      const history = conversationHistory.rows.reverse();
      
      const aiResponse = await aiService.generateResponse(userId, message, history);
      
      const assistantMessageResult = await client.query(
        `INSERT INTO chat_messages (session_id, role, content)
         VALUES ($1, 'assistant', $2)
         RETURNING *`,
        [actualSessionId, aiResponse]
      );
      
      await client.query(
        'UPDATE chat_sessions SET updated_at = NOW() WHERE id = $1',
        [actualSessionId]
      );
      
      await client.query('COMMIT');
      
      return {
        session_id: actualSessionId,
        user_message: userMessageResult.rows[0],
        assistant_message: assistantMessageResult.rows[0],
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
  
  async deleteSession(userId: string, sessionId: string): Promise<void> {
    await this.getSessionById(userId, sessionId);
    
    await query('DELETE FROM chat_sessions WHERE id = $1 AND user_id = $2', [sessionId, userId]);
  }
}