/**
 * Unified Trading Account Response Types
 */

export interface AnnouncementItemUTA {
  id: number;
  title: string;
  type: string[];
  description: string;
  releaseTime: number;
  language: string;
  url: string;
}

export interface GetAnnouncementsResponseUTA {
  totalNumber: number;
  totalPage: number;
  pageNumber: number;
  pageSize: number;
  list: AnnouncementItemUTA[];
}

export interface CurrencyChainUTA {
  chainName: string;
  minWithdrawSize: string | null;
  minDepositSize: string | null;
  withdrawFeeRate: string;
  minWithdrawFee: string;
  isWithdrawEnabled: boolean;
  isDepositEnabled: boolean;
  confirms?: number;
  preConfirms: number;
  contractAddress?: string;
  withdrawPrecision: number;
  maxWithdrawSize: string | null;
  maxDepositSize: string | null;
  needTag: boolean;
  /** @deprecated UTA V2 renamed to chain (2026.08.27) */
  chainId?: string;
  /** UTA V2 chain identifier (2026.08.27). Replaces chainId. */
  chain?: string;
  addressRegex?: string;
  memoRegex?: string;
  depositFeeRate?: string;
  depositTierFee?: string;
  fixedDepositFee?: string;
  maxDepositFee?: string;
  maxWithdrawFee?: string;
  isMemoRequired?: boolean;
}

export interface GetCurrencyResponseUTA {
  currency: string;
  name: string;
  fullName: string;
  precision: number;
  confirms?: number | null;
  contractAddress?: string | null;
  /** Removed from UTA V2 Get Currencies currency-level payload (2026.08.27) */
  isMarginEnabled?: boolean;
  /** Removed from UTA V2 Get Currencies currency-level payload (2026.08.27) */
  isDebitEnabled?: boolean;
  /** UTA V2 chain list (2026.08.27). Replaces items. */
  list: CurrencyChainUTA[];
  /** @deprecated UTA V2 renamed to list */
  items?: CurrencyChainUTA[];
}

export type GetCurrenciesResponseUTA = GetCurrencyResponseUTA[];

export interface SymbolUTA {
  symbol: string;
  name?: string;
  baseCurrency: string;
  quoteCurrency: string;
  market?: string;
  minBaseOrderSize?: string;
  minQuoteOrderSize?: string;
  maxBaseOrderSize?: string | number;
  maxQuoteOrderSize?: string;
  baseOrderStep?: string;
  quoteOrderStep?: string;
  tickSize?: string | number;
  feeCurrency?: string;
  tradingStatus?:
    | string
    | 'TradingEnabled'
    | 'TradingDisabled'
    | 'Init'
    | 'Open'
    | 'PrepareSettled'
    | 'BeingSettled'
    | 'Settled'
    | 'Paused'
    | 'Closed'
    | 'CancelOnly';
  marginMode?: string;
  priceLimitRatio?: string;
  /** UTA V2: classA / classB / classC. Numeric 1/2/3 remains on older payloads. */
  feeCategory?: number | 'classA' | 'classB' | 'classC' | string;
  makerFeeCoefficient?: string;
  takerFeeCoefficient?: string;
  /** Whether the instrument is marked as ST. Applicable to spot and futures. */
  st?: boolean;
  settlementCurrency?: string;
  contractType?: string;
  isInverse?: boolean;
  launchTime?: number;
  expiryTime?: number | string | null;
  settlementTime?: number | string | null;
  maxPrice?: string | number;
  lotSize?: string | number;
  /**
   * Unit size. As of 2026.01.12:
   * - For inverse contracts: changed from -1 to 1 (1 contract = 1 USD)
   * - For Futures: unitSize indicates contract size
   */
  unitSize?: string | number;
  makerFeeRate?: string | number;
  takerFeeRate?: string | number;
  settlementFeeRate?: string | number | null;
  maxLeverage?: number | string;
  indexSourceExchanges?: string[];
  k?: string | number;
  m?: string | number;
  f?: string | number;
  mmrLimit?: string | number;
  mmrLevConstant?: string | number;
  alertRiskRatio?: string;
  liquidationRiskRatio?: string;
  baseBorrowEnable?: boolean | string;
  quoteBorrowEnable?: boolean | string;
  baseTransferInEnable?: boolean | string;
  quoteTransferInEnable?: boolean | string;
  /** Display symbol for Futures (added 2025.12.26 & 2026.01.12) */
  displaySymbol?: string;
  /** Display base currency for Futures (added 2025.12.26 & 2026.01.12) */
  displayBaseCurrency?: string;
  maxMarketOrderSize?: string;
  preMarketToPerpDate?: number | string | null;
  minFunds?: string;
  callauctionIsEnabled?: boolean;
  callauctionPriceFloor?: string | null;
  callauctionPriceCeiling?: string | null;
  callauctionFirstStageStartTime?: number | string | null;
  callauctionSecondStageStartTime?: number | string | null;
  callauctionThirdStageStartTime?: number | string | null;
  tradingStartTime?: number | string | null;
}

