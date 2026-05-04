import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../types';
import { AuthService } from './auth.service';
import { asyncHandler } from '../../utils/asyncHandler';

const authService = new AuthService();

export class AuthController {
  register = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await authService.register(req.body);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: result,
    });
  });
  
  login = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  });
  
  refreshToken = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { refreshToken } = req.body;
    const result = await authService.refreshToken(refreshToken);
    
    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: result,
    });
  });
  
  logout = asyncHandler(async (req: AuthRequest, res: Response) => {
    await authService.logout(req.user!.id);
    
    res.status(200).json({
      success: true,
      message: 'Logout successful',
    });
  });
  
  forgotPassword = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { email } = req.body;
    const result = await authService.forgotPassword(email);
    
    res.status(200).json({
      success: true,
      message: 'OTP sent to email (in development, OTP is returned in response)',
      data: result,
    });
  });
  
  verifyOtp = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { email, otp_code } = req.body;
    const result = await authService.verifyOtp(email, otp_code);
    
    res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      data: result,
    });
  });
  
  resetPassword = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { email, otp_code, new_password } = req.body;
    const result = await authService.resetPassword(email, otp_code, new_password);
    
    res.status(200).json({
      success: true,
      message: 'Password reset successfully',
      data: result,
    });
  });
}