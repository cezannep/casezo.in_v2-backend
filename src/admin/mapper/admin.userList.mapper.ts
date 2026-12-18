import { Injectable } from '@nestjs/common';
import { UserDocument } from '../../user/schema/user.schema.js';

@Injectable()
export class AdminUserListMapper {
  toResponse(user: UserDocument) {
    return {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      phone: user.phone ?? '',
      role: user.role,
      status: user.status,
      createdAt: user.get('createdAt') as Date | undefined,
    };
  }
}
