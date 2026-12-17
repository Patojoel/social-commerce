export interface ErrorResponse {
  readonly status: 'ERROR';
  readonly code: string;
  readonly message: string;
  readonly errors?: Readonly<Record<string, readonly string[]>>;
}