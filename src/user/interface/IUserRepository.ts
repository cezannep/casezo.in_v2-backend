import { User, UserDocument } from "../schema/user.schema.js"

export interface IUserRepository {

    create(data:Partial<User>): Promise<UserDocument>

    findById(id:string):Promise<UserDocument>

    findAll():Promise<UserDocument>

    updateOne(id:string,data:Partial<User>):Promise<UserDocument>

}

