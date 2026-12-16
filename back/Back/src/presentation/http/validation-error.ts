export class ValidationError extends Error {
  constructor(readonly issues: unknown[]) {
    super('Validation failed');
    this.name = 'ValidationError';
  }
}
