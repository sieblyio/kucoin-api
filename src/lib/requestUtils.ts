import { neverGuard } from './misc-util.js';

/**
 * Used to switch how authentication/requests work under the hood
 */
export const REST_CLIENT_TYPE_ENUM = {
  /** Global & AU: Spot & Margin */
  main: 'main',
  /** Global & AU: Futures */
  futures: 'futures',
  /** Global: Broker */
  broker: 'broker',
  /** Global: Unified Trading Account */
  unifiedTradingAccount: 'unifiedTradingAccount',
  /** Dedicated EU: main (Spot & Margin). No futures at this time. */
  mainEU: 'mainEU',
} as const;

export type RestClientType =
  (typeof REST_CLIENT_TYPE_ENUM)[keyof typeof REST_CLIENT_TYPE_ENUM];

const kucoinURLMap: Record<RestClientType, string> = {
  [REST_CLIENT_TYPE_ENUM.main]: 'https://api.kucoin.com',
  // https://www.kucoin.com/en-eu/docs-new/introduction/eu
  [REST_CLIENT_TYPE_ENUM.mainEU]: 'https://api.kucoin.eu',
  [REST_CLIENT_TYPE_ENUM.futures]: 'https://api-futures.kucoin.com',
  [REST_CLIENT_TYPE_ENUM.broker]: 'https://api-broker.kucoin.com',
  [REST_CLIENT_TYPE_ENUM.unifiedTradingAccount]: 'https://api.kucoin.com',
} as const;

export type APIRegion = 'global' | 'EU' | 'AU';

/* eslint-disable no-unused-vars -- Parameter names describe structural fetch types. */
export interface CustomFetchRequestInit {
  method: string;
  headers: Record<string, string>;
  body?: string;
  signal?: AbortSignal;
}

export interface CustomFetchResponse {
  status: number;
  statusText: string;
  headers: { forEach(callback: (value: string, key: string) => void): void };
  text(): Promise<string>;
}

export type CustomFetch = (
  url: string,
  init: CustomFetchRequestInit,
) => Promise<CustomFetchResponse>;

// --- BEGIN shared customFetchFn transport ---
/**
 * Shared custom fetch transport skeleton. Keep this block identical across Siebly SDKs so a fix can be copied everywhere.
 *
 * Requires `CustomFetchRequestInit` and `CustomFetchResponse` in scope.
 * URL building, content-type defaults and non-2xx handling stay in each SDK.
 */
export const CUSTOM_FETCH_FN_UNSUPPORTED_BODY_ERROR =
  'customFetchFn does not support binary/multipart request bodies; use the default axios transport for this endpoint';

const CUSTOM_FETCH_FN_UNSUPPORTED_TAGS = [
  '[object ArrayBuffer]',
  '[object SharedArrayBuffer]',
  '[object Blob]',
  '[object File]',
  '[object FormData]',
];

/**
 * Reject binary, multipart and stream values, including nested values.
 * Call it on the original params before signing, and again on the final body.
 */
export function assertCustomFetchFnParamsSupported(
  value: unknown,
  seen = new WeakSet<object>(),
): void {
  if (value === null || typeof value !== 'object' || seen.has(value)) {
    return;
  }
  const candidate = value as Record<string | symbol, unknown>;
  if (
    ArrayBuffer.isView(value) ||
    CUSTOM_FETCH_FN_UNSUPPORTED_TAGS.includes(
      Object.prototype.toString.call(value),
    ) ||
    typeof candidate.pipe === 'function' ||
    typeof candidate.getReader === 'function' ||
    typeof candidate[Symbol.asyncIterator] === 'function'
  ) {
    throw new Error(CUSTOM_FETCH_FN_UNSUPPORTED_BODY_ERROR);
  }
  seen.add(value);
  for (const nestedValue of Object.values(value)) {
    assertCustomFetchFnParamsSupported(nestedValue, seen);
  }
}

export interface CustomFetchFnRequest {
  /** Final request URL, including any query string. */
  url: string;
  method?: string;
  headers?: object | null;
  data?: unknown;
  timeout?: number;
}

export interface CustomFetchFnResult {
  data: any;
  status: number;
  statusText: string;
  headers: Record<string, string>;
}

/**
 * Send one request through a fetch-compatible function and return an axios-like response.
 * Errors thrown by fetchFn are not caught. Non-2xx responses are returned, not thrown.
 */
