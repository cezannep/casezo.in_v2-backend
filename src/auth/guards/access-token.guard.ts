import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtPayload, TokenService } from "../services/token.service.js";
import { type IUserRepository } from "../../user/interface/IUserRepository.js";
import { USER_REPOSITORY } from "../../user/token/userRepoToken.js";


@Injectable()
export class AccessTokenGuard implements CanActivate {
    constructor(
        private readonly _tokenService: TokenService,

        @Inject(USER_REPOSITORY)
        private readonly _userRepository: IUserRepository,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {

        const request = context.switchToHttp().getRequest();
        const token = request.cookies?.accessToken;

        if (!token) {
            throw new UnauthorizedException('Access token not found');
        }
        let payload: JwtPayload;

        try {
            payload = await this._tokenService.verifyAccessToken(token);
        } catch {
            throw new UnauthorizedException('Invalid or expired token');
        }

        const user = await this._userRepository.findByEmail(
            payload.email,
        );

        if (
            !user ||
            !Number.isInteger(payload.tokenVersion) ||
            user.tokenVersion !== payload.tokenVersion
        ) {
            throw new UnauthorizedException('Token has been revoked');
        }

        request.user = payload;

        return true;
    }
}