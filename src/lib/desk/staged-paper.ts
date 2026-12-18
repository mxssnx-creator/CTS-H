import { BOOK, LASTN, TAG, type Floors } from "./constants.ts";
import { CANDLE_INTERVALS, HOUR_MS, type CandleInterval } from "./intervals.ts";
import { lastClosedBar, REPLAY_WARMUP_BARS, type Bar, type LivePos } from "./process.ts";
import { createStagedSession, DEFAULT_EXEC_STAGE, DEFAULT_LAST_WINDOWS, DEFAULT_PERCENT_GRID, DEFAULT_STAGES,
  realVariantsForGrid, selectStageEntries, withStageManagement, type StageEntryIntent, type StageGate } from "./stages.ts";
import { DEFAULT_MANAGEMENT, type Management } from "./portfolio-sizing.ts";
import { DEFAULT_STAGED_RANGE_PF } from "./range-qualification.ts";
import type { StrategySettings } from "./strategies.ts";
import { takerRoundTripCost, type VenueFees } from "./venue-fees.ts";

type PaperMarket = { session: ReturnType<typeof createStagedSession>; lastClosed: number | undefined; cost: number };
type MarketBook = { symbol: string; bars: Bar[]; fees?: VenueFees };
type PaperScope = { system: string; connection: string };

export function stagedGatesForSettings(strategies:StrategySettings,floors:Floors):StageGate[] {
  const management: Management[] = DEFAULT_MANAGEMENT.flatMap((plan): Management[] => {
    if (plan.block && strategies.block && strategies.blockRatio>0) return [{...plan,block:{...plan.block,
      ratio:strategies.blockMode==="additive" ? Math.min(strategies.blockRatio,.75/plan.block.count) : strategies.blockRatio,
      mode:strategies.blockMode,targetShare:strategies.blockTargetShare}}];
    if (plan.dca && strategies.dca && strategies.dcaRatio>0) return [{...plan,dca:{
      count:Math.min(strategies.dcaLevels,Math.ceil(1/strategies.dcaStopShare)-1),
      ratio:Math.min(.25,strategies.dcaRatio),stopShare:strategies.dcaStopShare}}];
    if (plan.relateRatio && strategies.relate && strategies.relateRatio>0)
      return [{...plan,relateRatio:Math.min(.25,strategies.relateRatio)}];
    if (plan.axisRatio && strategies.axis && strategies.axisRatio>0) return [{...plan,axisRatio:strategies.axisRatio}];
    return [];
  });
  const stages:StageGate[]=DEFAULT_STAGES.map((stage,index)=>{
    const floor=index===0?Math.max(floors.base,floors.overall):
      index===1?floors.short:Math.max(floors.base,floors.short,floors.overall);
    const minPf=Math.max(stage.minPf,floor,strategies.minimumPf);
    let variants=stage.variants;
    const minSamples=stage.minSamples;
    let window=stage.window;
    if(index===DEFAULT_STAGES.length-1){
      const holdSamples=Math.min(LASTN.exec,strategies.autoHoldSamples);
      const pauseSamples=Math.min(LASTN.exec,strategies.autoPauseSamples);
      const stepped=(minimum:number,maximum:number,step:number)=>{
        const values:number[]=[];
        for(let value=minimum;value<=maximum+1e-9;value+=step) values.push(Math.round(value*100)/100);
        return values;
      };
      variants=realVariantsForGrid(
        strategies.autoHoldTime?stepped(strategies.autoHoldMinRatio,strategies.autoHoldMaxRatio,strategies.autoHoldStepRatio):[1],
        strategies.autoDirectionalPauses?stepped(strategies.autoPauseMinBars,strategies.autoPauseMaxBars,strategies.autoPauseStepBars):[],
      );
      variants=variants?.map(variant=>({...variant,minSamples:Math.max(stage.minSamples,
        strategies.autoHoldTime&&variant.holdMul!==1?holdSamples:stage.minSamples,
        strategies.autoDirectionalPauses&&variant.pause?pauseSamples:stage.minSamples)}));
      window=LASTN.exec;
    }
    if(index===DEFAULT_STAGES.length-1&&management.length) variants=withStageManagement(variants!,management);
    return {...stage,minPf,minSamples,window,variants,
      ...(strategies.autoPf?{autoPfPenalty:strategies.autoPfPenalty,autoPfSamples:strategies.autoPfSamples,
        autoPfRecalcSamples:strategies.autoPfRecalcSamples}:{autoPfPenalty:0,autoPfSamples:strategies.autoPfSamples,
        autoPfRecalcSamples:strategies.autoPfRecalcSamples})};
  });
  stages.push({...DEFAULT_EXEC_STAGE,variants:undefined,
    minPf:Math.max(DEFAULT_EXEC_STAGE.minPf,floors.base,floors.short,floors.overall,strategies.minimumPf),
    ...(strategies.autoPf?{autoPfPenalty:strategies.autoPfPenalty,autoPfSamples:strategies.autoPfSamples,
      autoPfRecalcSamples:strategies.autoPfRecalcSamples}:{autoPfPenalty:0,autoPfSamples:strategies.autoPfSamples,
      autoPfRecalcSamples:strategies.autoPfRecalcSamples})});
  return stages;
}

