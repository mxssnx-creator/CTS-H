import { protectedBracket } from "./execution-distance.ts";
import { LASTN } from "./constants.ts";
import { lastExecutionPf } from "./execution-gate.ts";
import { profitFactor } from "./math.ts";
import { configuredPfFloor, validatePfFloors, type RangePfFloors } from "./range-qualification.ts";
import type { Bar } from "./process.ts";
import type { PortfolioIdea, Tactic } from "./portfolio-signals.ts";
import { createRecoveryLedger, exposureScopes, managementShares, sizingKeys, validManagement,
  type ExposureRules, type RecoveryRules, type SizingScope } from "./portfolio-sizing.ts";

export type PortfolioPolicy = {
  equity: number;
  notional: number;
  riskFraction: number;
  maxPositions: number;
  maxExposure: number;
  hourlyLoss: number;
  maxDrawdown: number;
  minimumPf: number;
  slippageBps: number;
  maxChaseBps: number;
  sliceRatio: number;
  dcaRatio: number;
  trailActivation: number;
  trailDistance: number;
  portfolioPf: number;
  tacticPf: number;
  minRewardRisk: number;
  hourlyProfit: number;
  matureEvidence: boolean;
  relationPf: number;
  axisRatio: number;
  axisPf: number;
  directionalShare: number;
  groupShare: number;
  minSizeRatio: number;
  maxSizeRatio: number;
  lossStreak: number;
  pauseMinutes: number;
  evidenceScope: "tactic" | "source";
  relationEvidence?: "pooled" | "independent";
  candidateRanking?: "pf" | "payoff";
  recentLanePf?: number;
  makerTargetFees?: Readonly<Record<string, number>>;
  passiveAdmission?: boolean;
  rangePfFloors?: RangePfFloors;
  bracketPfFloors?: RangePfFloors;
  directionalPauses?: {long:{win:number;loss:number};short:{win:number;loss:number}};
  recovery?: RecoveryRules;
  relationExposure?: ExposureRules;
};

export const PORTFOLIO_POLICY: PortfolioPolicy = {
  equity: 10_000, notional: 12, riskFraction: .008, maxPositions: 12,
  maxExposure: 144, hourlyLoss: 5, maxDrawdown: 20, minimumPf: 1.3,
  slippageBps: 1, maxChaseBps: 40, sliceRatio: .25, dcaRatio: .15,
  trailActivation: .55, trailDistance: .45, portfolioPf: 1.05, tacticPf: 1.05, minRewardRisk: .6, hourlyProfit: 0, matureEvidence: true,
  relationPf: 1.05, axisRatio: .35, axisPf: 1.5, directionalShare: .70, groupShare: .50,
  minSizeRatio:0, maxSizeRatio:2, lossStreak: 2, pauseMinutes: 5, evidenceScope:"tactic",
};

export type PaperQuote = { bid: number; ask: number; bidQty: number; askQty: number; fresh: boolean };
export type PaperMarket = { symbol: string; bar: Bar; funding?: number; quote?: PaperQuote; sizeDecimals?: number };
type EntryEvidence = { lane: number; requiredLanePf?:number; recentLane?: number; tactic?: number; portfolio?: number; symbolDirection?: number;
  tacticDirectionRegime?: number; portfolioDirection?: number };
type Position = {
  idea: PortfolioIdea;
  entry: number;
  stop: number;
  target: number;
  peak: number;
  qty: number;
  fees: number;
  funding: number;
  opened: number;
  budget: number;
  orderCap: number;
  riskNotional?: number;
  origin: number;
  recovery?: { multiplier: number; scopes: SizingScope[] };
  adds: number;
  blockAdds: number;
  dcaAdds: number;
  executions: number;
  reference: boolean;
  tacticReference: boolean;
  relationReference?: boolean;
  tacticRelationReference?: boolean;
  sizeDecimals?: number;
  axis: boolean;
  evidence?: EntryEvidence;
  exitRequested?: "source-exit" | "hour-lock" | "risk-halt";
};
type Lane = { accepted: number; history: number[]; position?: Position; audit?: ProcessedLane };
type ProcessedLane = { tactic: Tactic; source: string; range: string; exit: string; management?:string; bracketId?:string;
  signals: number; costRejected: number; missingEvidence: number; poorEvidence: number; recentRejected: number;
  tacticPaused: number; portfolioPaused: number; relationPaused: number; relationImmature: number; blocked: number;
  mature: number; admitted: number };
type LossPause = { losses: number; until: number };
type Counts = { signals: number; admitted: number; poorEvidence: number; recentRejected: number; missingEvidence: number; blocked: number; chase: number; portfolioPaused: number; tacticPaused: number; costRejected: number; relationPaused: number; relationImmature: number; winPaused: number; lossPaused: number; axis: number; relate: number };
export type PortfolioFill = {
  symbol: string; tactic: Tactic; source: string; opened: number; closed: number;
  net: number; executions: number; range: string; exitProfile: string; axis: boolean; evidence?: EntryEvidence;
  management?: string; bracketId?: string; blockAdds?: number; dcaAdds?: number; entryNotional?: number; recovery?: Position["recovery"];
  feePaid?: number; exitLiquidity?: "maker" | "taker";
  reason: "stop" | "target" | "time" | "boundary" | "source-exit" | "hour-lock" | "risk-halt";
};

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const laneKey = (idea: PortfolioIdea) => JSON.stringify([idea.symbol, idea.tactic, idea.source, idea.side, idea.exit ?? "trail",
  idea.range ?? "native", idea.management?.id,idea.bracketId]);

