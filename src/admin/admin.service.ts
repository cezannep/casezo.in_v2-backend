import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { isValidObjectId } from 'mongoose';
import type { IUserRepository } from '../user/interface/IUserRepository.js';
import { USER_REPOSITORY } from '../user/token/userRepoToken.js';
import type { IAdvocateRepository } from '../advocate/interface/IAdvocateRepository.js';
import { ADVOCATE_REPOSITORY } from '../advocate/token/advocateRepoToken.js';
import type { IHasher } from '../common/hasher/IHasher.js';
import { HASHERTOKEN } from '../common/hasher/Hasher.js';
import { TokenService } from '../auth/services/token.service.js';
import { UserRole } from '../user/enums/user-role.enum.js';
import { UserStatus } from '../user/enums/user-status.enum.js';
import type { UserDocument } from '../user/schema/user.schema.js';
import { AdminLoginDto } from './dto/adminLogin.dto.js';
import { AdminAdvocateListMapper } from './mapper/admin.advocateList.mapper.js';
import { AdminLoginMapper } from './mapper/admin.login.mapper.js';
import { AdminUserListMapper } from './mapper/admin.userList.mapper.js';
import { AdminUserStatusMapper } from './mapper/admin.userStatus.mapper.js';

@Injectable()
export class AdminService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly _userRepository: IUserRepository,
    @Inject(ADVOCATE_REPOSITORY)
    private readonly _advocateRepository: IAdvocateRepository,
    @Inject(HASHERTOKEN)
    private readonly _passwordHasher: IHasher,
    private readonly _tokenService: TokenService,
    private readonly _adminLoginMapper: AdminLoginMapper,
    private readonly _adminUserStatusMapper: AdminUserStatusMapper,
    private readonly _adminUserListMapper: AdminUserListMapper,
    private readonly _adminAdvocateListMapper: AdminAdvocateListMapper,
  ) {}

  async AdminLoginService(data: AdminLoginDto) {
    const { email, password } = data;
    const existingAdmin = await this._userRepository.findByEmail(email);

    if (!existingAdmin) {
      throw new BadRequestException('Admin not found');
    }

    if (existingAdmin.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Access denied: Admin privileges required');
    }

    if (existingAdmin.status !== UserStatus.ACTIVE) {
      throw new ForbiddenException('Admin account is not active');
    }

    const isPasswordValid = await this._passwordHasher.compare(
      password,
      existingAdmin.password,
    );

    if (!isPasswordValid) {
      throw new BadRequestException('Invalid password');
    }

    const { accessToken, refreshToken } =
      await this._tokenService.generateTokens({
        email: existingAdmin.email,
        role: existingAdmin.role,
        tokenVersion: existingAdmin.tokenVersion,
      });

    await this._userRepository.updateOne(String(existingAdmin._id), {
      refreshToken,
      lastLogin: new Date(),
    });

    return {
      message: 'Admin logged in successfully',
      admin: this._adminLoginMapper.toResponse(existingAdmin),
      accessToken,
    };
  }

  async AdminLogoutService(email: string) {
    const admin = await this._userRepository.findByEmail(email);

    if (!admin) {
      throw new UnauthorizedException('Admin not found');
    }

    if (admin.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Access denied: Admin privileges required');
    }

    await this._userRepository.updateOne(String(admin._id), {
      refreshToken: null,
      tokenVersion: admin.tokenVersion + 1,
    });

    return {
      message: 'Admin logged out successfully',
    };
  }

  async ListUsersService() {
    const users = await this._userRepository.findByRole(UserRole.USER);
    const filteredUsers = users.filter(
      (user) => user.role === UserRole.USER && !user.deletedAt,
    );

    return {
      message: 'Users fetched successfully',
      users: filteredUsers.map((user) =>
        this._adminUserListMapper.toResponse(user),
      ),
    };
  }

  async ListAdvocatesService() {
    const advocates = await this._advocateRepository.findAll();
    const sortedAdvocates = advocates.sort((a, b) => {
      const dateA = new Date(a.get('createdAt') ?? 0).getTime();
      const dateB = new Date(b.get('createdAt') ?? 0).getTime();
      return dateB - dateA;
    });

    return {
      message: 'Advocates fetched successfully',
      advocates: sortedAdvocates.map((advocate) =>
        this._adminAdvocateListMapper.toResponse(advocate),
      ),
    };
  }

  async BlockUserService(userId: string) {
    const targetUser = await this.findTargetUser(userId);

    if (targetUser.status === UserStatus.BLOCKED) {
      throw new BadRequestException('User is already blocked');
    }

    const updatedUser = await this._userRepository.updateOne(userId, {
      status: UserStatus.BLOCKED,
      refreshToken: null,
      tokenVersion: targetUser.tokenVersion + 1,
    });

    if (!updatedUser) {
      throw new NotFoundException('User not found');
    }

    return {
      message: 'User blocked successfully',
      user: this._adminUserStatusMapper.toResponse(updatedUser),
    };
  }

  async UnblockUserService(userId: string) {
    const targetUser = await this.findTargetUser(userId);

    if (targetUser.status !== UserStatus.BLOCKED) {
      throw new BadRequestException('User is not blocked');
    }

    const updatedUser = await this._userRepository.updateOne(userId, {
      status: UserStatus.ACTIVE,
    });

    if (!updatedUser) {
      throw new NotFoundException('User not found');
    }

    return {
      message: 'User unblocked successfully',
      user: this._adminUserStatusMapper.toResponse(updatedUser),
    };
  }

  async findTargetUser(userId: string): Promise<UserDocument> {
    if (!isValidObjectId(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    const user = await this._userRepository.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === UserRole.ADMIN) {
      throw new BadRequestException('Cannot change status of an admin account');
    }

    return user;
  }
}