export interface GetSymbolResponseUTA {
  tradeType: string;
  list: SymbolUTA[];
}

export interface TickerUTA {
  symbol: string;
  name?: string;
  bestBidPrice: string;
  bestBidSize: string;
  bestAskPrice: string;
  bestAskSize: string;
  high: string;
  low: string;
  baseVolume: string;
  quoteVolume: string;
  lastPrice: string;
  open: string;
  size: string;
  /** Absolute price change over 24h (as of 2026.07.01) */
  priceChange?: string;
  /** Relative price change over 24h, e.g. 0.0036 = 0.36% (as of 2026.07.01) */
  priceChangePercent?: string;
  /** Index price (Futures tickers; as of 2026.07.01) */
  indexPrice?: string;
  /** Mark price (Futures tickers; as of 2026.07.01) */
  markPrice?: string;
}

/** Fiat prices keyed by currency symbol (UTA Get Fiat Price) */
export type GetFiatPriceResponseUTA = Record<string, string>;

export interface GetTickerResponseUTA {
  tradeType: string;
  /** Timestamp in nanoseconds (as of 2026.01.12); may exceed Number.MAX_SAFE_INTEGER and lose precision after JSON.parse. */
  ts: number;
  list: TickerUTA[];
}

export interface TradeUTA {
  /** Numeric values may exceed Number.MAX_SAFE_INTEGER and lose precision after JSON.parse; use the string tradeId for exact IDs. */
  sequence: string | number;
  tradeId: string;
  price: string;
  size: string;
  side: 'BUY' | 'SELL';
  /** Timestamp in nanoseconds; may exceed Number.MAX_SAFE_INTEGER and lose precision after JSON.parse. */
  ts: number;
  /** Whether it is an RPI trade (Futures only) */
  isRpiTrade?: boolean;
}

export interface GetTradesResponseUTA {
  tradeType: string;
  list: TradeUTA[];
}

export interface GetOrderBookResponseUTA {
  tradeType: string;
  symbol: string;
  /** Sequence number. Changed from string to number for Spot as of 2026.01.17 */
  sequence: number;
  /**
   * Bids array, ordered from high to low.
   * When rpiFilter=0 (or not set): each entry is [price, size]
   * When rpiFilter=1: each entry is [price, noneRPISize, RPISize]
   * As of 2026.01.17: All values are strings
   */
  bids: string[][];
  /**
   * Asks array, ordered from low to high.
   * When rpiFilter=0 (or not set): each entry is [price, size]
   * When rpiFilter=1: each entry is [price, noneRPISize, RPISize]
   * As of 2026.01.17: All values are strings
   */
  asks: string[][];
  /** Timestamp in nanoseconds (Futures only); may exceed Number.MAX_SAFE_INTEGER and lose precision after JSON.parse. */
  ts?: number;
}

export interface GetKlinesResponseUTA {
  tradeType: string;
  symbol: string;
  list: string[][]; // [time, open, close, high, low, volume, turnover]
}

export interface GetCurrentFundingRateResponseUTA {
  symbol: string;
  nextFundingRate: number | string;
  fundingTime: number;
  fundingRateCap: number | string;
  fundingRateFloor: number | string;
  /** Current funding settlement interval (ms); as of 2026.04.19 */
  currentGranularity: number;
  /** New interval after change (ms); as of 2026.04.19 */
  newGranularity: number;
  /** When newGranularity takes effect (ms); as of 2026.04.19 */
  newGranularityStartTime: number;
}

export interface GetIndexPriceDecompositionUTA {
  exchange: string;
  price: string;
  weight: string;
}

