import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import type { IHasher } from '../common/hasher/IHasher.js';
import { HASHERTOKEN } from '../common/hasher/Hasher.js';
import type { IMailService } from '../common/mail/IMailService.js';
import { MAIL_SERVICE_TOKEN } from '../common/mail/MailService.js';
import { AuthProvider } from '../user/enums/auth-provider.enum.js';
import { UserStatus } from '../user/enums/user-status.enum.js';
import type { IUserRepository } from '../user/interface/IUserRepository.js';
import { USER_REPOSITORY } from '../user/token/userRepoToken.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { VerifyOtpDto } from './dto/verify-otp.dto.js';
import { OtpPurpose } from './enums/otp-purpose.enum.js';
import type { IOtpRepository } from './interface/IOtpRepository.js';
import { OTP_REPOSITORY } from './token/otpRepoToken.js';

const OTP_EXPIRY_MS = 10 * 60 * 1000;
const RESET_TOKEN_EXPIRY_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

@Injectable()
export class AuthService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly _userRepository: IUserRepository,
    @Inject(OTP_REPOSITORY)
    private readonly _otpRepository: IOtpRepository,
    @Inject(HASHERTOKEN)
    private readonly _passwordHasher: IHasher,
    @Inject(MAIL_SERVICE_TOKEN)
    private readonly _mailService: IMailService,
  ) { }

  async ForgotPasswordService(data: ForgotPasswordDto) {
    const email = data.email.trim().toLowerCase();
    const user = await this._userRepository.findByEmail(email);

    if (
      user &&
      user.status === UserStatus.ACTIVE &&
      user.authProvider === AuthProvider.LOCAL
    ) {
      const otp = String(Math.floor(1000 + Math.random() * 9000));
      const otpHash = await this._passwordHasher.hash(otp);

      await this._otpRepository.upsertOtp(email, OtpPurpose.FORGOT_PASSWORD, {
        otpHash,
        expiresAt: new Date(Date.now() + OTP_EXPIRY_MS),
      });

      await this._mailService.sendPasswordResetOtp(email, otp);
    }

    return {
      message: 'If an account with that email exists, an OTP has been sent.',
    };
  }

  async VerifyOtpService(data: VerifyOtpDto) {
    const email = data.email.trim().toLowerCase();
    const otpRecord = await this._otpRepository.findByEmailAndPurpose(
      email,
      OtpPurpose.FORGOT_PASSWORD,
    );

    if (!otpRecord || otpRecord.isVerified) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    if (otpRecord.expiresAt <= new Date()) {
      await this._otpRepository.deleteByEmailAndPurpose(
        email,
        OtpPurpose.FORGOT_PASSWORD,
      );
      throw new BadRequestException('OTP has expired');
    }

    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
      throw new BadRequestException(
        'Too many failed OTP attempts. Please request a new OTP.',
      );
    }

    const isOtpValid = await this._passwordHasher.compare(
      data.otp,
      otpRecord.otpHash,
    );

    if (!isOtpValid) {
      await this._otpRepository.incrementAttempts(String(otpRecord._id));
      throw new BadRequestException('Invalid OTP');
    }

    const resetToken = crypto.randomUUID();
    const resetTokenHash = await this._passwordHasher.hash(resetToken);
    const resetTokenExpiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_MS);

    await this._otpRepository.updateById(String(otpRecord._id), {
      isVerified: true,
      resetTokenHash,
      resetTokenExpiresAt,
      expiresAt: resetTokenExpiresAt,
    });

    return {
      message: 'OTP verified successfully',
      resetToken,
    };
  }

  async ResetPasswordService(data: ResetPasswordDto) {
    const email = data.email.trim().toLowerCase();

    if (data.newPassword !== data.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const otpRecord = await this._otpRepository.findByEmailAndPurpose(
      email,
      OtpPurpose.FORGOT_PASSWORD,
    );

    if (
      !otpRecord ||
      !otpRecord.isVerified ||
      !otpRecord.resetTokenHash ||
      !otpRecord.resetTokenExpiresAt ||
      otpRecord.resetTokenExpiresAt <= new Date()
    ) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const isResetTokenValid = await this._passwordHasher.compare(
      data.resetToken,
      otpRecord.resetTokenHash,
    );

    if (!isResetTokenValid) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const user = await this._userRepository.findByEmail(email);

    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new BadRequestException('User not found');
    }

    const hashedPassword = await this._passwordHasher.hash(data.newPassword);

    await this._userRepository.updateOne(String(user._id), {
      password: hashedPassword,
      refreshToken: null,
      tokenVersion: user.tokenVersion + 1,
    });

    await this._otpRepository.deleteByEmailAndPurpose(
      email,
      OtpPurpose.FORGOT_PASSWORD,
    );

    return {
      message: 'Password reset successfully',
    };
  }
}
