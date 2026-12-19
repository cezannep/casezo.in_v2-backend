import { InjectModel } from '@nestjs/mongoose';
import { UserRole } from '../enums/user-role.enum.js';
import { IUserRepository } from '../interface/IUserRepository.js';
import { User, UserDocument } from '../schema/user.schema.js';
import { Model } from 'mongoose';
import { Injectable } from '@nestjs/common';

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(
    @InjectModel(User.name)
    private readonly _userModel: Model<UserDocument>,
  ) {}

  async create(data: Partial<User>): Promise<UserDocument> {
    return this._userModel.create(data);
  }

  async findAll(): Promise<UserDocument[]> {
    return this._userModel.find().sort({ createdAt: -1 }).exec();
  }

  async findByRole(role: UserRole): Promise<UserDocument[]> {
    return this._userModel
      .find({ role, deletedAt: null })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this._userModel.findOne({ email }).select('+password').exec();
  }

  async findByGoogleId(googleId: string): Promise<UserDocument | null> {
    return this._userModel.findOne({ googleId }).select('+password').exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this._userModel.findById(id).select('+password +refreshToken').exec();
  }

  async updateOne(
    id: string,
    data: Partial<User>,
  ): Promise<UserDocument | null> {
    return this._userModel.findByIdAndUpdate(id, data, {
      returnDocument: 'after',
      runValidators: true,
    })
    .select('+refreshToken')
    .exec();
  }
  async deleteById(id: string): Promise<UserDocument | null> {
    return this._userModel.findByIdAndDelete(id);
  }
}
