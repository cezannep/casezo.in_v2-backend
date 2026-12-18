import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { OtpPurpose } from '../enums/otp-purpose.enum.js';

@Schema({ timestamps: true })
export class Otp {
  @Prop({ required: true, lowercase: true, trim: true, index: true })
  email: string;

  @Prop({ required: true })
  otpHash: string;

  @Prop({
    type: String,
    enum: OtpPurpose,
    required: true,
  })
  purpose: OtpPurpose;

  @Prop({ type: Number, default: 0 })
  attempts: number;

  @Prop({ type: Boolean, default: false })
  isVerified: boolean;

  @Prop({ type: String, default: null })
  resetTokenHash: string | null;

  @Prop({ type: Date, default: null })
  resetTokenExpiresAt: Date | null;

  @Prop({ type: Date, required: true, expires: 0 })
  expiresAt: Date;
}

export type OtpDocument = HydratedDocument<Otp>;

export const OtpSchema = SchemaFactory.createForClass(Otp);
OtpSchema.index({ email: 1, purpose: 1 }, { unique: true });
