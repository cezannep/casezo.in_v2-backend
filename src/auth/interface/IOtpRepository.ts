import { OtpPurpose } from '../enums/otp-purpose.enum.js';
import { Otp, OtpDocument } from '../schema/otp.schema.js';

export interface IOtpRepository {
  upsertOtp(
    email: string,
    purpose: OtpPurpose,
    data: Partial<Otp>,
  ): Promise<OtpDocument>;

  findByEmailAndPurpose(
    email: string,
    purpose: OtpPurpose,
  ): Promise<OtpDocument | null>;

  updateById(id: string, data: Partial<Otp>): Promise<OtpDocument | null>;

  incrementAttempts(id: string): Promise<OtpDocument | null>;

  deleteByEmailAndPurpose(email: string, purpose: OtpPurpose): Promise<void>;
}
