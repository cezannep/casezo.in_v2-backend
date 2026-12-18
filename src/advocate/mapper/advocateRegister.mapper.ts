import { Injectable } from '@nestjs/common';
import { AdvocateDocument } from '../schema/advocate.schema.js';
import { UserDocument } from '../../user/schema/user.schema.js';

@Injectable()
export class AdvocateRegisterMapper {
  toResponse(user: UserDocument, advocate: AdvocateDocument) {
    return {
      id: user._id.toString(),
      advocateId: advocate._id.toString(),
      enrollmentNumber: advocate.enrollmentNumber,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      verificationStatus: advocate.status,
    };
  }
}
