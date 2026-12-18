import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { UserRole } from '../../user/enums/user-role.enum.js';
import { JwtPayload } from '../../auth/services/token.service.js';

@Injectable()
export class AdminRoleGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ user?: JwtPayload }>();

    if (!request.user || request.user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Admin privileges required');
    }

    return true;
  }
}
