import { UserRole } from '../enums/user-role.enum.js';
import { User, UserDocument } from '../schema/user.schema.js';

export interface IUserRepository {
  create(data: Partial<User>): Promise<UserDocument>;

  findById(id: string): Promise<UserDocument | null>;

  findAll(): Promise<UserDocument[]>;

  findByRole(role: UserRole): Promise<UserDocument[]>;

  updateOne(id: string, data: Partial<User>): Promise<UserDocument | null>;

  findByEmail(email: string): Promise<UserDocument | null>;

  findByGoogleId(googleId: string): Promise<UserDocument | null>;

  deleteById(id: string): Promise<UserDocument | null>;
  
}
