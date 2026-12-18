import { forwardRef, Module } from '@nestjs/common';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { UserRepository } from './repository/UserReposritory.js';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schema/user.schema.js';
import { UserSignUpMapper } from './mapper/user.signup.mapper.js';
import { USER_REPOSITORY } from './token/userRepoToken.js';
import { HasherService, HASHERTOKEN } from '../common/hasher/Hasher.js';
import { UserLoginMapper } from './mapper/user.login.mapper.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],

  controllers: [UserController],

  providers: [
    UserService,
    UserSignUpMapper,
    UserLoginMapper,
    {
      provide: HASHERTOKEN,
      useClass: HasherService
    },
    {
      provide: USER_REPOSITORY,
      useClass: UserRepository,
    },
  ],

  exports: [UserService, USER_REPOSITORY, HASHERTOKEN],
})
export class UserModule { }
