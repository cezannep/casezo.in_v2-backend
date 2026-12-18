import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { VerificationStatus } from '../enums/advocate-verificationStatus.enum.js';

@Schema({ timestamps: true })
export class Advocate {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  userId: Types.ObjectId;

  @Prop({ required: true, unique: true, trim: true })
  enrollmentNumber: string;

  @Prop({ default: [] })
  specialization: string[];

  @Prop({ default: 0 })
  experience: number;

  @Prop({ default: [] })
  officeAddress?: string[];

  @Prop({ default: [] })
  languages: string[];

  @Prop({ trim: true })
  bio?: string;

  @Prop({
    type: String,
    enum: VerificationStatus,
    default: VerificationStatus.PENDING
  })
  status: VerificationStatus;

  @Prop({ default: 0 })
  consultationFee: number;

  @Prop({ default: [] })
  review: string[];

  @Prop({ default: true })
  isAvailable: boolean;
}

export type AdvocateDocument = HydratedDocument<Advocate>;

export const AdvocateSchema = SchemaFactory.createForClass(Advocate);
