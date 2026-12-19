import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AccessTokenGuard } from '../auth/guards/access-token.guard.js';
import { JwtPayload } from '../auth/services/token.service.js';
import { AdminService } from './admin.service.js';
import { AdminLoginDto } from './dto/adminLogin.dto.js';
import { AdminRoleGuard } from './guards/admin-role.guard.js';
import { type AuthenticatedRequest } from './interface/userlogout.interface.js';

@Controller('admin')
export class AdminController {
  constructor(private readonly _adminService: AdminService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async AdminLoginController(
    @Body() data: AdminLoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { accessToken, ...response } =
      await this._adminService.AdminLoginService(data);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 7 * 60 * 1000,
    });

    return response;
  }

  @Post('logout')
  @UseGuards(AccessTokenGuard, AdminRoleGuard)
  @HttpCode(HttpStatus.OK)
  async AdminLogoutController(
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    const response = await this._adminService.AdminLogoutService(req.user.email);

    res.clearCookie('accessToken', {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/',
    });

    return response;
  }

  @Get('users')
  @UseGuards(AccessTokenGuard, AdminRoleGuard)
  @HttpCode(HttpStatus.OK)
  async ListUsersController() {
    return await this._adminService.ListUsersService();
  }

  @Get('advocates')
  @UseGuards(AccessTokenGuard, AdminRoleGuard)
  @HttpCode(HttpStatus.OK)
  async ListAdvocatesController() {
    return await this._adminService.ListAdvocatesService();
  }

  @Patch('users/:id/block')
  @UseGuards(AccessTokenGuard, AdminRoleGuard)
  @HttpCode(HttpStatus.OK)
  async BlockUserController(@Param('id') id: string) {
    return await this._adminService.BlockUserService(id);
  }

  @Patch('users/:id/unblock')
  @UseGuards(AccessTokenGuard, AdminRoleGuard)
  @HttpCode(HttpStatus.OK)
  async UnblockUserController(@Param('id') id: string) {
    return await this._adminService.UnblockUserService(id);
  }
}
