import { Body, Controller, HttpCode, HttpStatus, Post, Res } from '@nestjs/common';
import { AdvocateService } from './advocate.service.js';
import { AdvocateRegisterDto } from './dto/advocate-register.dto.js';
import { type Response } from 'express';

@Controller('advocate')
export class AdvocateController {
  constructor(private readonly _advocateService: AdvocateService) { }

  @Post('register')
  async AdvocateRegisterController(@Body() data: AdvocateRegisterDto) {
    return this._advocateService.advocateSignUpService(data);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async AdvocateLoginController(
    @Body() data: any,
    @Res({ passthrough: true }) res: Response
  ) {
    
    const { accessToken, ...responce } = await this._advocateService.advocateLoginService(data);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 7 * 60 * 1000,
    })

    return responce
  }

}