export interface GetIndexPriceItemUTA {
  symbol: string;
  granularity: number;
  ts: number;
  indexPrice: string;
  decompositionList?: GetIndexPriceDecompositionUTA[];
}

export interface GetIndexPriceResponseUTA {
  items: GetIndexPriceItemUTA[];
}

export interface FundingRateHistoryItemUTA {
  fundingRate: number;
  ts: number;
}

export interface GetHistoryFundingRateResponseUTA {
  symbol: string;
  list: FundingRateHistoryItemUTA[];
}

export interface ModifyMarginCrossLeverageResponseUTA {
  currency?: string;
  leverage?: string;
}

/** One row from Get Leverage (UTA) — margin uses currency, futures uses symbol */
export interface GetLeverageItemUTA {
  leverage: string;
  marginMode: string;
  currency?: string;
  symbol?: string;
}

export interface PrivateFundingFeeHistoryItemUTA {
  symbol: string;
  marginMode: 'CROSS' | 'ISOLATED';
  fundingRate: string;
  markPrice: string;
  size: string;
  positionValue: string;
  fundingFee: string;
  settleCurrency: string;
  settlementTime: number;
}

export interface GetPrivateFundingFeeHistoryResponseUTA {
  lastId: number;
  items: PrivateFundingFeeHistoryItemUTA[];
}

export interface GetBorrowingRatesAndLimitsResponseUTA {
  currentRateHourly: string;
  currentRateDaily: string;
  borrowLimitTotal: string;
  borrowLimitTotalHold: string;
  borrowLimitHold: string;
  interestFreeBorrowLimit: string;
}

export interface BorrowableCurrencyUTA {
  currency: string;
}

export interface GetCrossMarginConfigResponseUTA {
  maxLeverage: number;
  alertRiskRatio: string;
  liquidationRiskRatio: string;
  currencyList: string[];
}

export interface GetServiceStatusResponseUTA {
  tradeType: string;
  serverStatus: 'open' | 'close' | 'cancelonly';
  msg: string;
}

/**
 * Account Response Types
 */

export interface SmallBalanceCurrencyUTA {
  currency: string;
  amount: string;
  /** Estimated KCS amount */
  targetAmount: string;
  /** Estimated fee in KCS */
  feeAmount: string;
}

export interface GetSmallBalanceCurrenciesResponseUTA {
  targetCurrency: string[];
  /** Total estimated KCS amount */
  totalTargetAmount?: string;
  currencies: SmallBalanceCurrencyUTA[];
}

export interface SmallBalanceConversionItemUTA {
  currency: string;
  amount: string;
  /** Converted KCS amount before fees */
  targetAmount: string;
  /** Fee in KCS */
  feeAmount: string;
  status: 'PROCESSING' | 'SUCCESS' | 'FAILURE';
}

export interface SmallBalanceOrderHistoryItemUTA {
  orderId: string;
  /** Historical orders may omit this value */
  clientOrderId?: string;
  accountType: 'FUNDING' | 'SPOT';
  targetCurrency: 'KCS';
  /** Net KCS amount after fees. Returns 0 while the order is UNFINISHED. */
  totalTargetAmount: string;
  status: 'UNFINISHED' | 'FINISHED';
  /** Order creation timestamp in milliseconds */
  orderTime: number;
  items: SmallBalanceConversionItemUTA[];
}

export interface SmallBalanceOrderUTA extends SmallBalanceOrderHistoryItemUTA {
  clientOrderId: string;
}

export interface GetSmallBalanceOrderHistoryResponseUTA {
  currentPage: number;
  pageSize: number;
  totalNum: number;
  totalPage: number;
  items: SmallBalanceOrderHistoryItemUTA[];
}

export interface AccountCurrencyUTA {
  currency: string;
  /** @deprecated UTA V2 renamed to locked (2026.08.27) */
  hold?: string;
  /** UTA V2 locked amount (2026.08.27). Replaces hold. */
  locked?: string;
  available: string;
  balance: string;
  equity: string;
  /** Platform-level margin collateral status (as of 2026.07.01) */
  collateralStatus?: string;
  /** Potential borrow reserved by open orders (UTA; as of 2026.04.19) */
  potentialBorrow?: string;
  liability?: string;
  totalCrossMargin?: string;
  crossPosMargin?: string;
  crossOrderMargin?: string;
  crossUnPnl?: string;
  isolatedPosMargin?: string;
  isolatedOrderMargin?: string;
  isolatedFundingFeeMargin?: string;
  isolatedUnPnl?: string;
  /** @deprecated UTA V2 renamed to liabilityPrincipal (2026.08.27) */
  liabilityPrinciple?: string;
  liabilityPrincipal?: string;
  liabilityInterest?: string;
  unrealisedPnl?: string;
}

