import { Response } from 'express';
import { AuthRequest } from '../../types';
import { ChildrenService } from './children.service';
import { asyncHandler } from '../../utils/asyncHandler';

const childrenService = new ChildrenService();

export class ChildrenController {
  create = asyncHandler(async (req: AuthRequest, res: Response) => {
    const child = await childrenService.create(req.user!.id, req.body);
    
    res.status(201).json({
      success: true,
      message: 'Child created successfully',
      data: child,
    });
  });
  
  getAll = asyncHandler(async (req: AuthRequest, res: Response) => {
    const children = await childrenService.getAll(req.user!.id);
    
    res.status(200).json({
      success: true,
      data: children,
    });
  });
  
  getById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const child = await childrenService.getById(req.user!.id, req.params.id);
    
    res.status(200).json({
      success: true,
      data: child,
    });
  });
  
  update = asyncHandler(async (req: AuthRequest, res: Response) => {
    const child = await childrenService.update(req.user!.id, req.params.id, req.body);
    
    res.status(200).json({
      success: true,
      message: 'Child updated successfully',
      data: child,
    });
  });
  
  delete = asyncHandler(async (req: AuthRequest, res: Response) => {
    await childrenService.delete(req.user!.id, req.params.id);
    
    res.status(200).json({
      success: true,
      message: 'Child deleted successfully',
    });
  });
}