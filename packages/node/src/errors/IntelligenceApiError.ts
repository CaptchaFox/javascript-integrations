/** Error codes the Data Intelligence APIs answer a refused request with */
export type IntelligenceErrorCode =
  | 'invalid_input'
  | 'invalid_api_key'
  | 'api_not_enabled_for_plan'
  | 'token_not_allowed_for_api'
  | 'rate_limit_exceeded'
  | 'api_quota_exceeded'
  | 'upstream_unavailable';

type IntelligenceApiErrorProps = {
  status: number;
  code: IntelligenceErrorCode;
};

/** Thrown when a Data Intelligence API refuses a request */
export class IntelligenceApiError extends Error {
  /** HTTP status of the answer */
  public status;
  /** Error code of the answer */
  public code;

  constructor({ status, code }: IntelligenceApiErrorProps) {
    super(`CaptchaFox API refused the request: ${code} (${status})`);
    this.name = 'IntelligenceApiError';
    this.status = status;
    this.code = code;
  }
}
