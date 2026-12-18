import { Injectable } from '@nestjs/common';
import { UserDocument } from '../schema/user.schema.js';

@Injectable()
export class UserLoginMapper {
  toResponse(user: UserDocument) {
    return {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
    };
  }
}
