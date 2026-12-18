import { Module } from '@nestjs/common';
import { AdvocateController } from './advocate.controller.js';
import { AdvocateService } from './advocate.service.js';
import { AdvocateRepository } from './repository/AdvocateRepository.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Advocate, AdvocateSchema } from './schema/advocate.schema.js';
import { ADVOCATE_REPOSITORY } from './token/advocateRepoToken.js';
import { UserModule } from '../user/user.module.js';
import { AdvocateRegisterMapper } from './mapper/advocateRegister.mapper.js';
import { AuthModule } from '../auth/auth.module.js';
import { AdvocateLoginMapper } from './mapper/advocateLogin.mapper.js';

@Module({
  imports: [
    UserModule,
    AuthModule,
    MongooseModule.forFeature([
      {
        name: Advocate.name,
        schema: AdvocateSchema,
      },
    ]),
  ],

  controllers: [AdvocateController],

  providers: [
    AdvocateService,
    AdvocateRegisterMapper,
    AdvocateLoginMapper,
    {
      provide: ADVOCATE_REPOSITORY,
      useClass: AdvocateRepository,
    },
  ],

  exports: [AdvocateService, ADVOCATE_REPOSITORY],
})
export class AdvocateModule {}
