export const configLoader = () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),

  database: {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT ?? '5432', 10),
    user: process.env.DB_USER,
    pass: process.env.DB_PASS,
    name: process.env.DB_NAME,
  },

  apiKey: process.env.API_KEY,
  platformUrl: process.env.PLATFORM_URL,
  whatsapp: {
    apiToken: process.env.API_WHATSAPP_TOKEN,
    phoneNumberId: process.env.PHONE_NUMBER_ID,
    apiVersion: process.env.API_WHATSAPP_VERSION,
    webhookVerifyToken: process.env.WEBHOOK_VERIFY_TOKEN,
    appSecret: process.env.APP_SECRET,
    templateName: process.env.TEMPLATE_NAME,
    templateLang: process.env.TEMPLATE_LANG
  },
});
