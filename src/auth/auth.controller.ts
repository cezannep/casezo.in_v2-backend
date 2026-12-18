import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { VerifyOtpDto } from './dto/verify-otp.dto.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly _authService: AuthService) { }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async ForgotPasswordController(@Body() data: ForgotPasswordDto) {
    return await this._authService.ForgotPasswordService(data);
  }

  @Get('me')
  @HttpCode(HttpStatus.OK)
  async GetMe(){
    
  }

  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  async VerifyOtpController(@Body() data: VerifyOtpDto) {
    return await this._authService.VerifyOtpService(data);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async ResetPasswordController(@Body() data: ResetPasswordDto) {
    return await this._authService.ResetPasswordService(data);
  }
}
