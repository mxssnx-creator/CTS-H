import { POSITION_RT_COST_PCT } from "./constants.ts";

export type VenueFees = { taker:number; maker:number|null; source:"contract"|"venue-baseline"|"fallback" };
export const HYPERLIQUID_PERP_FEES: VenueFees = { taker:.00045,maker:.00015,source:"venue-baseline" };
export const DEFAULT_TAKER_SLIPPAGE_BPS = 1;

export function takerRoundTripCost(fees?: VenueFees, slipBps = DEFAULT_TAKER_SLIPPAGE_BPS) {
  return 2 * ((fees?.taker ?? POSITION_RT_COST_PCT / 2) + slipBps / 10_000);
}

function decimalRate(input:unknown, signed:boolean) {
  if (typeof input!=="number" && (typeof input!=="string" || !input.trim())) return undefined;
  const rate=Number(input);
  return Number.isFinite(rate) && rate>=(signed ? -.01 : 0) && rate<.01 ? rate : undefined;
}

export function venueFeeSchedule(origin:string|undefined, contracts:readonly Record<string,unknown>[], symbols:readonly string[]) {
  const hyperliquid=Boolean(origin && new URL(origin).hostname==="api.hyperliquid.xyz");
  const rows=new Map(contracts.map(row=>[row.symbol,row]));
  return Object.fromEntries(symbols.map(symbol=>{
    if (hyperliquid) return [symbol,HYPERLIQUID_PERP_FEES] as const;
    const row=rows.get(symbol);
    const taker=decimalRate(row?.takerFeeRate,false) ?? decimalRate(row?.feeRate,false);
    const maker=decimalRate(row?.makerFeeRate,true) ?? null;
    const fees: VenueFees={taker:taker ?? POSITION_RT_COST_PCT/2,maker,source:taker===undefined ? "fallback" : "contract"};
    return [symbol,fees] as const;
  }));
}