export interface AccountDataUTA {
  accountSubtype?: string; // For ISOLATED (trading pair) or FUTURES (settlement currency)
  riskRatio?: string;
  currencies: AccountCurrencyUTA[];
}

export interface GetClassicAccountResponseUTA {
  accountType: string;
  ts: number;
  accounts: AccountDataUTA[];
}

export interface GetAccountOverviewResponseUTA {
  accountType: string;
  riskRatio: string;
  equity: string;
  liability: string;
  availableMargin: string;
  adjustedEquity: string;
  im: string;
  mm: string;
}

export interface SubAccountUserUTA {
  uid: number;
  /** @deprecated UTA V2 renamed to accounts (2026.08.27) */
  accountList?: {
    accountType:
      | 'FUNDING'
      | 'SPOT'
      | 'FUTURES'
      | 'CROSS'
      | 'ISOLATED'
      | 'OPTIONS'
      | 'UNIFIED';
    accountSubType: string | null;
    currencyList: AccountCurrencyUTA[];
  }[];
  /** UTA V2 accounts list (2026.08.27). Replaces accountList. OPTIONS removed. */
  accounts?: {
    accountType:
      | 'FUNDING'
      | 'SPOT'
      | 'FUTURES'
      | 'CROSS'
      | 'ISOLATED'
      | 'UNIFIED';
    /** UTA V2 renamed from accountSubType */
    subAccountType?: string | null;
    /** @deprecated UTA V2 renamed to subAccountType */
    accountSubType?: string | null;
    /** UTA V2 renamed from currencyList */
    currencies?: AccountCurrencyUTA[];
    /** @deprecated UTA V2 renamed to currencies */
    currencyList?: AccountCurrencyUTA[];
    /** UTA V2 renamed from liabilityPrinciple */
    liabilityPrincipal?: string;
    /** @deprecated UTA V2 renamed to liabilityPrincipal */
    liabilityPrinciple?: string;
  }[];
}

export interface GetSubAccountResponseUTA {
  ts: number;
  userList: SubAccountUserUTA[];
}

export interface GetTransferQuotasResponseUTA {
  currency: string;
  transferable: string;
  accountType: 'FUNDING' | 'SPOT' | 'FUTURES' | 'ISOLATED' | 'UNIFIED';
}

export interface FlexTransferResponseUTA {
  orderId: string;
  clientOid: string;
}

export interface SubAccountTransferPermissionUTA {
  subUid: string;
  subToSub: boolean;
}

export interface GetAccountModeResponseUTA {
  selfAccountMode: 'CLASSIC' | 'UNIFIED';
  unifiedSubAccount: number[];
  classicSubAccount: number[];
}

export interface FeeRateItemUTA {
  symbol: string;
  takerFeeRate: string;
  makerFeeRate: string;
}

export interface GetFeeRateResponseUTA {
  tradeType: string;
  list: FeeRateItemUTA[];
}

export interface AccountLedgerItemUTA {
  accountType:
    | 'FUNDING'
    | 'SPOT'
    | 'FUTURES'
    | 'CROSS'
    | 'ISOLATED'
    | 'UNIFIED';
  id: string;
  currency: string;
  direction: 'IN' | 'OUT';
  businessType: string;
  /** Change in funds balance. Always positive as of 2026.04.28; use direction (IN/OUT) for flow. */
  amount: string;
  balance: string;
  fee: string;
  tax: string;
  remark: string;
  /** Timestamp in nanoseconds (standardized as of 2026.01.12) */
  ts: number;
}

export interface GetAccountLedgerResponseUTA {
  lastId?: number;
  items?: AccountLedgerItemUTA[];
}

export type GetAccountLedgerResponseClassicUTA = AccountLedgerItemUTA[];

export interface InterestHistoryItemUTA {
  liability: string;
  interest: string;
  hourlyInterestRate: string;
  currency: string;
  ts: number;
  interestFreeLiability: string;
}

