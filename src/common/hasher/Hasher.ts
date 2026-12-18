import { Injectable } from "@nestjs/common";
import { IHasher } from "./IHasher.js";
import bcrypt from 'bcryptjs';

@Injectable()
export class HasherService implements IHasher {
    async compare(password: string, hash: string): Promise<boolean> {
        return await bcrypt.compare(password, hash);
    }
    async hash(password: string): Promise<string> {
        return await bcrypt.hash(password, 10);
    }
    
}

export const HASHERTOKEN = 'HASHERTOKEN';