import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { IUserRepository } from './interface/IUserRepository.js';
import { UserSignUpMapper } from './mapper/user.signup.mapper.js';
import { UserRegisterDto } from './dto/userSignup.dto.js';
import { USER_REPOSITORY } from './token/userRepoToken.js';
import type { IHasher } from '../common/hasher/IHasher.js';
import { HASHERTOKEN } from '../common/hasher/Hasher.js';
import { UserLoginMapper } from './mapper/user.login.mapper.js';
import { TokenService } from '../auth/services/token.service.js';
import { Request } from 'express';

@Injectable()
export class UserService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly _userRepository: IUserRepository,
    private readonly _userSignUpMapper: UserSignUpMapper,
    private readonly _userLoginMapper: UserLoginMapper,
    @Inject(HASHERTOKEN)
    private readonly _passwordHasher: IHasher,
    private readonly _tokenService: TokenService
  ) { }

  async UserSignUpService(data: UserRegisterDto) {
    try {
      const { email, fullName, password, phone, confirmPassword } = data;
      if (password !== confirmPassword) {
        throw new BadRequestException('Passwords do not match');
      }

      const existingUser = await this._userRepository.findByEmail(email);
      if (existingUser) {
        throw new ConflictException('Email already registered');
      }

      const hashedPassword = await this._passwordHasher.hash(password);

      const newUser = await this._userRepository.create({
        fullName,
        email,
        phone,
        password: hashedPassword,
      });

      return {
        message: 'User registered successfully',
        user: this._userSignUpMapper.toResponse(newUser),
      };
    } catch (error) {
      throw error;
    }
  }

  async UserLoginService(data: any) {
    try {
      const { email, password } = data;
      const existingUser = await this._userRepository.findByEmail(email);

      if (!existingUser) {
        throw new BadRequestException('User with this email is not registered');
      }

      if (!existingUser.password) {
        throw new BadRequestException('Please sign in with Google');
      }

      const isPasswordValid = await this._passwordHasher.compare(password, existingUser.password);

      if (!isPasswordValid) {
        throw new BadRequestException('Invalid password');
      }

      const { accessToken, refreshToken } = await this._tokenService.generateTokens({ email: existingUser.email, role: existingUser.role ,tokenVersion:existingUser.tokenVersion})

      await this._userRepository.updateOne(
        String(existingUser._id),
        {
          refreshToken: refreshToken,
          lastLogin: new Date(),
        }
      );

      return {
        message: 'User logged in successfully',
        user: this._userLoginMapper.toResponse(existingUser),
        accessToken,
      };

    } catch (error) {
      throw error;
    }
  }

  async UserLogoutService(email: string) {
    try {
      const user = await this._userRepository.findByEmail(email);

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      await this._userRepository.updateOne(
        String(user._id),
        {
          refreshToken: null,
          tokenVersion: user.tokenVersion + 1,
        },
      );

      return {
        message: 'User logged out successfully',
      };
    } catch (error) {
      throw error
    }
  }

}

