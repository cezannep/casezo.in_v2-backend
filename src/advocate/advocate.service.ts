import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
} from '@nestjs/common';
import type { IAdvocateRepository } from './interface/IAdvocateRepository.js';
import { ADVOCATE_REPOSITORY } from './token/advocateRepoToken.js';
import type { IUserRepository } from '../user/interface/IUserRepository.js';
import { USER_REPOSITORY } from '../user/token/userRepoToken.js';
import bcrypt from 'bcryptjs';
import { UserRole } from '../user/enums/user-role.enum.js';
import { AdvocateRegisterMapper } from './mapper/advocateRegister.mapper.js';
import { TokenService } from '../auth/services/token.service.js';
import { AdvocateLoginMapper } from './mapper/advocateLogin.mapper.js';
import { HASHERTOKEN } from '../common/hasher/Hasher.js';
import { type IHasher } from '../common/hasher/IHasher.js';

@Injectable()
export class AdvocateService {
  constructor(
    @Inject(ADVOCATE_REPOSITORY)
    private readonly _advocateRepository: IAdvocateRepository,
    @Inject(USER_REPOSITORY)
    private readonly _userRepository: IUserRepository,
    private readonly _advocateRegisterMapper: AdvocateRegisterMapper,
    private readonly _advocateLoginMapper: AdvocateLoginMapper,
    private readonly _tokenService: TokenService,
    @Inject(HASHERTOKEN)
    private readonly _passwordHasher: IHasher,
  ) { }
  async advocateSignUpService(data: any) {

    try {
      const {
        enrollmentNumber,
        fullName,
        email,
        phone,
        password,
        confirmPassword,
      } = data;

      if (password !== confirmPassword) {
        throw new BadRequestException('Passwords do not match');
      }

      const existingUser = await this._userRepository.findByEmail(email);

      if (existingUser) {
        throw new ConflictException('Email already registered');
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = await this._userRepository.create({
        fullName,
        email,
        phone,
        password: hashedPassword,
        role: UserRole.ADVOCATE,
      });

      try {
        const newAdvocate = await this._advocateRepository.create({
          enrollmentNumber,
          userId: newUser._id,
        });
        return {
          message: 'User registered successfully',
          user: this._advocateRegisterMapper.toResponse(newUser, newAdvocate),
        };
      } catch (error) {
        await this._userRepository.deleteById(newUser._id.toString());
        throw error;
      }
    } catch (error) {
      throw error;
    }
  }

  async advocateLoginService(data: any) {

    try {
      const { email, password } = data;
      const existingUser = await this._userRepository.findByEmail(email);

      if (!existingUser) {
        throw new BadRequestException('User not found');
      }

      const isPasswordValid = await this._passwordHasher.compare(password, existingUser.password);

      if (!isPasswordValid) {
        throw new BadRequestException('Invalid password');
      }

      const { accessToken, refreshToken } = await this._tokenService.generateTokens({ email: existingUser.email, role: existingUser.role,tokenVersion:existingUser.tokenVersion })

      await this._userRepository.updateOne(
        String(existingUser._id),
        {
          refreshToken: refreshToken,
          lastLogin: new Date(),
        }
      );

      return {
        message: 'User logged in successfully',
        user: this._advocateLoginMapper.toResponse(existingUser),
        accessToken,
      };

    } catch (error) {
      throw error;
    }
  }
}
