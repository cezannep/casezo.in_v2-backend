import { Injectable } from '@nestjs/common';
import { AdvocateDocument } from '../schema/advocate.schema.js';
import { UserDocument } from '../../user/schema/user.schema.js';

@Injectable()
export class AdvocateLoginMapper {
  toResponse(user: UserDocument) {
    return {
      id: user._id.toString(),
      fullName: user.fullName,
      role: user.role,
    };
  }
}