export async function sendCustomFetchFn(
  fetchFn: (
    url: string,
    init: CustomFetchRequestInit,
  ) => Promise<CustomFetchResponse>,
  request: CustomFetchFnRequest,
): Promise<CustomFetchFnResult> {
  assertCustomFetchFnParamsSupported(request.data);

  const headers: Record<string, string> = {};
  for (const [key, value] of Object.entries(request.headers || {})) {
    if (value !== undefined && value !== null && value !== false) {
      headers[key] = String(value);
    }
  }
  const headerKeys = Object.keys(headers);
  const contentTypeKey = headerKeys.find(
    (key) => key.toLowerCase() === 'content-type',
  );
  if (
    contentTypeKey &&
    headers[contentTypeKey].toLowerCase().includes('multipart/')
  ) {
    throw new Error(CUSTOM_FETCH_FN_UNSUPPORTED_BODY_ERROR);
  }
  if (!headerKeys.some((key) => key.toLowerCase() === 'accept')) {
    headers.Accept = 'application/json, text/plain, */*';
  }

  const init: CustomFetchRequestInit = {
    method: String(request.method || 'GET').toUpperCase(),
    headers,
  };
  if (request.data !== undefined && request.data !== null) {
    init.body =
      typeof request.data === 'string'
        ? request.data
        : JSON.stringify(request.data);
  }
  if (
    request.timeout &&
    typeof AbortSignal !== 'undefined' &&
    typeof AbortSignal.timeout === 'function'
  ) {
    init.signal = AbortSignal.timeout(request.timeout);
  }

  const response = await fetchFn(request.url, init);
  const responseText = await response.text();
  let responseData: any = responseText;
  try {
    responseData = JSON.parse(responseText);
  } catch {
    // Keep non-JSON bodies as text, as axios does.
  }
  const responseHeaders: Record<string, string> = {};
  response.headers.forEach((value, key) => {
    responseHeaders[key.toLowerCase()] = value;
  });
  return {
    data: responseData,
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
  };
}
// --- END shared customFetchFn transport ---

export interface RestClientOptions {
  /** Your API key */
  apiKey?: string;

  /** Your API secret */
  apiSecret?: string;

  /** Your API passphrase (can be anything) that you set when creating this API key (NOT your account password) */
  apiPassphrase?: string;

  /**
   * Use access token instead of sign, if this is provided.
   * For guidance refer to: https://github.com/tiagosiebler/kucoin-api/issues/2
   */
  apiAccessToken?: string;

  /** The API key version. Defaults to "2" right now. You can see this in your API management page */
  apiKeyVersion?: number | string;

  /**
   * The API region you would like to work with:
   * - Global (default)
   *   - API Docs: https://www.kucoin.com/docs-new/introduction
   * - EU:
   *   - API Docs: https://www.kucoin.com/en-eu/docs-new/introduction/eu
   *   - Behaves the same as global, but keep in mind that futures may not be available at this time for EU users.
   * - AU:
   *   - API Docs: https://www.kucoin.com/en-au/docs-new/introduction/au
   *   - Ensures regional market data is retrieved (e.g. correct trading pairs, correct tickers, etc).
   *   - Also ensures requests for AU users include the required extra header (X-SITE-TYPE: australia).
   */
  apiRegion?: APIRegion;

  /** Default: false. If true, we'll throw errors if any params are undefined */
  strictParamValidation?: boolean;

  /**
   * Optionally override API protocol + domain. This will override any domain influence from the apiRegion parameter.
   * e.g baseUrl: 'https://api.kucoin.com'
   **/
  baseUrl?: string;

  /** Default: true. whether to try and post-process request exceptions (and throw them). */
  parseExceptions?: boolean;

  customTimestampFn?: () => number;

  /**
   * Enable keep alive for REST API requests (via axios).
   */
  keepAlive?: boolean;

  /**
   * When using HTTP KeepAlive, how often to send TCP KeepAlive packets over sockets being kept alive. Default = 1000.
   * Only relevant if keepAlive is set to true.
   * Default: 1000 (defaults comes from https agent)
   */
  keepAliveMsecs?: number;

  /**
   * Allows you to provide a custom "signMessage" function, e.g. to use node's much faster createHmac method
   *
   * Look in the examples folder for a demonstration on using node's createHmac instead.
   */
  customSignMessageFn?: (message: string, secret: string) => Promise<string>;