export interface GetInterestHistoryResponseUTA {
  items: InterestHistoryItemUTA[];
  lastId: number;
}

export interface DepositAddressUTA {
  address: string;
  memo?: string;
  /** @deprecated UTA V2 renamed to chain (2026.08.27) */
  chainId?: string;
  /** UTA V2 chain identifier (2026.08.27). Replaces chainId. */
  chain?: string;
  /** @deprecated UTA V2 renamed to toAccountType (2026.08.27) */
  to?: 'FUNDING' | 'SPOT' | 'UNIFIED';
  /** UTA V2 destination account type (2026.08.27). Replaces to. */
  toAccountType?: 'FUNDING' | 'SPOT' | 'UNIFIED';
  currency: string;
  contractAddress: string;
  chainName: string;
  expirationDate: string;
  remark?: string;
}

export interface WithdrawalQuotasUTA {
  currency: string;
  limitBTCAmount: string;
  usedBTCAmount: string;
  quotaCurrency: string;
  limitQuotaCurrencyAmount: string;
  usedQuotaCurrencyAmount: string;
  remainAmount?: string;
  availableAmount?: string;
  withdrawMinFee?: string;
  innerWithdrawMinFee?: string;
  /** UTA V2 remaining quota (2026.08.27). Replaces remainAmount. */
  remainingQuotaAmount?: string;
  /** UTA V2 available withdraw amount (2026.08.27). Replaces availableAmount. */
  availableWithdrawAmount?: string;
  /** UTA V2 min withdraw fee (2026.08.27). Replaces withdrawMinFee. */
  minWithdrawFee?: string;
  /** UTA V2 min inner withdraw fee (2026.08.27). Replaces innerWithdrawMinFee. */
  minInnerWithdrawFee?: string;
  withdrawMinSize: string;
  isWithdrawEnabled: boolean;
  precision: number;
  reason: string | null;
  lockedAmount: string;
  /** @deprecated UTA V2 renamed to chain (2026.08.27) */
  chainId?: string;
  /** UTA V2 chain identifier (2026.08.27). Replaces chainId. */
  chain?: string;
  chainName: string;
}

export interface SubmitWithdrawResponseUTA {
  withdrawalId: string;
}

export interface AddSubAccountResponseUTA {
  uid: number;
  subName: string;
  remarks: string;
  access: string;
}

export interface AddSubAccountApiResponseUTA {
  subName: string;
  remark: string;
  apiKey: string;
  apiSecret: string;
  apiVersion: number;
  passphrase: string;
  permission: string;
  ipWhitelist?: string;
  createdAt: number;
}

export interface KYCRegionUTA {
  code: string;
  enName: string;
}

export interface ApiKeyInfoUTA {
  uid: number;
  parentUid?: number;
  region: string;
  kycStatus: 0 | 1;
  subName?: string;
  remark: string;
  apiKey: string;
  apiVersion: number;
  permission: string;
  ipWhitelist?: string;
  isMaster: boolean;
  createdAt: number;
  expiredAt?: number | null;
  thirdPartyApp?: string;
  siteType?: 'global' | 'turkey' | 'australia' | 'europe' | 'thailand';
}

/**
 * Order Response Types
 */

export interface PlaceOrderResponseUTA {
  tradeType: 'SPOT' | 'FUTURES' | 'ISOLATED' | 'CROSS' | 'MARGIN';
  orderId: string;
  clientOid: string;
  /** Timestamp when system completes order request in nanoseconds. Classic mode not supported */
  ts?: number;
  /** Borrow amount. Unified mode not supported */
  borrowSize?: string;
  /** Loan order ID. Unified mode not supported */
  loanApplyId?: string;
}

export interface BatchPlaceOrderItemResponseUTA {
  orderId?: string;
  clientOid?: string;
  symbol?: string;
  code?: string;
  msg?: string;
}

export interface BatchPlaceOrderResponseUTA {
  tradeType: 'SPOT' | 'FUTURES' | 'ISOLATED' | 'CROSS' | 'MARGIN';
  items: BatchPlaceOrderItemResponseUTA[];
}

