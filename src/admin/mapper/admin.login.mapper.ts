import { Injectable } from '@nestjs/common';
import { UserDocument } from '../../user/schema/user.schema.js';

@Injectable()
export class AdminLoginMapper {
  toResponse(user: UserDocument) {
    return {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    };
  }
}
