import { Request } from "express";
import { JwtPayload } from "../../auth/services/token.service.js";

export interface AuthenticatedRequest extends Request {
  user: JwtPayload;
}