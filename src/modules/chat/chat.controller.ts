import { Response } from 'express';
import { AuthRequest } from '../../types';
import { ChatService } from './chat.service';
import { asyncHandler } from '../../utils/asyncHandler';

const chatService = new ChatService();

export class ChatController {
  createSession = asyncHandler(async (req: AuthRequest, res: Response) => {
    const session = await chatService.createSession(req.user!.id, req.body.title);
    
    res.status(201).json({
      success: true,
      message: 'Chat session created successfully',
      data: session,
    });
  });
  
  getSessions = asyncHandler(async (req: AuthRequest, res: Response) => {
    const sessions = await chatService.getSessions(req.user!.id);
    
    res.status(200).json({
      success: true,
      data: sessions,
    });
  });
  
  getSessionById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const session = await chatService.getSessionById(req.user!.id, req.params.id);
    
    res.status(200).json({
      success: true,
      data: session,
    });
  });
  
  getMessages = asyncHandler(async (req: AuthRequest, res: Response) => {
    const messages = await chatService.getMessages(req.user!.id, req.params.id);
    
    res.status(200).json({
      success: true,
      data: messages,
    });
  });
  
  sendMessage = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await chatService.sendMessage(
      req.user!.id,
      req.body.session_id,
      req.body.message
    );
    
    res.status(200).json({
      success: true,
      message: 'Message sent successfully',
      data: result,
    });
  });
  
  deleteSession = asyncHandler(async (req: AuthRequest, res: Response) => {
    await chatService.deleteSession(req.user!.id, req.params.id);
    
    res.status(200).json({
      success: true,
      message: 'Chat session deleted successfully',
    });
  });
}