export interface OrderDetailsUTA {
  tradeType: 'SPOT' | 'FUTURES' | 'ISOLATED' | 'CROSS' | 'MARGIN';
  orderId: string;
  clientOid: string;
  /**
   * Order status:
   * - 0: notTriggered (conditional order, not triggered)
   * - 1: triggered (conditional order, triggered but not live)
   * - 2: live (not filled)
   * - 3: filled (fully filled)
   * - 4: partial filled (partially filled, still active)
   * - 5: canceled (no fills, fully canceled)
   * - 6: partial canceled (partially filled, remainder canceled)
   * Changed from String to Number for UTA as of 2026.01.17
   */
  status: number;
  filledSize: string;
  avgPrice: string;
  fee: string;
  feeCurrency: string;
  tax: string;
  tradeId: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  positionSide?: 'BOTH' | 'LONG' | 'SHORT';
  orderType: 'LIMIT' | 'MARKET';
  size: string;
  sizeUnit: 'BASECCY' | 'QUOTECCY' | 'UNIT';
  price: string;
  leverage?: string;
  reduceOnly?: boolean;
  marginMode?: 'ISOLATED' | 'CROSS';
  stp?: 'DC' | 'CO' | 'CN' | 'CB' | '';
  /**
   * Time in Force. Added 'RPI' as of 2025.01.02
   */
  timeInForce: 'GTC' | 'IOC' | 'GTT' | 'FOK' | 'RPI';
  /** UTA V1+V2: enum value instead of descriptive cancellation reason (2026.08.27) */
  cancelReason?: number | string;
  cancelSize: string;
  cancelAfter?: number;
  triggerDirection?: 'UP' | 'DOWN';
  triggerPrice?: string;
  triggerPriceType?: 'TP' | 'IP' | 'MP';
  tpTriggerPrice?: string;
  tpTriggerPriceType?: 'TP' | 'IP' | 'MP';
  tpOrderPrice?: string;
  slTriggerPrice?: string;
  slTriggerPriceType?: 'TP' | 'IP' | 'MP';
  slOrderPrice?: string;
  postOnly?: boolean;
  tags?: string;
  /** Broker tag, max 50 chars (2026.09.21) */
  brokerTag?: string;
  triggerOrderId?: string;
  /** Order creation time in nanoseconds (standardized as of 2026.01.12) */
  orderTime: number;
  /** Latest order update time in nanoseconds (standardized as of 2026.01.12) */
  updatedTime: number;
}

export interface GetOpenOrderListResponseUTA {
  pageNumber: number;
  pageSize?: number;
  totalNum?: number;
  totalPage?: number;
  tradeType: 'SPOT' | 'FUTURES' | 'ISOLATED' | 'CROSS' | 'MARGIN';
  items: OrderDetailsUTA[];
}

export interface GetOrderHistoryResponseUTA {
  lastId: number;
  tradeType: 'SPOT' | 'FUTURES' | 'ISOLATED' | 'CROSS' | 'MARGIN';
  items: OrderDetailsUTA[];
}

export interface TradeHistoryItemUTA {
  tradeId: string;
  orderId: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  positionSide?: 'BOTH' | 'LONG' | 'SHORT';
  type: 'LIMIT' | 'MARKET';
  price: string;
  size: string;
  sizeUnit: 'BASECCY' | 'QUOTECCY' | 'UNIT';
  value: string;
  feeRate: string;
  fee: string;
  feeCurrency: string;
  tax: string;
  /** e.g. NORMAL, ADL. When ADL, liquidityRole is empty (as of 2026.08.12) */
  fillType?: string;
  /** Empty when fillType is ADL (as of 2026.08.12) */
  liquidityRole?: 'TAKER' | 'MAKER' | '';
  /** @deprecated Prefer liquidityRole */
  liquidity?: 'TAKER' | 'MAKER' | '';
  /** Execution time in nanoseconds (standardized as of 2026.01.12) */
  executionTime: number;
  /** Whether it is an RPI trade (added 2025.01.02, Futures only) */
  isRpiTrade?: boolean;
  /**
   * Fill PnL. Empty string when data is before 2026.09.05 (UTC-8) (2026.09.21).
   * When fillType is ADL/LIQUID/SETTLEMENT, size is a positive value (2026.08.20).
   */
  fillPnl?: string;
  clientOid?: string;
  marginMode?: 'ISOLATED' | 'CROSS';
  tradeType?: 'SPOT' | 'FUTURES' | 'ISOLATED' | 'CROSS' | 'MARGIN';
  orderType?: 'LIMIT' | 'MARKET';
}

