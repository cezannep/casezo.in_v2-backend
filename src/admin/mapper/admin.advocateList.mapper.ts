import { Injectable } from '@nestjs/common';
import { UserStatus } from '../../user/enums/user-status.enum.js';
import type { UserDocument } from '../../user/schema/user.schema.js';
import type { AdvocateDocument } from '../../advocate/schema/advocate.schema.js';

@Injectable()
export class AdminAdvocateListMapper {
  toResponse(advocate: AdvocateDocument) {
    const populatedUser =
      advocate.userId &&
      typeof advocate.userId === 'object' &&
      'fullName' in advocate.userId
        ? (advocate.userId as unknown as UserDocument)
        : null;

    return {
      id: advocate._id.toString(),
      userId: populatedUser
        ? populatedUser._id.toString()
        : String(advocate.userId),
      fullName: populatedUser?.fullName ?? '',
      email: populatedUser?.email ?? '',
      phone: populatedUser?.phone ?? '',
      enrollmentNumber: advocate.enrollmentNumber,
      specialization: advocate.specialization ?? [],
      experience: advocate.experience ?? 0,
      verificationStatus: advocate.status,
      accountStatus: populatedUser?.status ?? UserStatus.ACTIVE,
      isAvailable: advocate.isAvailable,
      createdAt: advocate.get('createdAt') as Date | undefined,
    };
  }
}
