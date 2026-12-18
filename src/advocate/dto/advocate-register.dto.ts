import { IsNotEmpty, IsString } from 'class-validator';
import { UserRegisterDto } from '../../user/dto/userSignup.dto.js';

export class AdvocateRegisterDto extends UserRegisterDto {
  @IsNotEmpty()
  @IsString()
  enrollmentNumber: string;
}
