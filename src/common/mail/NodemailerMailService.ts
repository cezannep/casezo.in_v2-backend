import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';
import type { IMailService } from './IMailService.js';

@Injectable()
export class NodemailerMailService implements IMailService {
  private readonly _logger = new Logger(NodemailerMailService.name);
  private _transporter: Transporter | null = null;

  constructor(private readonly _configService: ConfigService) { }

  private getTransporter(): { transporter: Transporter; from: string } {
    const host = this._configService.get<string>('SMTP_HOST');
    const port = Number(this._configService.get<string>('SMTP_PORT') ?? 587);
    const secure =
      this._configService.get<string>('SMTP_SECURE')?.toLowerCase() === 'true';
    const user = this._configService.get<string>('SMTP_USER');
    const pass = this._configService.get<string>('SMTP_PASS');
    const from =
      this._configService.get<string>('MAIL_FROM') ||
      (user ? `Casezo <${user}>` : '');

    if (!host || !user || !pass || !from) {
      throw new InternalServerErrorException(
        'SMTP mail service is not configured',
      );
    }

    if (!this._transporter) {
      this._transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
      });
    }

    return { transporter: this._transporter, from };
  }

  async sendPasswordResetOtp(email: string, otp: string): Promise<void> {
    const { transporter, from } = this.getTransporter();

    try {
      await transporter.sendMail({
        from,
        to: email,
        subject: 'Your Casezo Password Reset OTP',
        text: `Your Casezo password reset OTP is ${otp}. It expires in 10 minutes. If you did not request this, you can safely ignore this email.`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 8px;">
            <h2 style="margin: 0 0 12px; font-size: 24px;">
              casezo<span style="color: #A78344;">.in</span>
            </h2>
            <p style="margin: 0 0 16px; color: #374151; font-size: 14px;">
              Use the following 4-digit OTP to reset your password:
            </p>
            <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; text-align: center; padding: 16px; background: #f5f5f5; border-radius: 6px; margin-bottom: 16px;">
              ${otp}
            </div>
            <p style="margin: 0; color: #6b7280; font-size: 12px;">
              This OTP expires in 10 minutes. If you did not request a password reset, you can safely ignore this email.
            </p>
          </div>
        `,
      });
    } catch (error) {
      this._logger.error(
        `Failed to send password reset OTP to ${email}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw new InternalServerErrorException('Failed to send OTP email');
    }
  }
}
