import { Response } from 'express';
import { AuthRequest } from '../../types';
import { GrowthService } from './growth.service';
import { asyncHandler } from '../../utils/asyncHandler';

const growthService = new GrowthService();

export class GrowthController {
  createEntry = asyncHandler(async (req: AuthRequest, res: Response) => {
    const entry = await growthService.createEntry(req.user!.id, req.body);
    
    res.status(201).json({
      success: true,
      message: 'Growth entry created successfully',
      data: entry,
    });
  });
  
  getHistory = asyncHandler(async (req: AuthRequest, res: Response) => {
    const history = await growthService.getHistory(req.user!.id, req.params.childId);
    
    res.status(200).json({
      success: true,
      data: history,
    });
  });
  
  getById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const entry = await growthService.getById(req.user!.id, req.params.id);
    
    res.status(200).json({
      success: true,
      data: entry,
    });
  });
  
  update = asyncHandler(async (req: AuthRequest, res: Response) => {
    const entry = await growthService.update(req.user!.id, req.params.id, req.body);
    
    res.status(200).json({
      success: true,
      message: 'Growth entry updated successfully',
      data: entry,
    });
  });
  
  delete = asyncHandler(async (req: AuthRequest, res: Response) => {
    await growthService.delete(req.user!.id, req.params.id);
    
    res.status(200).json({
      success: true,
      message: 'Growth entry deleted successfully',
    });
  });
  
  getChartData = asyncHandler(async (req: AuthRequest, res: Response) => {
    const chartData = await growthService.getChartData(req.user!.id, req.params.childId);
    
    res.status(200).json({
      success: true,
      data: chartData,
    });
  });
}