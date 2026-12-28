import {
  type APISuccessResponse,
  type CustomFetch,
  type SetUnifiedDCPRequestUTA,
  type UnifiedDCPResponseUTA,
  UnifiedAPIClient,
} from '../../src/index.js';

describe('Unified Account DCP V2 (mock transport)', () => {
  const config: UnifiedDCPResponseUTA = {
    tradeType: 'SPOT',
    systemTime: 1795509035,
    timeout: 10,
    triggerTime: 1795509045,
  };
  const makeClient = (data: unknown) => {
    const fetchFn = jest.fn<ReturnType<CustomFetch>, Parameters<CustomFetch>>(
      async () => ({
        status: 200,
        statusText: 'OK',
        headers: { forEach() {} },
        text: async () => JSON.stringify({ code: '200000', data }),
      }),
    );

    const client = new UnifiedAPIClient({
      apiKey: 'mock-key',
      apiSecret: 'mock-secret',
      apiPassphrase: 'mock-passphrase',
      customFetchFn: fetchFn,
    });

    return { client, fetchFn };
  };

  const requests: SetUnifiedDCPRequestUTA[] = [
    { tradeType: 'SPOT', timeout: 10 },
    { tradeType: 'MARGIN', timeout: 86400 },
    { tradeType: 'FUTURES', timeout: -1 },
    { tradeType: '', timeout: 60 },
    { timeout: 60 },
  ];

  it.each(requests)('posts the exact V2 DCP payload %j', async (params) => {
    const { client, fetchFn } = makeClient(config);
    const result: APISuccessResponse<UnifiedDCPResponseUTA> =
      await client.setUnifiedDCP(params);
    expect(result.data).toEqual(config);
    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [url, init] = fetchFn.mock.calls[0];
    expect(new URL(url).pathname).toBe('/api/ua/v2/account/set-dcp');
    expect(new URL(url).search).toBe('');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body!)).toEqual(params);
    expect(Object.keys(init.headers).map((key) => key.toLowerCase())).toContain(
      'kc-api-sign',
    );
  });

  it.each([config, null])(
    'queries V2 DCP with no parameters (response %j)',
    async (data) => {
      const { client, fetchFn } = makeClient(data);
      const result: APISuccessResponse<UnifiedDCPResponseUTA | null> =
        await client.getUnifiedDCP();
      expect(result.data).toEqual(data);
      expect(fetchFn).toHaveBeenCalledTimes(1);
      const [url, init] = fetchFn.mock.calls[0];
      expect(new URL(url).pathname).toBe('/api/ua/v2/account/get-dcp');
      expect(new URL(url).search).toBe('');
      expect(init.method).toBe('GET');
      expect(init.body).toBeUndefined();
    },
  );

  it('retains Classic DCP setter scope, old timeout and endpoint', async () => {
    const legacy = {
      tradeType: 'SPOT' as const,
      timeout: 5,
      symbols: ['BTC-USDT'],
    };
    const response = {
      tradeType: 'SPOT',
      symbol: ['BTC-USDT'],
      systemTime: 1,
      triggerTime: 6,
    };
    const { client, fetchFn } = makeClient(response);
    expect((await client.setDCP(legacy)).data).toEqual(response);
    const [url, init] = fetchFn.mock.calls[0];
    expect(new URL(url).pathname).toBe('/api/ua/v1/dcp/set');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body!)).toEqual(legacy);
  });

  it('retains Classic DCP query parameter and endpoint', async () => {
    const response = {
      tradeType: 'FUTURES',
      symbol: ['XBTUSDTM'],
      systemTime: 1,
      triggerTime: 6,
    };
    const { client, fetchFn } = makeClient(response);
    expect((await client.getDCP({ tradeType: 'FUTURES' })).data).toEqual(
      response,
    );
    const [url, init] = fetchFn.mock.calls[0];
    expect(new URL(url).pathname).toBe('/api/ua/v1/dcp/query');
    expect(new URL(url).searchParams.get('tradeType')).toBe('FUTURES');
    expect(init.method).toBe('GET');
    expect(init.body).toBeUndefined();
  });
});
