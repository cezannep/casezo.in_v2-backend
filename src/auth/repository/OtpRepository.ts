import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { OtpPurpose } from '../enums/otp-purpose.enum.js';
import type { IOtpRepository } from '../interface/IOtpRepository.js';
import { Otp, OtpDocument } from '../schema/otp.schema.js';

@Injectable()
export class OtpRepository implements IOtpRepository {
  constructor(
    @InjectModel(Otp.name)
    private readonly _otpModel: Model<OtpDocument>,
  ) {}

  async upsertOtp(
    email: string,
    purpose: OtpPurpose,
    data: Partial<Otp>,
  ): Promise<OtpDocument> {
    return this._otpModel
      .findOneAndUpdate(
        { email, purpose },
        {
          $set: {
            ...data,
            email,
            purpose,
            attempts: 0,
            isVerified: false,
            resetTokenHash: null,
            resetTokenExpiresAt: null,
          },
        },
        {
          upsert: true,
          returnDocument: 'after',
          runValidators: true,
        },
      )
      .exec();
  }

  async findByEmailAndPurpose(
    email: string,
    purpose: OtpPurpose,
  ): Promise<OtpDocument | null> {
    return this._otpModel.findOne({ email, purpose }).exec();
  }

  async updateById(
    id: string,
    data: Partial<Otp>,
  ): Promise<OtpDocument | null> {
    return this._otpModel
      .findByIdAndUpdate(id, { $set: data }, { returnDocument: 'after' })
      .exec();
  }

  async incrementAttempts(id: string): Promise<OtpDocument | null> {
    return this._otpModel
      .findByIdAndUpdate(
        id,
        { $inc: { attempts: 1 } },
        { returnDocument: 'after' },
      )
      .exec();
  }

  async deleteByEmailAndPurpose(
    email: string,
    purpose: OtpPurpose,
  ): Promise<void> {
    await this._otpModel.deleteOne({ email, purpose }).exec();
  }
}
