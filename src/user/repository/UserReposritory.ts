import { InjectModel } from "@nestjs/mongoose";
import { IUserRepository } from "../interface/IUserRepository.js";
import { User, UserDocument } from "../schema/user.schema.js";

export class UserRepository implements IUserRepository {

    constructor(
        @InjectModel(USER_REPOSITORY)
        private readonly userRepository: IUserRepository,
    ){}

    async create(data: Partial<User>): Promise<UserDocument> {
        return "data";

    }
    async findAll(): Promise<UserDocument> {

    }

    async findById(id: string): Promise<UserDocument> {

    }

    async updateOne(id: string, data: Partial<User>): Promise<UserDocument> {

    }
}