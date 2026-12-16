import { afterEach, describe, expect, it } from '@jest/globals';
import nock from 'nock';
import { IntelligenceApiError } from './errors/IntelligenceApiError';
import { ParseError } from './errors/ParseError';
import { checkIpRisk, IpRiskResponse } from './ipRisk';

describe('checkIpRisk', () => {
  const apiKey = 'api_token';
  const ip = '93.184.216.34';
  const path = '/v1/intelligence/ip-risk/check';

  const api = () =>
    nock('https://api.captchafox.com', {
      reqheaders: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json'
      }
    });

  const riskResponse: IpRiskResponse = {
    classification: 'clean',
    risk_level: 'low',
    ip,
    version: 4,
    network: { asn: 15133, organization: 'Edgecast', type: 'hosting', mobile: false },
    location: null,
    proxy: null,
    bot: null,
    signals: { bogon: false }
  };

  afterEach(() => {
    nock.cleanAll();
  });

  it('should resolve with the risk of the address', async () => {
    const scope = api().post(path, { ip }).reply(200, riskResponse);

    await expect(checkIpRisk(apiKey, ip)).resolves.toEqual(riskResponse);
    expect(scope.isDone()).toBe(true);
  });

  it('should reject with the refusal and not retry it', async () => {
    const scope = api().post(path).reply(403, { error: 'api_not_enabled_for_plan', status: 403 });

    const error = await checkIpRisk(apiKey, ip).catch((err) => err);

    expect(error).toBeInstanceOf(IntelligenceApiError);
    expect(error).toMatchObject({ status: 403, code: 'api_not_enabled_for_plan' });
    expect(scope.isDone()).toBe(true);
  });

  it('should retry when the upstream is unavailable', async () => {
    api()
      .post(path)
      .reply(503, { error: 'upstream_unavailable', status: 503 })
      .post(path)
      .reply(200, riskResponse);

    await expect(checkIpRisk(apiKey, ip)).resolves.toEqual(riskResponse);
  });

  it('should reject with the last refusal after all attempts', async () => {
    api().post(path).times(2).reply(503, { error: 'upstream_unavailable', status: 503 });

    await expect(checkIpRisk(apiKey, ip, { retry: { attempts: 2 } })).rejects.toMatchObject({
      status: 503,
      code: 'upstream_unavailable'
    });
  });

  it('should throw parse error on invalid response', async () => {
    api().post(path).reply(502, 'Bad Gateway');

    await expect(checkIpRisk(apiKey, ip, { retry: { attempts: 1 } })).rejects.toBeInstanceOf(
      ParseError
    );
  });
});
