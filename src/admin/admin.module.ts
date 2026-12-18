import { Module } from '@nestjs/common';
import { AdvocateModule } from '../advocate/advocate.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { UserModule } from '../user/user.module.js';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';
import { AdminRoleGuard } from './guards/admin-role.guard.js';
import { AdminAdvocateListMapper } from './mapper/admin.advocateList.mapper.js';
import { AdminLoginMapper } from './mapper/admin.login.mapper.js';
import { AdminUserListMapper } from './mapper/admin.userList.mapper.js';
import { AdminUserStatusMapper } from './mapper/admin.userStatus.mapper.js';

@Module({
  imports: [UserModule, AdvocateModule, AuthModule],
  controllers: [AdminController],
  providers: [
    AdminService,
    AdminLoginMapper,
    AdminUserStatusMapper,
    AdminUserListMapper,
    AdminAdvocateListMapper,
    AdminRoleGuard,
  ],
})
export class AdminModule {}
