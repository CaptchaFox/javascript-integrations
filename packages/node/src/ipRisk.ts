import { IntelligenceApiError, IntelligenceErrorCode } from './errors/IntelligenceApiError';
import { postJson } from './request';
import { withRetry } from './withRetry';

const API_PATH = '/v1/intelligence/ip-risk/check';

export type IpRiskClassification =
  | 'bogon'
  | 'clean'
  | 'known_bot'
  | 'hosting'
  | 'proxy'
  | 'vpn'
  | 'tor'
  | 'residential_proxy'
  | 'mixed';

export type IpRiskLevel = 'low' | 'medium' | 'high' | 'very_high';
export type IpRiskConfidence = 'low' | 'medium' | 'high';
export type IpRiskProxyType = 'proxy' | 'vpn' | 'tor' | 'data_center' | 'residential';
export type IpRiskBotCategory = 'search_crawler' | 'ai_tool';

/**
 * The response returned from the IP Risk Intelligence API
 */
export interface IpRiskResponse {
  /** The overall classification of the address */
  classification: IpRiskClassification | null;
  /** The assessed risk of the address */
  risk_level: IpRiskLevel | null;
  /** The checked address */
  ip: string;
  /** The IP version of the address */
  version: 4 | 6;
  network: {
    asn: number | null;
    organization: string | null;
    type: 'consumer' | 'hosting' | 'mobile';
    mobile: boolean;
  } | null;
  location: {
    country_code: string | null;
    continent_code: string | null;
    continent: string | null;
    country: string | null;
    state: string | null;
    city: string | null;
    zip: string | null;
    latitude: number | null;
    longitude: number | null;
    timezone: string | null;
    currency_code: string | null;
  } | null;
  proxy: {
    confidence: IpRiskConfidence | null;
    type: IpRiskProxyType | null;
    provider: string | null;
    last_seen_at: string | null;
    percent_days_seen?: number;
    detected_country_code?: string;
  } | null;
  bot: {
    known_bot: boolean;
    confidence: IpRiskConfidence | null;
    category: IpRiskBotCategory | null;
    provider: string | null;
  } | null;
  signals: {
    bogon: boolean;
    proxy?: boolean;
    vpn?: boolean;
    tor?: boolean;
    hosting?: boolean;
    residential_proxy?: boolean;
    blocklist_match?: boolean;
  };
}

type IpRiskErrorBody = {
  error: IntelligenceErrorCode;
  status: number;
};

async function ipRiskRequest(apiKey: string, ip: string): Promise<IpRiskResponse> {
  const { statusCode = 0, body } = await postJson<IpRiskResponse | IpRiskErrorBody>({
    path: API_PATH,
    body: JSON.stringify({ ip }),
    contentType: 'application/json',
    headers: { authorization: `Bearer ${apiKey}` }
  });

  if (statusCode < 200 || statusCode >= 300) {
    throw new IntelligenceApiError({
      status: statusCode,
      code: (body as IpRiskErrorBody).error
    });
  }

  return body as IpRiskResponse;
}

// Refusals caused by the request itself (bad input, key, plan or quota) fail the same way
// on every attempt, so only server errors, network and parse errors are retried.
const isRetryable = (error: unknown) =>
  !(error instanceof IntelligenceApiError) || error.status >= 500;

type IpRiskOptions = {
  retry?: { attempts?: number };
};

/**
 * Checks the risk of an IP address with the IP Risk Intelligence API.
 *
 * @param apiKey A portal API token that is allowed to call the IP Risk Intelligence API
 * @param ip The IPv4 or IPv6 address to check
 * @throws {IntelligenceApiError} if the API refuses the request
 * @throws {ParseError} if the API answers with invalid JSON
 */
export async function checkIpRisk(
  apiKey: string,
  ip: string,
  options?: IpRiskOptions
): Promise<IpRiskResponse> {
  return withRetry<IpRiskResponse>(() => ipRiskRequest(apiKey, ip), {
    ...options?.retry,
    shouldRetry: isRetryable
  });
}
