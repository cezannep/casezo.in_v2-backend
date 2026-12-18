import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UseGuards } from '@nestjs/common';
import { UserRegisterDto } from './dto/userSignup.dto.js';
import { UserService } from './user.service.js';
import { UserLoginDto } from './dto/userLogin.dto.js';
import type { Response, Request } from 'express';
import { AccessTokenGuard } from '../auth/guards/access-token.guard.js';
import { JwtPayload } from '../auth/services/token.service.js';

@Controller('user')
export class UserController {
  constructor(private readonly _userService: UserService) { }

  @Post('register')
  async UserSignUpController(@Body() data: UserRegisterDto) {
    return await this._userService.UserSignUpService(data);
  }


  @Post('login')
  @HttpCode(HttpStatus.OK)
  async UserLoginController(
    @Body() data: UserLoginDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const { accessToken, ...responce } = await this._userService.UserLoginService(data);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 7 * 60 * 1000,
    })

    return responce
  }

  @Post('logout')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.OK)
  async UserLogoutController1(
    @Req() req: Request & { user: JwtPayload },
    @Res({ passthrough: true }) res: Response,
  ) {
    const response = await this._userService.UserLogoutService(
      req.user.email,
    );

    res.clearCookie('accessToken', {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/',
    });

    return response;
  }
}