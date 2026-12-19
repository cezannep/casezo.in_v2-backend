import { forwardRef, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { MAIL_SERVICE_TOKEN } from '../common/mail/MailService.js';
import { NodemailerMailService } from '../common/mail/NodemailerMailService.js';
import { UserModule } from '../user/user.module.js';
import { AuthController } from './auth.controller.js';
import { AccessTokenGuard } from './guards/access-token.guard.js';
import { OtpRepository } from './repository/OtpRepository.js';
import { Otp, OtpSchema } from './schema/otp.schema.js';
import { AuthService } from './auth.service.js';
import { TokenService } from './services/token.service.js';
import { OTP_REPOSITORY } from './token/otpRepoToken.js';

@Module({
  imports: [
    JwtModule.register({}),
    MongooseModule.forFeature([{ name: Otp.name, schema: OtpSchema }]),
    forwardRef(() => UserModule),
  ],
  controllers: [AuthController],
  providers: [
    TokenService,
    AccessTokenGuard,
    AuthService,
    {
      provide: OTP_REPOSITORY,
      useClass: OtpRepository,
    },
    {
      provide: MAIL_SERVICE_TOKEN,
      useClass: NodemailerMailService,
    },
  ],
  exports: [TokenService, AccessTokenGuard, AuthService],
})
export class AuthModule { }
