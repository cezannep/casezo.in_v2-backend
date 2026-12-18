import { Injectable } from '@nestjs/common';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TokenService {

    constructor(
        private readonly _jwtService: JwtService,
        private readonly _configService: ConfigService
    ) {}

    async generateAccessToken(payload: JwtPayload) {
        return this._jwtService.signAsync(payload, {
            secret: this._configService.get<string>('ACCESS_TOKEN_SECRET'),
            expiresIn: this._configService.get<string>('ACCESS_TOKEN_EXPIRES_IN') as JwtSignOptions['expiresIn'],
        });
    }

    async generateRefreshToken(payload: JwtPayload) {
        return this._jwtService.signAsync(payload, {
            secret: this._configService.get<string>('REFRESH_TOKEN_SECRET'),
            expiresIn: this._configService.get<string>('REFRESH_TOKEN_EXPIRES_IN') as JwtSignOptions['expiresIn'],
        });
    }

    async verifyAccessToken(token: string) {
        return this._jwtService.verifyAsync(token, {
            secret: this._configService.get<string>('ACCESS_TOKEN_SECRET'),
        });
    }

    async verifyRefreshToken(token: string) {
        return this._jwtService.verifyAsync(token, {
            secret: this._configService.get<string>('REFRESH_TOKEN_SECRET'),
        });
    }

    async generateTokens(payload:JwtPayload){
        const accessToken = await this.generateAccessToken(payload);
        const refreshToken = await this.generateRefreshToken(payload);
        return { accessToken, refreshToken };
    }

}

export interface JwtPayload {
  email: string;
  role: string;
  tokenVersion: number;
}

