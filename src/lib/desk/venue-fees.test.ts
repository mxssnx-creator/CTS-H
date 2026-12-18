import assert from "node:assert/strict";
import test from "node:test";
import { venueFeeSchedule } from "./venue-fees.ts";

test("contract maker and taker rates stay separate and missing fee values are never zero-filled",()=>{
  const results=venueFeeSchedule("https://open-api-vst.bingx.com",[
    {symbol:"BTC",takerFeeRate:"0.0005",makerFeeRate:"0.0002"},
    {symbol:"ETH",takerFeeRate:"",feeRate:null,makerFeeRate:""},
    {symbol:"SOL",feeRate:.0006,makerFeeRate:-.0001},
  ],["BTC","ETH","SOL"]);
  assert.deepEqual(results.BTC,{taker:.0005,maker:.0002,source:"contract"});
  assert.deepEqual(results.ETH,{taker:.0006,maker:null,source:"fallback"});
  assert.deepEqual(results.SOL,{taker:.0006,maker:-.0001,source:"contract"});
  assert.deepEqual(venueFeeSchedule("https://api.hyperliquid.xyz/info",[],["BTC"]).BTC,
    {taker:.00045,maker:.00015,source:"venue-baseline"});
});
