import * as Joi from 'joi';

export const envSchema = Joi.object({
  PORT: Joi.number().default(3000),

  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().default(5432),
  DB_USER: Joi.string().required(),
  DB_PASS: Joi.string().required(),
  DB_NAME: Joi.string().required(),

  API_KEY: Joi.string().min(32).required(),
  PLATFORM_URL: Joi.string().uri().required(),
  API_WHATSAPP_TOKEN: Joi.string().required(),
  PHONE_NUMBER_ID: Joi.string().required(),
  WEBHOOK_VERIFY_TOKEN: Joi.string().required(),
  APP_SECRET: Joi.string().required(),
  API_WHATSAPP_VERSION: Joi.string().required(),
  TEMPLATE_NAME: Joi.string().required(),
  TEMPLATE_LANG: Joi.string().required()
});