export function createStagedPaper(
  strategies: StrategySettings, floors: Floors,
  permissions: { normal: boolean; trailing: boolean; axis: boolean; block: boolean; dca: boolean; relate: boolean },
) {
  const { interval } = strategies;
  const step = CANDLE_INTERVALS[interval];
  const markets = new Map<string, PaperMarket>();
  const stages=stagedGatesForSettings(strategies,floors);
  let openings: StageEntryIntent[] | undefined;

  function append(book: MarketBook) {
    const latest = lastClosedBar(book.bars)?.t;
    if (latest === undefined) return undefined;
    let market = markets.get(book.symbol);
    const cost = takerRoundTripCost(book.fees);
    if (market && market.cost !== cost) market = undefined;
    if (market?.lastClosed === latest) return market;
    if (market?.lastClosed !== undefined && market.lastClosed > latest) return undefined;
    const closed = book.bars.filter((bar) => bar.t <= latest && bar.closed !== false);
    if (!closed.length) return undefined;
    let start = closed.length - 1;
    while (start > 0 && closed[start]!.t === closed[start - 1]!.t + step) start--;
    const continuous = closed.slice(start);
    if (market?.lastClosed !== undefined && continuous[0]!.t > market.lastClosed + step)
      market = undefined;
    if (!market) {
      const availablePreIntervals=Math.max(1,continuous.length-REPLAY_WARMUP_BARS);
      const preHours=Math.min(strategies.prehistoryDays*24,availablePreIntervals*step/HOUR_MS);
      market = {
        cost,
        session: createStagedSession({
          interval,
          preHours,
          equity: BOOK,
          retainReport: false,
          fastBrackets:true,
          lastWindows:DEFAULT_LAST_WINDOWS,
          rangePfFloors:DEFAULT_STAGED_RANGE_PF,
          percentGrid: DEFAULT_PERCENT_GRID,
          executionFilter: (indication, coordination, plan) =>
            (permissions.normal || indication !== "direction") &&
            (permissions.trailing || coordination === "fixed") &&
            (!plan?.axisRatio || permissions.axis) && (!plan?.block || permissions.block) &&
            (!plan?.dca || permissions.dca) && (!plan?.relateRatio || permissions.relate),
          indications: strategies.enabledIndications,
          maxHoldBars: Math.ceil(strategies.microHoldMinutes * 60_000 / step),
          volumeFactor: strategies.volumeFactor,
          costs: { [book.symbol]: cost },
          stages,
          auditIntent: (intent) => openings?.push(intent),
        }),
        lastClosed: undefined,
      };
      markets.set(book.symbol, market);
    }
    const previous = market.lastClosed;
    market.session.append(book.symbol, previous === undefined
      ? continuous
      : continuous.filter((bar) => bar.t > previous));
    market.lastClosed = latest;
    return market;
  }

  return function score(books: readonly MarketBook[], prices: Record<string, number>, now: number) {
    const intentTime = Math.floor((now - 3_000) / step) * step;
    const ready = new Set(books.map((book) => book.symbol));
    for (const symbol of markets.keys()) if (!ready.has(symbol)) markets.delete(symbol);
    const intents: StageEntryIntent[] = [];
    for (const book of books) {
      const market = append(book);
      if (market?.lastClosed !== intentTime - step || !(prices[book.symbol]! > 0)) continue;
      openings = intents;
      try {
        market.session.openAt(book.symbol, intentTime, prices[book.symbol]!);
      } finally {
        openings = undefined;
      }
    }
    return intents;
  };
}

export function selectStagedPaperPositions(
  intents: readonly StageEntryIntent[],
  owned: readonly LivePos[],
  scope: PaperScope,
  interval: CandleInterval,
  now: number,
  policy: { maxPositions: number; hedge: boolean; trailing: boolean; normal: boolean },
): LivePos[] {
  const permitted = intents.filter((intent) => intent.qty > 0 &&
    (policy.normal || intent.indication !== "direction") &&
    (policy.trailing || intent.coordination === "fixed"));
  return selectStageEntries(permitted, owned, policy).map((intent): LivePos => ({
    id: `x:${TAG}${scope.connection}:stage:${interval}:${intent.t}:${intent.lane}`,
    symbol: intent.symbol,
    side: intent.side,
    qty: intent.qty,
    roundTripCost: intent.roundTripCost,
    qtyBase: intent.qty,
    entry: intent.entry,
    mark: intent.entry,
    peak: intent.entry,
    sl: intent.stop,
    tp: intent.target,
    combo: intent.lane,
    indication: intent.indication,
    coordination: intent.coordination,
    configId: intent.lane,
    trailRules: intent.trail,
    ...(intent.plan ? {plan:{...intent.plan}} : {}),
    interval,
    maxHoldBars: intent.maxHoldBars,
    hold: 0,
    dca: 0,
    openedAt: now,
    system: scope.system,
    connection: scope.connection,
    type: "position",
  }));
}
