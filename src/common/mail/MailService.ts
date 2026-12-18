import { Injectable, Logger } from '@nestjs/common';
import type { IMailService } from './IMailService.js';

@Injectable()
export class ConsoleMailService implements IMailService {
  private readonly _logger = new Logger(ConsoleMailService.name);

  async sendPasswordResetOtp(email: string, otp: string): Promise<void> {
    this._logger.log(`Password reset OTP for ${email}: ${otp}`);
  }
}

export const MAIL_SERVICE_TOKEN = 'MAIL_SERVICE_TOKEN';
