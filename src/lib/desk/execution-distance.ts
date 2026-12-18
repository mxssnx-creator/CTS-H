import type { Side } from "./process.ts";

export function hyperliquidPerpTick(price: number, sizeDecimals: number) {
  if (!(Number.isFinite(price) && price > 0) || !Number.isInteger(sizeDecimals) || sizeDecimals < 0 || sizeDecimals > 6)
    throw new Error("Invalid perpetual price or size precision.");
  return Math.min(1, Math.max(10 ** (Math.floor(Math.log10(price)) - 4), 10 ** (sizeDecimals - 6)));
}

/** Exit in executable quote units. Costs are charged on both actual leg notionals. */
export function breakEvenExit(entry: number, side: Side, fee: number, slippage: number) {
  return entry * (1 + side * fee) / ((1 - side * fee) * (1 - side * slippage));
}

export function targetDistanceFloor(args: {
  mid: number; bid: number; ask: number; side: Side; fee: number; slippage: number; sizeDecimals?: number;
}) {
  const { mid,bid,ask,side,fee,slippage,sizeDecimals }=args;
  const entry=(side>0?ask:bid)*(1+side*slippage);
  const exit=breakEvenExit(entry,side,fee,slippage);
  const tick=sizeDecimals===undefined?0:hyperliquidPerpTick(mid,sizeDecimals);
  const halfSpread=(ask-bid)/2;
  const tpDistance=Math.max(0,side*(exit-mid)+halfSpread,tick);
  return { breakEvenQuote:exit, spreadBps:10_000*(ask-bid)/mid,
    minMidTargetBps:10_000*tpDistance/mid, minMidStopBps:10_000*(halfSpread+tick)/mid, tick };
}

export function protectedBracket(args: {
  side: Side; mid: number; entry: number; closeNow: number; fee: number; slippage: number;
  target: number; stop: number; minRewardRisk: number; sizeDecimals?: number; makerTargetFee?: number;
}) {
  const { side,mid,entry,closeNow,fee,slippage,minRewardRisk,sizeDecimals }=args;
  let { target,stop }=args;
  if (sizeDecimals!==undefined) {
    const targetTick=hyperliquidPerpTick(target,sizeDecimals);
    const stopTick=hyperliquidPerpTick(stop,sizeDecimals);
    target=side*Math.ceil(side*target/targetTick-1e-10)*targetTick;
    stop=-side*Math.ceil(-side*stop/stopTick-1e-10)*stopTick;
  }
  if (!(target>0&&stop>0) || side*(mid-stop)<=0 || side*(closeNow-stop)<=0) return undefined;
  const entryFill=entry*(1+side*slippage);
  const targetFill=args.makerTargetFee===undefined ? target*(1-side*slippage) : target;
  const stopFill=stop*(1-side*slippage);
  const reward=side*(targetFill-entryFill) - (args.makerTargetFee===undefined
    ? fee*(targetFill+entryFill) : fee*entryFill+args.makerTargetFee*targetFill);
  const risk=side*(entryFill-stopFill)+fee*(stopFill+entryFill);
  if (!(reward>0&&risk>0) || reward<minRewardRisk*risk) return undefined;
  return {target,stop,reward,risk};
}
