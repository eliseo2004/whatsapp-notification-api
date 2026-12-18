import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Headers,
  HttpCode,
  Logger,
  Post,
  Query,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { RawBodyRequest } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { Request } from 'express';
import { WebhookService } from './webhook.service';
import { WHATSAPP_ERRORS } from '../common/constants/error.constants';
import { ApiExcludeController } from '@nestjs/swagger';

@ApiExcludeController()
@Controller('whatsapp/webhook')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);
  private readonly verifyToken: string;
  private readonly appSecret: string;

  constructor(
    config: ConfigService,
    private readonly webhookService: WebhookService,
  ) {
    const { webhookVerifyToken, appSecret } = config.getOrThrow('whatsapp');
    this.verifyToken = webhookVerifyToken;
    this.appSecret = appSecret;
  }

  @Get()
  verify(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ) {
    if (mode === 'subscribe' && token === this.verifyToken) {
      return challenge;
    }
    throw new ForbiddenException();
  }

  @Post()
  @HttpCode(200)
  receive(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-hub-signature-256') signature: string | undefined,
    @Body() body: unknown,
  ) {
    if (!this.isValidSignature(req.rawBody, signature)) {
      throw new UnauthorizedException();
    }

     void this.webhookService
      .handle(body)
      .catch((error) => this.logger.error(WHATSAPP_ERRORS.WEBHOOK_ERROR, error));
    return { received: true };
  }

  private isValidSignature(
    rawBody: Buffer | undefined,
    header: string | undefined,
  ): boolean {
    if (!rawBody || !header || !header.startsWith('sha256=')) return false;

    const expected: Buffer = createHmac('sha256', this.appSecret)
      .update(rawBody)
      .digest();
    const provided: Buffer = Buffer.from(header.slice('sha256='.length), 'hex');

    return (
      provided.length === expected.length && timingSafeEqual(provided, expected)
    );
  }
}
