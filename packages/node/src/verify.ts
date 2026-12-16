import { stringify } from 'querystring';
import { postJson } from './request';
import { withRetry } from './withRetry';

const API_PATH = '/siteverify';

/** Error codes the /siteverify endpoint can return */
export type VerifyErrorCode =
  | 'missing-input-secret'
  | 'invalid-input-secret'
  | 'missing-input-response'
  | 'invalid-input-response'
  | 'invalid-input-sitekey'
  | 'bad-request'
  | 'invalid-ip-match'
  | 'timeout-or-duplicate';

/** Risk assessed for the session that solved the challenge */
export type VerifyRisk = 'low' | 'medium' | 'high';

/**
 * Details about the session that solved the challenge.
 * Only available on plans that include insights.
 */
export type VerifyInsights = {
  score?: number;
  risk: VerifyRisk;
  session: {
    id: string;
    time_start?: string;
    time_end?: string;
    solve_duration: number;
    attempts: number;
    challenge: string;
    simulated: boolean;
    headless?: boolean;
    automation?: boolean;
    host?: string;
    path?: string;
    browser?: string;
    device?: string;
    agent?: string;
  };
  ip: {
    address?: string;
    tor: boolean;
    vpn: boolean;
    proxy: boolean;
    hosting: boolean;
    service?: string;
    country?: string;
    asn?: number | null;
    org?: string;
    mobile?: boolean;
    version?: number;
    proxyDetails?: {
      service: string;
      type?: string;
    };
  };
};

/**
 * The response returned from the /siteverify
 * endpoint used for verifying the challenge token.
 */
export type VerifyResponse = {
  /** Whether verification succeeded or not */
  success: boolean;

  /**
   * ISO timestamp of the challenge (yyyy-MM-dd'T'HH:mm:ssZZ).
   * Only included on success.
   */
  challenge_ts?: string;

  /** Hostname of the site where the challenge was solved. Optional */
  hostname?: string;

  /** List of error codes. Only included if success is false */
  'error-codes'?: VerifyErrorCode[];

  /** Details about the solving session. Only included on plans with insights */
  insights?: VerifyInsights;
};

export type VerifyPayload = NodeJS.Dict<string> & {
  /** The organization secret */
  secret: string;
  /** The response token from the widget */
  response: string;
  /** (Optional) The sitekey that was used to issue the token */
  sitekey?: string;
  /** (Optional) The IP address of the requesting user */
  remoteIp?: string;
};

async function verifyRequest(
  secret: string,
  token: string,
  sitekey?: string,
  remoteIp?: string
): Promise<VerifyResponse> {
  const payload: VerifyPayload = { secret, response: token };

  if (sitekey) {
    payload.sitekey = sitekey;
  }

  if (remoteIp) {
    payload.remoteIp = remoteIp;
  }

  const { body } = await postJson<VerifyResponse>({
    path: API_PATH,
    body: stringify(payload),
    contentType: 'application/x-www-form-urlencoded'
  });

  return body;
}

type OptionalProps = {
  /** (Optional) The sitekey that was used to issue the token */
  sitekey?: string;
  /** (Optional) The IP address of the requesting user */
  remoteIp?: string;
  retry?: { attempts?: number };
};

export async function verify(
  secret: string,
  token: string,
  options?: OptionalProps
): Promise<VerifyResponse> {
  return withRetry<VerifyResponse>(() => {
    return verifyRequest(secret, token, options?.sitekey, options?.remoteIp);
  }, options?.retry);
}
