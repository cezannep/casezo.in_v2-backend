import { InjectModel } from '@nestjs/mongoose';
import { IAdvocateRepository } from '../interface/IAdvocateRepository.js';
import { Advocate, AdvocateDocument } from '../schema/advocate.schema.js';
import { Model } from 'mongoose';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AdvocateRepository implements IAdvocateRepository {
  constructor(
    @InjectModel(Advocate.name)
    private readonly _advocateModel: Model<AdvocateDocument>,
  ) { }

  create(data: Partial<Advocate>): Promise<AdvocateDocument> {
    return this._advocateModel.create(data);
  }

  findAll(): Promise<AdvocateDocument[]> {
    return this._advocateModel
      .find()
      .populate('userId', 'fullName email phone profilePicture status createdAt')
      .sort({ createdAt: -1 })
      .exec();
  }

  findById(id: string): Promise<AdvocateDocument | null> {
    return this._advocateModel
      .findById(id)
      .populate('userId', 'fullName email phone profilePicture')
      .exec();
  }

  updateOne(
    id: string,
    data: Partial<AdvocateDocument>,
  ): Promise<AdvocateDocument | null> {
    return this._advocateModel.findByIdAndUpdate(id, data, {
      returnDocument: 'after',
      runValidators: true,
    })
      .select('+refreshToken')
      .exec();
  }

  async findByEmail(email: string): Promise<AdvocateDocument | null> {
    return this._advocateModel.findOne({ email }).populate('userId', 'password').select('+userId.password').exec();
  }

  findByEnrollmentNumber(
    enrollmentNumber: string,
  ): Promise<AdvocateDocument | null> {
    return this._advocateModel.findOne({ enrollmentNumber }).exec();
  }

  deleteById(id: string): Promise<AdvocateDocument | null> {
    return this._advocateModel.findByIdAndDelete(id);
  }
}
