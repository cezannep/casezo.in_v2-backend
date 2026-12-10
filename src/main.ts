import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api')
  
  app.enableCors({
    origin: process.env.CORS_URI || 'http://localhost:3000',
    credentials:true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist:true,
      forbidNonWhitelisted:true,
      transform:true,
    })
  )

  await app.listen(process.env.PORT ?? 2230);
}
await bootstrap();
