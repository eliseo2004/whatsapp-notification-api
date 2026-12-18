export const WHATSAPP_ERRORS = {
  UNAVAILABLE: 'WhatsApp unavailable',
  UNKNOWN: 'Unknown WhatsApp error',
  NETWORK_LOG: 'Could not reach WhatsApp',
  REJECTED_LOG: 'WhatsApp rejected the message',
  WEBHOOK_ERROR: 'Error processing webhook',
} as const;

export const WHATSAPP_TIMEOUT_MS = 10_000;

export const ERROR = {
  INVALID_MISSING_API_KEY: 'Invalid or missing API key',
  UNKNOW_ERROR: 'Unknow error',
  NOTIFICATION_SEND_FAILED: 'Could not send notification',
  ORDER_DETAILS_SEND_ERROR: "The order details could not be sent"
};