export interface AmendOrderResponseUTA {
  orderId: string;
  clientOid: string | null;
}

export interface GetTradeHistoryResponseUTA {
  lastId: number;
  tradeType: 'SPOT' | 'FUTURES' | 'ISOLATED' | 'CROSS' | 'MARGIN';
  items: TradeHistoryItemUTA[];
}

export interface CancelOrderResponseUTA {
  tradeType: 'SPOT' | 'FUTURES' | 'ISOLATED' | 'CROSS' | 'MARGIN';
  orderId?: string;
  clientOid?: string;
  /** Timestamp when system completes order cancellation request (nanoseconds). Only for unified accounts */
  ts?: number;
}

export interface BatchCancelOrderItemResponseUTA {
  code?: string;
  msg?: string;
  orderId?: string;
  clientOid?: string;
  /** Timestamp when system completes order cancellation request (nanoseconds). Not supported for classic accounts */
  ts?: number;
}

export interface BatchCancelOrdersResponseUTA {
  tradeType: 'SPOT' | 'FUTURES' | 'ISOLATED' | 'CROSS' | 'MARGIN';
  items: BatchCancelOrderItemResponseUTA[];
}

/** Batch cancel by symbol - Classic response (orderId list) */
export interface BatchCancelOrdersBySymbolItemClassicUTA {
  orderId: string;
}

/** Batch cancel by symbol - UTA response (full result per order) */
export interface BatchCancelOrdersBySymbolItemUTA {
  code?: string;
  msg?: string;
  orderId?: string;
  ts?: number;
  clientOid?: string | null;
}

export interface BatchCancelOrdersBySymbolResponseUTA {
  tradeType: 'SPOT' | 'FUTURES' | 'MARGIN';
  ts?: number;
  items:
    | BatchCancelOrdersBySymbolItemClassicUTA[]
    | BatchCancelOrdersBySymbolItemUTA[];
}

export interface DCPResponseUTA {
  tradeType: 'SPOT' | 'FUTURES' | 'MARGIN';
  symbol: string[]; // Empty means effective for all symbols
  systemTime: number; // Time when system received request (in seconds)
  triggerTime: number; // Trigger cancellation time (in seconds)
}

/** UTA V2 account-level DCP configuration (not symbol-scoped). */
export interface UnifiedDCPResponseUTA {
  tradeType: 'SPOT' | 'MARGIN' | 'FUTURES' | '';
  systemTime: number; // Seconds
  timeout: number; // Seconds
  triggerTime: number; // Seconds
}

/**
 * Position Response Types
 */

export interface PositionUTA {
  id: string;
  symbol: string;
  marginMode: 'CROSS' | 'ISOLATED';
  size: string; // Positive = long, negative = short
  entryPrice: string;
  positionValue: string;
  /** Margin occupied by the futures position */
  positionMargin: string;
  markPrice: string;
  leverage: string;
  unrealizedPnL: string;
  realizedPnL: string;
  initialMargin: string;
  mmr: string; // Maintenance Margin Rate
  maintenanceMargin: string;
  /** Timestamp when position was first opened (nanoseconds, standardized as of 2026.01.12) */
  creationTime: number;
  /** Latest position update time (leverage/size changes). Added 2026.08.12 */
  updateTime?: number;
  /** Estimated liquidation price (as of 2026.04.09) */
  liquidationPrice: string;
  /** ADL ranking percentile (0.12 = 12%). Added 2026.05.15 */
  adlPercentage: string;
  /** Isolated futures risk ratio (0.65 = 65%). Empty for cross margin positions */
  riskRatio: string;
}

export interface PositionHistoryItemUTA {
  closeId: string;
  symbol: string;
  marginMode: 'CROSS' | 'ISOLATED';
  side: 'LONG' | 'SHORT';
  entryPrice: string;
  closePrice: string;
  avgClosePrice: string;
  maxSize: string;
  leverage: string;
  realizedPnL: string;
  fee: string;
  tax: string;
  fundingFee: string;
  /** Position opening timestamp (nanoseconds, standardized as of 2026.01.12) */
  creationTime: number;
  /** Position closing timestamp (nanoseconds, standardized as of 2026.01.12) */
  closingTime: number;
}

export interface GetPositionsHistoryResponseUTA {
  items: PositionHistoryItemUTA[];
  lastId?: number;
}

