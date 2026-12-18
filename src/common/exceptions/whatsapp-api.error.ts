export class WhatsappApiError extends Error {
  constructor(
    message: string,
    readonly code?: number,
    readonly httpStatus?: number
  ) {
    super(message);
    this.name = 'WhatsappApiError'
  }
}