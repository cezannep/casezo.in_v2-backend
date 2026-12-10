import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { UserRole } from "../enums/user-role.enum.js";
import { UserStatus } from "../enums/user-status.enum.js";
import { AuthProvider } from "../enums/auth-provider.enum.js";

@Schema({ timestamps: true })
export class User {
    @Prop({ required: true, trim: true })
    fullName: string;

    @Prop({ required: true, unique: true, lowercase: true, trim: true })
    email: string;

    @Prop({ select: false })
    password: string;

    @Prop()
    phone: string;

    @Prop()
    profilePicture: string

    @Prop({
        type: String,
        enum: UserRole,
        default: UserRole.USER,
        required: true,
    })
    role: UserRole;

    @Prop({
        type: String,
        enum: UserStatus,
        default: UserStatus.ACTIVE,
    })
    status: UserStatus;

    @Prop({ default: null, select: false })
    refreshToken: string;

    @Prop({ default: false })
    isEmailVerified: boolean;

    @Prop({ default: false })
    isPhoneVerified: boolean;

    @Prop({ default: null })
    googleId: string;

    @Prop({
        type: String,
        enum: AuthProvider,
        default: AuthProvider.LOCAL,
        required: true,
    })
    authProvider: AuthProvider;

    @Prop({})
    lastLogin: Date;

    @Prop({ type: Date, default: null })
    deletedAt: Date | null;


}

export type UserDocument = HydratedDocument<User>

export const UserSchema = SchemaFactory.createForClass(User);