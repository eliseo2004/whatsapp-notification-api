import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'crypto';
import { ERROR } from '../constants/error.constants';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  public canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const providedKey = request.headers['x-api-key'];
    const validKey = this.configService.get<string>('api_key');

    if (!validKey || typeof providedKey !== 'string') {
      throw new UnauthorizedException(ERROR.INVALID_MISSING_API_KEY);
    }

    const a = Buffer.from(providedKey);
    const b = Buffer.from(validKey);

    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new UnauthorizedException(ERROR.INVALID_MISSING_API_KEY);
    }

    return true;
  }
}