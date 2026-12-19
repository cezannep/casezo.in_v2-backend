import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { VerifyOtpDto } from './dto/verify-otp.dto.js';
import { AuthService } from './auth.service.js';

const GOOGLE_OAUTH_STATE_COOKIE = 'google_oauth_state';
const KNOWN_GOOGLE_ERRORS = new Set([
  'account_blocked',
  'email_unverified',
  'invalid_role',
  'google_auth_failed',
]);

@Controller('auth')
export class AuthController {
  constructor(
    private readonly _authService: AuthService,
    private readonly _configService: ConfigService,
  ) { }

  @Get('google')
  googleAuth(@Res() res: Response) {
    const state = crypto.randomUUID();
    const isProduction = this._configService.get('NODE_ENV') === 'production';

    res.cookie(GOOGLE_OAUTH_STATE_COOKIE, state, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      maxAge: 5 * 60 * 1000,
    });

    const authUrl = this._authService.getGoogleAuthUrl(state);
    return res.redirect(authUrl);
  }

  @Get('google/callback')
  async googleAuthCallback(
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Query('error') oauthError: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const frontendUrl =
      this._configService.get<string>('FRONTEND_URL') ||
      'http://localhost:3000';
    const isProduction = this._configService.get('NODE_ENV') === 'production';
    const storedState = req.cookies?.[GOOGLE_OAUTH_STATE_COOKIE];

    res.clearCookie(GOOGLE_OAUTH_STATE_COOKIE, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
    });

    if (oauthError || !code || !state || !storedState || state !== storedState) {
      return res.redirect(`${frontendUrl}/user-login?error=google_auth_failed`);
    }

    try {
      const { accessToken } = await this._authService.handleGoogleCallback(code);

      res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        maxAge: 7 * 60 * 1000,
      });

      return res.redirect(`${frontendUrl}/user/dashboard`);
    } catch (error) {
      const errorCode =
        error instanceof UnauthorizedException &&
        KNOWN_GOOGLE_ERRORS.has(error.message)
          ? error.message
          : 'google_auth_failed';
      return res.redirect(`${frontendUrl}/user-login?error=${errorCode}`);
    }
  }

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
