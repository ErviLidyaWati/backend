import { Response } from 'express';
import { AuthRequest } from '../../types';
import { UsersService } from './users.service';
import { asyncHandler } from '../../utils/asyncHandler';

const usersService = new UsersService();

export class UsersController {
  getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await usersService.getProfile(req.user!.id);
    
    res.status(200).json({
      success: true,
      data: user,
    });
  });
  
  updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await usersService.updateProfile(req.user!.id, req.body);
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user,
    });
  });
}