  /**
   * Optional. When set, REST requests use the fetch-compatible `customFetchFn` instead of axios.
   * Pass the runtime's native fetch or a wrapper (e.g. a Cloudflare Workers service binding,
   * or a fetcher that adds an AbortSignal or cache: 'no-store'). Default: unset (axios).
   * Axios-only settings (networkOptions/second constructor argument, adapters, agents,
   * interceptors) are not applied, except timeout, which becomes an AbortSignal when
   * the runtime supports AbortSignal.timeout().
   */
  customFetchFn?: (
    url: string,
    init: CustomFetchRequestInit,
  ) => Promise<CustomFetchResponse>;
}

/* eslint-enable no-unused-vars */

export interface InternalRequestContext {
  derivedClientType?: RestClientType;
}

export function isMainSignClientType(
  clientType: RestClientType,
  internalReqContext?: InternalRequestContext,
): boolean {
  switch (clientType) {
    case REST_CLIENT_TYPE_ENUM.main:
    case REST_CLIENT_TYPE_ENUM.mainEU:
    case REST_CLIENT_TYPE_ENUM.broker:
      return true;

    case REST_CLIENT_TYPE_ENUM.futures:
      return false;

    case REST_CLIENT_TYPE_ENUM.unifiedTradingAccount:
      if (internalReqContext?.derivedClientType) {
        return isMainSignClientType(internalReqContext.derivedClientType);
      }
      return true;
    default:
      neverGuard(clientType, `Unhandled client type: "${clientType}"`);
  }
  return false;
}

/**
 * All non-futures requests resolve to the "main" (non-futures) sign mechanic, by checking the tradeType param for is futures or not.
 */
export function isUTAMainClientType(params?: Record<string, any>): boolean {
  //
  if (params?.tradeType === 'FUTURES') {
    return false;
  }
  // cross & isolated are a part of classic margin, resolves to main
  // margin resolves to main
  // spot resolves to main
  return true;
}

export function serializeParams<T extends Record<string, any> | undefined = {}>(
  params: T,
  strict_validation: boolean | undefined,
  encodeValues: boolean,
  prefixWith: string,
): string {
  if (!params) {
    return '';
  }

  const queryString = Object.keys(params)
    .sort()
    .map((key) => {
      const value = params[key];
      if (strict_validation === true && typeof value === 'undefined') {
        throw new Error(
          'Failed to sign API request due to undefined parameter',
        );
      }
      const encodedValue = encodeValues ? encodeURIComponent(value) : value;
      return `${key}=${encodedValue}`;
    })
    .join('&');

  // Only prefix if there's a value
  return queryString ? prefixWith + queryString : queryString;
}

export const APIIDMain = 'NODESDK';
export const APIIDMainSign = 'd28f5b4a-179d-4fcb-9c00-c8319c0bb82c';

export const APIIDFutures = 'NODESDKFUTURES';
export const APIIDFuturesSign = '7f7fb0d6-e600-4ef4-8fe3-41e6aea9af84';

export function getRestBaseUrl(
  useTestnet: boolean,
  restOptions: RestClientOptions,
  restClientType: RestClientType,
): string {
  let resolvedClientType = restClientType;

  if (restOptions.baseUrl) {
    return restOptions.baseUrl;
  }

  // Override to EU URL for EU regional users
  if (restOptions.apiRegion === 'EU') {
    switch (restClientType) {
      case REST_CLIENT_TYPE_ENUM.main:
      case REST_CLIENT_TYPE_ENUM.mainEU: {
        resolvedClientType = REST_CLIENT_TYPE_ENUM.mainEU;
        break;
      }
      case REST_CLIENT_TYPE_ENUM.futures: {
        console.warn(
          'Futures market is not available for EU users at this time. API requests may not function as expected',
        );
        break;
      }
      case REST_CLIENT_TYPE_ENUM.broker: {
        break;
      }
      case REST_CLIENT_TYPE_ENUM.unifiedTradingAccount: {
        resolvedClientType = REST_CLIENT_TYPE_ENUM.mainEU;
        break;
      }
      default: {
        throw neverGuard(
          restClientType,
          `Unhandled REST Client Type "${restClientType}"`,
        );
      }
    }
  }

  const exchangeBaseUrls = {
    livenet: kucoinURLMap[resolvedClientType],
    testnet: 'https://noTestnet',
  };

  if (useTestnet) {
    return exchangeBaseUrls.testnet;
  }

  return exchangeBaseUrls.livenet;
}