/** A ranking score only. PF admission still uses the original closed-trade gate. */
function estimatedPayoff(history: readonly number[]) {
  const mean = history.reduce((sum, net) => sum + net, 0) / history.length;
  const variance = history.reduce((sum, net) => sum + (net - mean) ** 2, 0) / (history.length - 1);
  return mean - Math.sqrt(variance / history.length);
}

export function createPaperPortfolio(
  fees: Readonly<Record<string, number>>,
  policy: PortfolioPolicy = PORTFOLIO_POLICY,
  timing: { frameMs: number; signalMaxAgeMs: number } = { frameMs: 60_000, signalMaxAgeMs: 60_000 },
) {
  if (!Number.isSafeInteger(timing.frameMs) || timing.frameMs < 1 ||
      !Number.isSafeInteger(timing.signalMaxAgeMs) || timing.signalMaxAgeMs < 1)
    throw new Error("Invalid portfolio event timing.");
  if ((policy.evidenceScope !== "tactic" && policy.evidenceScope !== "source") ||
      (policy.relationEvidence !== undefined && policy.relationEvidence !== "pooled" && policy.relationEvidence !== "independent") ||
      (policy.candidateRanking !== undefined && policy.candidateRanking !== "pf" && policy.candidateRanking !== "payoff") ||
      (policy.recentLanePf !== undefined && policy.recentLanePf !== 0 && !(policy.recentLanePf > 1)) ||
      typeof policy.matureEvidence !== "boolean" || Object.values(policy).some((n) => typeof n === "number" && !Number.isFinite(n)) || !(policy.equity > 0 && policy.notional > 0 &&
    policy.maxPositions >= 1 && Number.isInteger(policy.maxPositions) && policy.maxExposure > 0 &&
    policy.hourlyLoss > 0 && policy.maxDrawdown > 0 && policy.minimumPf > 1 &&
    policy.riskFraction > 0 && policy.riskFraction < 1 && policy.slippageBps >= 0 &&
    policy.maxChaseBps >= 0 && (policy.portfolioPf === 0 || policy.portfolioPf > 1) &&
    (policy.tacticPf === 0 || policy.tacticPf > 1) && (policy.relationPf === 0 || policy.relationPf > 1) &&
    policy.axisRatio >= 0 && policy.axisRatio <= 1 && policy.axisPf > 1 &&
    policy.directionalShare > 0 && policy.directionalShare <= 1 && policy.groupShare > 0 && policy.groupShare <= 1 &&
    policy.minSizeRatio >= 0 && policy.maxSizeRatio > 0 && policy.maxSizeRatio <= 2 &&
    policy.minSizeRatio <= policy.maxSizeRatio &&
    Number.isInteger(policy.lossStreak) && policy.lossStreak >= 1 && policy.pauseMinutes >= 0 &&
    policy.minRewardRisk >= 0 && policy.hourlyProfit >= 0 && policy.sliceRatio >= 0 && policy.sliceRatio < 1 &&
    policy.dcaRatio >= 0 && policy.dcaRatio < 1 && policy.trailActivation > 0 &&
    policy.trailActivation <= 1 && policy.trailDistance > 0 && policy.trailDistance <= 1)) {
    throw new Error("Invalid paper portfolio policy.");
  }
  if (Object.values(fees).some((fee) => !Number.isFinite(fee) || fee < 0 || fee >= .01))
    throw new Error("Invalid per-side fee.");
  if (Object.entries(policy.makerTargetFees ?? {}).some(([symbol,fee])=>fees[symbol]===undefined ||
      !Number.isFinite(fee) || fee<-.01 || fee>=.01)) throw new Error("Invalid maker fee schedule.");
  if (policy.passiveAdmission && !Object.keys(policy.makerTargetFees ?? {}).length)
    throw new Error("Passive admission requires known maker fees.");
  validatePfFloors(policy.rangePfFloors);
  validatePfFloors(policy.bracketPfFloors);
  if (policy.directionalPauses && [policy.directionalPauses.long,policy.directionalPauses.short].some(pause=>!pause ||
      ![pause.win,pause.loss].every(minutes=>Number.isFinite(minutes)&&minutes>=0))) throw new Error("Invalid directional pauses.");
  const lanes = new Map<string, Lane>();
  const activeShadows = new Set<Lane>();
  const positions = new Map<string, Position>();
  const referenceTape: number[] = [];
  const referenceOpen = new Set<string>();
  const tacticOpen = new Map<string, Set<string>>();
  const relationOpen = new Map<string, Set<string>>();
  const tacticTapes = new Map<string, number[]>();
  const related = new Map<string, number[]>();
  const recoveryLedger = policy.recovery ? createRecoveryLedger(policy.recovery) : undefined;
  const scopedExposure = exposureScopes(policy.relationExposure ?? {});
  const managementConfigs = new Map<string,string>();
  const pauses = new Map<string, LossPause>();
  const configPauses = new Map<string,{until:number;won:boolean}>();
  const tacticScope = (idea:PortfolioIdea) => idea.management || policy.evidenceScope === "source"
    ? JSON.stringify([idea.tactic,policy.evidenceScope === "source" ? idea.source : null,idea.management?.id]) : idea.tactic;
  const relationKeys = (idea: PortfolioIdea) => [
    JSON.stringify(["symbol",idea.symbol,idea.side]),
    JSON.stringify(["tactic",tacticScope(idea),idea.side,idea.regime]),
    JSON.stringify(["direction",idea.side]),
  ];
  const independentRelations = policy.relationEvidence === "independent";
  const reserveRelation = (scope: string, symbol: string) => {
    const ongoing = relationOpen.get(scope) ?? new Set<string>();
    if (ongoing.has(symbol) || ongoing.size >= policy.maxPositions) return false;
    ongoing.add(symbol);
    relationOpen.set(scope, ongoing);
    return true;
  };
  const noteRelation = (key: string, value: number) => {
    const tape = related.get(key) ?? [];
    remember(tape,value);
    related.set(key,tape);
  };
  const qualifiedPf = (rows: readonly number[]) => rows.length < 12 ? undefined
    : profitFactor(rows.reduce((sum,p) => sum + Math.max(0,p),0),
      rows.reduce((sum,p) => sum + Math.max(0,-p),0));
  const remember = (rows: number[], value: number) => {
    rows.push(value);
    if (rows.length > LASTN.exec) rows.shift();
  };
  const last = new Map<string, PaperMarket>();
  const fills: PortfolioFill[] = [];
  const processed = new Map<string,ProcessedLane>();
  const hours: { t: number; endEquity: number; pnl: number; closes: number }[] = [];
  const counts: Counts = { signals: 0, admitted: 0, missingEvidence: 0, poorEvidence: 0, recentRejected:0,
    blocked: 0, chase: 0, portfolioPaused: 0, tacticPaused: 0, costRejected: 0, relationPaused: 0, relationImmature: 0, winPaused:0,lossPaused: 0, axis: 0, relate:0 };
  const bps = policy.slippageBps / 10_000;
  let clock = -Infinity;
  let realized = 0, peak = policy.equity, drawdown = 0;
  let hour = -Infinity, equityAtHour = policy.equity, closesAtHour = 0;
  let drawdownHalted = false;
  let profitLocked = false;

  const executionPrice = (market: PaperMarket, side: number, fallback: number) =>
    market.quote ? (side > 0 ? market.quote.ask : market.quote.bid) : fallback;
  const liquidity = (market: PaperMarket, side: number) => !market.quote ? Infinity
    : !market.quote.fresh ? 0 : side > 0 ? market.quote.askQty : market.quote.bidQty;
  const executedPrice = (price: number, side: number) => price * (1 + side * bps);
  function pnl(position: Position, exit: number, fee: number) {
    return position.idea.side * position.qty * (exit - position.entry)
      - position.fees - position.qty * exit * fee + position.funding;
  }

  function add(position: Position, price: number, fraction: number, fee: number, riskShare = 1, available = Infinity) {
    if (!(fraction > 0)) return false;
    const actual = executedPrice(price, position.idea.side);
    const adverseExit = executedPrice(position.stop, -position.idea.side);
    const riskPerUnit = position.idea.side * (actual - adverseExit) + (actual + adverseExit) * fee;
    const budget = Math.min(position.orderCap,position.riskNotional ?? policy.notional) * policy.riskFraction * riskShare;
    const used = Math.max(0, -pnl(position, adverseExit, fee));
    const remaining = Math.max(0, position.orderCap - position.budget);
    let qty = Math.min(available, position.orderCap * fraction / actual, remaining / actual,
      riskPerUnit > 0 ? Math.max(0, budget - used) / riskPerUnit : Infinity);
    if (position.sizeDecimals !== undefined) {
      const lot = 10 ** position.sizeDecimals;
      qty = Math.floor(qty * lot) / lot;
    }
    if (!(qty > 1e-12)) return false;
    position.entry = (position.entry * position.qty + actual * qty) / (position.qty + qty);
    position.qty += qty;
    position.fees += actual * qty * fee;
    position.budget += actual * qty;
    position.executions++;
    return true;
  }

  function open(idea: PortfolioIdea, market: PaperMarket, t: number, orderCap: number, fee: number,
    bracket: {stop:number;target:number}, riskNotional?:number) {
    const price = executionPrice(market, idea.side, market.bar.o);
    const position: Position = {
      idea, entry: price, stop: bracket.stop, target: bracket.target, peak: price, qty: 0, fees: 0, funding: 0, opened: t,
      budget: 0, orderCap, origin:price, riskNotional, adds: 0, blockAdds:0, dcaAdds:0, executions: 0, reference: false, tacticReference: false,
      sizeDecimals: market.sizeDecimals, axis: false,
    };
    const seed = idea.management?.block || idea.management?.dca ? managementShares(idea.management).seed
      : 1 - (idea.style === "twap" ? policy.sliceRatio : idea.style === "grid" ? policy.dcaRatio : 0);
    return add(position, price, seed, fee, seed, liquidity(market, idea.side)) ? position : undefined;
  }

  function handle(position: Position, market: PaperMarket, fee: number, final: boolean, shadow: true): number | undefined;
  function handle(position: Position, market: PaperMarket, fee: number, final: boolean): PortfolioFill | undefined;
  function handle(position: Position, market: PaperMarket, fee: number, final: boolean, shadow = false): PortfolioFill | number | undefined {
    const { bar } = market;
    const { side } = position.idea;
    if (market.funding !== undefined && position.opened < bar.t)
      position.funding -= side * market.funding * position.qty * bar.o;
    const closingLimit = liquidity(market, -side);
    if (closingLimit < position.qty) return undefined;
    const openingPrice = executionPrice(market, side, bar.o);
    const closingPrice = executionPrice(market, -side, bar.c);
    const worst = market.quote ? closingPrice : side > 0 ? bar.l : bar.h;
    const best = market.quote ? closingPrice : side > 0 ? bar.h : bar.l;
    const management=position.idea.management;
    const block=management?.block,dca=management?.dca;
    if (position.adds < ((block?.count ?? 0)+(dca?.count ?? 0) || 1) && bar.t > position.opened && !final && !position.exitRequested &&
        side * (openingPrice - position.stop) > 0 && side * (position.target - openingPrice) > 0) {
      const referenceMove = side * (openingPrice / position.idea.reference - 1);
      const slice = position.idea.style === "twap" && bar.t >= position.opened + 2 * MINUTE &&
        referenceMove <= policy.maxChaseBps / 10_000;
      const reload = position.idea.style === "grid" && referenceMove <= -position.idea.stop * .4;
      const progress=side*(openingPrice-position.origin) / Math.abs(position.target-position.origin);
      const rung=block && position.blockAdds<block.count && progress >= block.targetShare * (position.blockAdds + 1) / block.count && progress <= block.targetShare;
      const draw=side*(position.origin-openingPrice)/ (position.origin*position.idea.stop);
      const average=dca && position.dcaAdds<dca.count && draw>=dca.stopShare*(position.dcaAdds+1);
      const managed=block || dca;
      const shares=managed ? managementShares(management!) : undefined;
      const fraction=shares ? (rung ? shares.block/block.count : average ? shares.dca/dca.count : 0)
        : slice ? policy.sliceRatio : reload ? policy.dcaRatio : 0;
      if (fraction) {
        // Size at the open before looking at this candle’s extremes.
        if (add(position, openingPrice, fraction, fee, 1,
          Math.min(liquidity(market, side), closingLimit - position.qty))) {
          position.adds++;
          if (rung) position.blockAdds++;
          else if (average || (!managed && reload)) position.dcaAdds++;
        }
      }
    }
    const stopHit = side * (worst - position.stop) <= 0;
    const makerFee=policy.makerTargetFees?.[position.idea.symbol];
    const rested=makerFee!==undefined && bar.t>position.opened;
    const passedTarget=side*(best-position.target);
    const targetHit=rested ? passedTarget>0 : !(policy.passiveAdmission && makerFee!==undefined) && passedTarget>=0;
    const expiry = bar.t + timing.frameMs >= position.opened + position.idea.hold * MINUTE;
    if (stopHit || targetHit || expiry || final || position.exitRequested) {
      const maker=rested && targetHit && !stopHit && !position.exitRequested;
      const exit = maker ? position.target : market.quote ? closingPrice
        : position.exitRequested ? bar.o
        : stopHit ? (side > 0 ? Math.min(bar.o,position.stop) : Math.max(bar.o,position.stop))
        : targetHit ? position.target : bar.c;
      const fill=maker ? exit : executedPrice(exit,-side);
      const closeFee=maker ? makerFee : fee;
      const net=pnl(position,fill,closeFee);
      if (shadow) return net;
      return { symbol: position.idea.symbol, tactic: position.idea.tactic, source: position.idea.source,
        opened: position.opened, closed: bar.t + timing.frameMs,
        net, executions:position.executions+1,
        feePaid:position.fees+position.qty*fill*closeFee,exitLiquidity:maker ? "maker" : "taker",
        range: position.idea.range ?? "native", exitProfile: position.idea.exit ?? "trail", axis: position.axis,
        evidence: position.evidence, management:position.idea.management?.id,bracketId:position.idea.bracketId,
        blockAdds:block ? position.blockAdds : undefined,dcaAdds:position.dcaAdds, entryNotional:position.budget, recovery:position.recovery,
        reason: position.exitRequested ?? (stopHit ? "stop" : targetHit ? "target" : expiry ? "time" : "boundary") };
    }
    position.peak = side > 0 ? Math.max(position.peak, best) : Math.min(position.peak, best);
    const distance = Math.abs(position.target - position.entry);
    const profile = position.idea.exit ?? "trail";
    const activation = profile === "runner" ? policy.trailActivation * .6 : policy.trailActivation;
    if (profile !== "fixed" && side * (position.peak - position.entry) > distance * activation) {
      const breakEven = (position.entry + side * (position.fees - position.funding) / position.qty) /
        ((1 - side * fee) * (1 - side * bps));
      const chase = position.peak - side * distance * policy.trailDistance;
      const desired = profile === "break-even" ? breakEven
        : side > 0 ? Math.max(chase, breakEven) : Math.min(chase, breakEven);
      const trial = side > 0 ? Math.min(desired, position.peak) : Math.max(desired, position.peak);
      position.stop = side > 0 ? Math.max(position.stop, trial) : Math.min(position.stop, trial);
    }
    return undefined;
  }

  function equityValue(open: boolean) {
    let value = policy.equity + realized;
    for (const [symbol, position] of positions) {
      const market = last.get(symbol)!;
      const side = -position.idea.side;
      value += pnl(position, executedPrice(executionPrice(market, side, open ? market.bar.o : market.bar.c), side),
        fees[symbol]!);
    }
    return value;
  }

  function step(markets: readonly PaperMarket[], ideas: readonly PortfolioIdea[], {
    enabled = true, final = false,
  }: { enabled?: boolean; final?: boolean } = {}) {
    const t = markets[0]?.bar.t;
    if (t === undefined || !Number.isFinite(t) || t <= clock || (clock !== -Infinity && t !== clock + timing.frameMs))
      throw new Error("Expected an increasing, contiguous market tape.");
    const frame = new Map<string, PaperMarket>();
    for (const m of markets) {
      const { bar, symbol, funding, quote } = m;
      if (frame.has(symbol) || fees[symbol] === undefined || bar.t !== t || bar.closed === false ||
          ![bar.o,bar.h,bar.l,bar.c].every((x) => Number.isFinite(x) && x > 0) ||
          bar.h < Math.max(bar.o,bar.c) || bar.l > Math.min(bar.o,bar.c) ||
          (funding !== undefined && !Number.isFinite(funding)) ||
          (m.sizeDecimals !== undefined && (!Number.isInteger(m.sizeDecimals) || m.sizeDecimals<0 || m.sizeDecimals>6)) ||
          (quote && (![quote.bid,quote.ask,quote.bidQty,quote.askQty].every(x => Number.isFinite(x) && x > 0) ||
            quote.bid >= quote.ask)))
        throw new Error(`Invalid or duplicated candle for ${symbol}.`);
      frame.set(symbol, m);
    }
    if (clock !== -Infinity && (frame.size !== last.size || [...last.keys()].some((symbol) => !frame.has(symbol))))
      throw new Error("Portfolio universe changed within the replay.");
    if (ideas.some((idea) => !idea.id || !idea.source || !Number.isFinite(idea.t) || idea.t > t ||
      (idea.side !== 1 && idea.side !== -1) || !Number.isFinite(idea.reference) || idea.reference <= 0 ||
      !Number.isFinite(idea.confidence) || idea.confidence < 0 || idea.confidence > 1 ||
      (idea.exit !== undefined && !["fixed","break-even","trail","runner"].includes(idea.exit)) ||
      !Number.isFinite(idea.hold) || idea.hold <= 0 || !Number.isFinite(idea.stop) ||
      idea.stop <= 0 || idea.stop >= 1 || !Number.isFinite(idea.target) || idea.target <= 0 || idea.target >= 1))
      throw new Error("Invalid or future portfolio idea.");
    const newManagementConfigs=new Map<string,string>();
    const checkedManagement=new Set<NonNullable<PortfolioIdea["management"]>>();
    for (const {management} of ideas) {
      if (!management || checkedManagement.has(management)) continue;
      const signature=JSON.stringify(management);
      const prior=managementConfigs.get(management.id) ?? newManagementConfigs.get(management.id);
      if (!validManagement(management) || (prior!==undefined && prior!==signature))
        throw new Error("Invalid portfolio management or conflicting management ID.");
      if (prior===undefined) newManagementConfigs.set(management.id,signature);
      checkedManagement.add(management);
    }
    for (const [id,signature] of newManagementConfigs) managementConfigs.set(id,signature);

    clock = t;
    for (const market of markets) last.set(market.symbol, market);
    const equity = equityValue(true);
    if (enabled && Math.floor(t / HOUR) * HOUR !== hour) {
      hour = Math.floor(t / HOUR) * HOUR;
      equityAtHour = hours.at(-1)?.endEquity ?? equity;
      closesAtHour = fills.length;
      profitLocked = false;
      hours.push({ t: hour, endEquity: equity, pnl: 0, closes: 0 });
    }
    const drawdownNow = Math.max(0, peak - equity);
    if (enabled && drawdownNow >= policy.maxDrawdown) drawdownHalted = true;
    if (enabled && policy.hourlyProfit > 0 && equity - equityAtHour >= policy.hourlyProfit) profitLocked = true;
    const portfolioPf = qualifiedPf(referenceTape);
    const portfolioAllowed = policy.portfolioPf === 0 ||
      (portfolioPf === undefined ? !policy.matureEvidence : portfolioPf >= policy.portfolioPf);
    const tacticEvidence = new Map([...tacticTapes].map(([tactic, rows]) => [tactic, qualifiedPf(rows)]));
    const allowed = enabled && !final && !drawdownHalted && !profitLocked && equityAtHour - equity < policy.hourlyLoss;
    let reserved = [...positions.values()].reduce((n, p) => n + p.orderCap, 0);
    const exits = new Set(ideas.filter(idea => idea.action === "exit" &&
      t - idea.t < timing.signalMaxAgeMs).map(idea => JSON.stringify([idea.symbol,idea.tactic,idea.source,idea.side])));
    const markExit = (position: Position | undefined) => {
      if (!position) return;
      const {symbol,tactic,source,side}=position.idea;
      if(exits.has(JSON.stringify([symbol,tactic,source,side]))) position.exitRequested ??= "source-exit";
    };
    if (exits.size) for (const lane of activeShadows) markExit(lane.position);
    for (const position of positions.values()) {
      markExit(position);
      if (drawdownHalted || profitLocked) position.exitRequested = drawdownHalted ? "risk-halt" : "hour-lock";
    }
    const ids = new Set<string>();
    const recentFloor=policy.recentLanePf ?? 0;
    const candidates: { idea: PortfolioIdea; shadow: Position; pf: number; requiredPf:number; recentPf?: number; rank: number; budget: number;
      market: PaperMarket; bracket:{stop:number;target:number}; lane:Lane;
      audit?: ProcessedLane }[] = [];
    for (const idea of ideas) {
      if (idea.action === "exit" || t - idea.t >= timing.signalMaxAgeMs || ids.has(idea.id) || idea.regime === "crisis" || idea.confidence === 0) continue;
      ids.add(idea.id);
      const market = frame.get(idea.symbol);
      if (!market || (market.quote && !market.quote.fresh)) continue;
      const key = laneKey(idea);
      const lane = lanes.get(key) ?? { accepted: -Infinity, history: [] };
      if (lane.position || lane.accepted >= idea.t) continue;
      lanes.set(key, lane);
      lane.accepted = idea.t;
      const { tactic, source, range="native", exit="trail" } = idea;
      const {bracketId}=idea;
      if (enabled && !lane.audit) {
        const management=idea.management?.id;
        const auditKey=JSON.stringify([tactic,source,range,exit,management,bracketId]);
        lane.audit=processed.get(auditKey) ?? { tactic,source,range,exit,management,bracketId,
          signals:0,costRejected:0,missingEvidence:0,poorEvidence:0,recentRejected:0,tacticPaused:0,
          portfolioPaused:0,relationPaused:0,relationImmature:0,blocked:0,mature:0,admitted:0 };
        processed.set(auditKey,lane.audit);
      }
      const audit = enabled ? lane.audit : undefined;
      if (audit) {
        counts.signals++;
        audit.signals++;
      }
      if (idea.side * (executionPrice(market,idea.side,market.bar.o) / idea.reference - 1) > policy.maxChaseBps / 10_000) {
        if (enabled) counts.chase++;
        continue;
      }
      const pf = lastExecutionPf(lane.history.length, (i) => lane.history.at(-1-i)!);
      const side = idea.side, mid = market.bar.o, fee = fees[idea.symbol]!;
      const bracket = protectedBracket({
        side,mid,entry:executionPrice(market,side,mid),closeNow:executionPrice(market,-side,mid),
        fee,slippage:bps,minRewardRisk:policy.minRewardRisk,sizeDecimals:market.sizeDecimals,
        makerTargetFee:policy.passiveAdmission ? policy.makerTargetFees?.[idea.symbol] : undefined,
        stop:mid*(1-side*idea.stop),target:mid*(1+side*Math.min(.95,idea.target*(idea.exit==="runner"?2:1))),
      });
      if (!bracket) {
        if (enabled) counts.costRejected++;
        if (audit) audit.costRejected++;
        continue;
      }
      if (audit && pf !== undefined) audit.mature++;
      const shadow = open(idea,market,t,policy.notional,fee,bracket);
      if (!shadow) continue;
      lane.position = shadow;
      activeShadows.add(lane);
      if (pf === undefined) {
        if (enabled && !final) { counts.missingEvidence++; if (audit) audit.missingEvidence++; }
        continue;
      }
      const requiredPf=configuredPfFloor(policy.minimumPf,range,bracketId,policy.rangePfFloors,policy.bracketPfFloors);
      if (pf < requiredPf) {
        if (enabled && !final) { counts.poorEvidence++; if (audit) audit.poorEvidence++; }
        continue;
      }
      const recentPf=recentFloor ? qualifiedPf(lane.history.slice(-12)) : undefined;
      if ((recentPf ?? 0)<recentFloor) {
        if (enabled && !final) { counts.recentRejected++; if (audit) audit.recentRejected++; }
        continue;
      }
      const rank = policy.candidateRanking === "payoff" ? estimatedPayoff(lane.history) : pf;
      const evidenceScale = (floor:number,value?:number) => floor===0 ? 1 : value===undefined ? .65
        : Math.min(1,value/1.30);
      const budget = policy.notional * idea.confidence *
        Math.min(evidenceScale(policy.portfolioPf,portfolioPf),evidenceScale(policy.tacticPf,tacticEvidence.get(tacticScope(idea)))) *
        (1 - .75 * Math.min(1, drawdownNow / policy.maxDrawdown));
      candidates.push({ idea, shadow, pf, requiredPf, recentPf, rank, budget, market, bracket, lane, audit });
    }
    candidates.sort((a,b) => b.rank - a.rank || b.pf - a.pf || b.idea.confidence - a.idea.confidence ||
      a.idea.id.localeCompare(b.idea.id));
    for (const { idea, shadow } of candidates) {
      const scope=tacticScope(idea);
      const ongoing = tacticOpen.get(scope) ?? new Set<string>();
      tacticOpen.set(scope,ongoing);
      if (!ongoing.has(idea.symbol) && ongoing.size < policy.maxPositions) {
        ongoing.add(idea.symbol);
        shadow.tacticReference = true;
      }
      if (independentRelations) {
        const [,tacticKey,directionKey]=relationKeys(idea);
        shadow.relationReference=reserveRelation(directionKey!,idea.symbol);
        shadow.tacticRelationReference=reserveRelation(tacticKey!,idea.symbol);
      }
      const tacticPf = tacticEvidence.get(scope);
      if (policy.tacticPf > 0 && tacticPf !== undefined && tacticPf < policy.tacticPf) continue;
      if (!referenceOpen.has(idea.symbol) && referenceOpen.size < policy.maxPositions) {
        referenceOpen.add(idea.symbol);
        shadow.reference = true;
      }
    }
    if (enabled && !final) for (const { idea, pf, requiredPf, recentPf, budget, market, bracket, lane, audit } of candidates) {
      const tacticPf = tacticEvidence.get(tacticScope(idea));
      if (policy.tacticPf > 0 && (tacticPf === undefined ? policy.matureEvidence : tacticPf < policy.tacticPf)) {
        counts.tacticPaused++; if (audit) audit.tacticPaused++; continue;
      }
      if (!portfolioAllowed) { counts.portfolioPaused++; if (audit) audit.portfolioPaused++; continue; }
      const [symbolKey,tacticKey,directionKey] = relationKeys(idea);
      const relations = [symbolKey,tacticKey,directionKey].map(key => qualifiedPf(related.get(key) ?? []));
      const known = relations.filter((value): value is number => value !== undefined);
      if (policy.relationPf > 0 && known.some(value => value < policy.relationPf)) {
        counts.relationPaused++; if (audit) audit.relationPaused++; continue;
      }
      if (policy.relationPf > 0 && policy.matureEvidence && known.length < relations.length) {
        counts.relationImmature++; if (audit) audit.relationImmature++; continue;
      }
      const pauseKey = JSON.stringify([idea.symbol,idea.tactic,idea.side]);
      const configPause=policy.directionalPauses ? configPauses.get(laneKey(idea)) : undefined;
      if (configPause && configPause.until>t) {
        counts[configPause.won ? "winPaused" : "lossPaused"]++;
        continue;
      }
      if ((pauses.get(pauseKey)?.until ?? -Infinity) > t) { counts.lossPaused++; continue; }

      const openPositions = [...positions.values()];
      const directional = openPositions.filter(position => position.idea.side === idea.side);
      const group = directional.filter(position => position.idea.tactic === idea.tactic);
      const sum = (items: Position[]) => items.reduce((total,position) => total + position.orderCap,0);
      const roomy = Math.max(0, 1 - openPositions.length / policy.maxPositions);
      const crowded = Math.max(0, 1 - group.length / Math.max(1,policy.maxPositions * policy.groupShare));
      const axisRatio = idea.management?.axisRatio ?? policy.axisRatio;
      const axis = axisRatio > 0 && pf >= policy.axisPf && known.length >= 2 &&
        known.every(value => value >= Math.max(1.1,policy.relationPf)) &&
        lane.history.slice(-2).every(value => value > 0) && roomy > 0 && crowded > 0;
      const relate=idea.management?.relateRatio && known.length===relations.length &&
        known.every(value=>value>=Math.max(1.25,policy.relationPf)) ? idea.management.relateRatio : 0;
      const budgetFactor=1+Math.max(axis ? axisRatio : 0,relate)*roomy*crowded;
      const matches = recoveryLedger?.match(idea,pf>=policy.axisPf && drawdownNow<policy.maxDrawdown*.25 &&
        known.length===relations.length && known.every(value=>value>=Math.max(1.1,policy.relationPf)) &&
        lane.history.slice(-2).every(value=>value>0)) ?? [];
      const multiplier=matches.some(({rule})=>rule.multiplier<1)
        ? Math.min(...matches.map(({rule})=>rule.multiplier)) : Math.max(1,...matches.map(({rule})=>rule.multiplier));
      const keys = scopedExposure.length ? sizingKeys(idea) : undefined;
      const scopedHeadroom = keys ? Math.min(...scopedExposure.map(scope=>
        policy.maxExposure * policy.relationExposure![scope]! - sum(openPositions.filter(p=>sizingKeys(p.idea)[scope]===keys[scope])))) : Infinity;
      const cap = Math.min(budget*budgetFactor*multiplier, policy.notional*policy.maxSizeRatio, policy.maxExposure - reserved,
        policy.maxExposure * policy.directionalShare - sum(directional),
        policy.maxExposure * policy.groupShare - sum(group),scopedHeadroom);
      if (!allowed || positions.has(idea.symbol) || positions.size >= policy.maxPositions || cap <= 0) {
        counts.blocked++; if (audit) audit.blocked++;
        continue;
      }
      const position = open(idea,market,t,cap,fees[idea.symbol]!,bracket,
        multiplier>1 ? Math.min(policy.notional,budget*budgetFactor) : multiplier<1 ? policy.notional*multiplier : undefined);
      if (position && position.budget >= policy.notional*policy.minSizeRatio) {
        const [symbolDirection,tacticDirectionRegime,portfolioDirection]=relations;
        position.evidence={lane:pf,requiredLanePf:requiredPf,recentLane:recentPf,tactic:tacticPf,portfolio:portfolioPf,symbolDirection,tacticDirectionRegime,portfolioDirection};
        position.axis = axis && cap > budget;
        if (multiplier<1 || (multiplier>1 && cap>budget*budgetFactor)) {
          const applied=matches.filter(({rule})=>rule.multiplier===multiplier);
          position.recovery={multiplier,scopes:applied.map(({scope})=>scope)};
          if (multiplier>1) recoveryLedger?.consume(applied.map(({key})=>key));
        }
        if (position.axis) counts.axis++;
        if (relate && cap>budget) counts.relate++;
        positions.set(idea.symbol, position);
        reserved += cap;
        counts.admitted++;
        if (audit) audit.admitted++;
      } else { counts.blocked++; if (audit) audit.blocked++; }
    }
    for (const lane of activeShadows) {
      if (!lane.position) continue;
      const symbol = lane.position.idea.symbol;
      const net = handle(lane.position, frame.get(symbol)!, fees[symbol]!, final,true);
      if (net===undefined) continue;
      lane.history.push(net);
      const { idea, orderCap, reference, relationReference, tacticReference, tacticRelationReference } = lane.position;
      const value = net/orderCap;
      if (reference) {
        referenceOpen.delete(symbol);
        remember(referenceTape,value);
      }
      const recordDirection = relationReference || (!independentRelations && reference);
      const recordTactic = tacticRelationReference || (!independentRelations && tacticReference);
      if (recordDirection || recordTactic) {
        const [symbolKey,tacticKey,directionKey] = relationKeys(idea);
        if (recordDirection) {
          if (relationReference) relationOpen.get(directionKey!)?.delete(symbol);
          noteRelation(symbolKey,value);
          noteRelation(directionKey,value);
        }
        if (recordTactic) {
          if (tacticRelationReference) relationOpen.get(tacticKey!)?.delete(symbol);
          noteRelation(tacticKey,value);
        }
      }
      if (tacticReference) {
        const scope=tacticScope(idea);
        tacticOpen.get(scope)?.delete(symbol);
        const tape=tacticTapes.get(scope) ?? [];
        remember(tape,value);
        tacticTapes.set(scope,tape);
      }
      if (lane.history.length > LASTN.exec) lane.history.shift();
      lane.position = undefined;
      activeShadows.delete(lane);
    }
    const realizedNow: {idea:PortfolioIdea;net:number}[] = [];
    for (const [symbol, position] of positions) {
      const fill = handle(position, frame.get(symbol)!, fees[symbol]!, final);
      if (!fill) continue;
      positions.delete(symbol);
      fills.push(fill);
      realized += fill.net;
      if (recoveryLedger) realizedNow.push({idea:position.idea,net:fill.net});
      const directionalPause=policy.directionalPauses?.[position.idea.side===1 ? "long" : "short"];
      const duration=fill.net>0 ? directionalPause?.win : fill.net<0 ? directionalPause?.loss : 0;
      if (duration) configPauses.set(laneKey(position.idea),{until:fill.closed+duration*MINUTE,won:fill.net>0});
      const pauseKey = JSON.stringify([position.idea.symbol,fill.tactic,position.idea.side]);
      const pause = pauses.get(pauseKey) ?? {losses:0,until:-Infinity};
      if (fill.net < 0) {
        pause.losses++;
        if (pause.losses >= policy.lossStreak) {
          pause.losses=0;
          pause.until=t + timing.frameMs + policy.pauseMinutes * MINUTE;
        }
      } else if (fill.net > 0) pause.losses=0;
      pauses.set(pauseKey,pause);
    }
    recoveryLedger?.record(realizedNow);
    const endEquity = equityValue(false);
    if (enabled) {
      peak = Math.max(peak, equity);
      drawdown = Math.max(drawdown, peak - equity, peak - endEquity);
      peak = Math.max(peak, endEquity);
      if (drawdown >= policy.maxDrawdown) drawdownHalted = true;
      if (policy.hourlyProfit > 0 && endEquity - equityAtHour >= policy.hourlyProfit) profitLocked = true;
      Object.assign(hours.at(-1)!, { endEquity, pnl: endEquity - equityAtHour, closes: fills.length - closesAtHour });
    }
  }

  function report() {
    let gp = 0, gl = 0;
    const byTactic: Partial<Record<Tactic,{ closes: number; net: number; executions: number }>> = {};
    for (const fill of fills) {
      if (fill.net > 0) gp += fill.net; else gl -= fill.net;
      const row = byTactic[fill.tactic] ??= { closes: 0, net: 0, executions: 0 };
      row.closes++; row.net += fill.net; row.executions += fill.executions;
    }
    return { net: realized, unrealized: equityValue(false) - policy.equity - realized, openPositions: positions.size, drawdown, grossProfit: gp, grossLoss: gl,
      pf: fills.length ? profitFactor(gp,gl) : null,
      closes: fills.length, executions: fills.reduce((n,f) => n+f.executions, 0), positiveHours: hours.filter(h => h.pnl > 1e-9).length,
      negativeHours: hours.filter(h => h.pnl < -1e-9).length, drawdownHalted,
      hourly: hours.map(h => ({...h})), fills: fills.map(f => ({...f, evidence:f.evidence && {...f.evidence},
        recovery:f.recovery && {...f.recovery,scopes:[...f.recovery.scopes]}})), byTactic, counts: {...counts},
      processed: [...processed.values()].map(row => ({...row})) };
  }

  return { step, report };
}