/** Row from Get Third-Party Custody Currencies */
export interface ThirdPartyCustodyCurrencyUTA {
  custodian: string;
  currency: string;
  precision: number;
}

/** Row from Get Third-Party Custody Account Currency Limits */
export interface ThirdPartyCustodyQuotaUTA {
  custodian: string;
  currency: string;
  /** Remaining custodial quota (shared across custodian sub-accounts under master) */
  custodyQuota: string;
}

export interface PositionTierUTA {
  symbol: string;
  tier: number; // Current tier of user
  maxSize: string; // Upper limit (USDT) (included)
  minSize: string; // Lower limit (USDT)
  maxLeverage: string;
  initialMarginRate: string;
  maintainMarginRate: string;
}

export interface BatchModifyMarginModeItemUTA {
  symbol: string;
  marginMode: string;
  code: string;
  msg: string;
}

export interface BatchModifyMarginModeResponseUTA {
  ts: number;
  items: BatchModifyMarginModeItemUTA[];
}

export interface ModifyIsolatedFuturesMarginResponseUTA {
  ts: number;
}

export interface RateLimitItemUTA {
  uid: string;
  rate: number;
}

export interface GetRateLimitResponseUTA {
  list: RateLimitItemUTA[];
}

export interface GetRateLimitCapResponseUTA {
  vipLevel: number;
  mainRateLimit: number;
  subRateLimit: number;
  allocatedQuota: number;
  remainingQuota: number;
  defaultQuota: number;
}

export interface SetSubAccountsRateLimitResultUTA {
  uid: string;
  rate: number;
  code: string;
  msg: string;
}

export interface SetSubAccountsRateLimitResponseUTA {
  items: SetSubAccountsRateLimitResultUTA[];
}

export interface SubAccountListItemUTA {
  userId: string | null;
  uid: number;
  subName: string;
  status: number;
  type: number;
  access: string;
  createdAt: number;
  remarks?: string;
  tradeTypes: string[];
  openedTradeTypes: string[];
}

export interface GetSubAccountListResponseUTA {
  currentPage: number;
  pageSize: number;
  totalNum: number;
  totalPage: number;
  items: SubAccountListItemUTA[];
}

export interface SetKcsFeeDeductionResponseUTA {
  enabled: boolean;
}

export interface DepositHistoryItemUTA {
  id: string;
  currency: string;
  status: string;
  address: string;
  memo?: string;
  isInner: boolean;
  amount: string;
  fee: string;
  walletTxId?: string | null;
  createdAt: number;
  updatedAt: number;
  remark?: string;
  arrears?: boolean;
  subStatus?: string | null;
  url?: string | null;
  statusRemark?: string;
  preConfirms?: number;
  confirms?: number;
  currentConfirms?: number;
  chainId?: string;
}

export interface GetDepositHistoryResponseUTA {
  currentPage: number;
  pageSize: number;
  totalNum: number;
  totalPage: number;
  items: DepositHistoryItemUTA[];
}

export interface WithdrawalHistoryItemUTA {
  id: string;
  currency: string;
  status: string;
  address: string;
  memo?: string;
  isInner: boolean;
  amount: string;
  fee: string;
  failureReason?: string;
  failureReasonMsg?: string | null;
  walletTxId?: string | null;
  createdAt: number;
  updatedAt: number;
  remark?: string;
  subStatus?: string | null;
  chainId?: string;
}

export interface GetWithdrawalHistoryResponseUTA {
  currentPage: number;
  pageSize: number;
  totalNum: number;
  totalPage: number;
  items: WithdrawalHistoryItemUTA[];
}

export interface InterestRateIndexItemUTA {
  ts: number;
  symbol: string;
  interestRate: string;
}

export interface GetInterestRateIndexResponseUTA {
  items: InterestRateIndexItemUTA[];
  lastId?: number;
}

export interface GetTradeStatisticsResponseUTA {
  spot: { turnoverOf24h: string };
  futures: { turnoverOf24h: string };
}

export interface GetCallAuctionInfoResponseUTA {
  symbol: string;
  estimatedPrice: string;
  estimatedSize: string;
  sellOrderRangeLowPrice: string;
  sellOrderRangeHighPrice: string;
  buyOrderRangeLowPrice: string;
  buyOrderRangeHighPrice: string;
  time: number;
}
