import { Injectable, Logger, NestMiddleware } from "@nestjs/common";

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
    private readonly logger = new Logger("HTTP");
    use(req: any, res: any, next: (error?: any) => void) {
        const startTime = Date.now();
        res.on("finish", () => {
            const duration = Date.now() - startTime;
            this.logger.log(
                `${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`
            )
        });
        next()
    }

}