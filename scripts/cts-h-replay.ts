import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { Bingx, requireRows } from "../src/lib/desk/bingx.server.ts";
import { type ConnectionId, requireConnection } from "../src/lib/desk/connections.ts";
import {
  CALIBRATION_CUTOFFS,
  CALIBRATION_EVIDENCE,
} from "../src/lib/desk/calibration.ts";
import type { ReplayProfile } from "../src/lib/desk/config-policy.ts";
import {
  BOOK,
  DEFAULT_FLOORS,
  LASTN,
  LIVE_SHORT,
  POSITION_RT_COST_PCT,
} from "../src/lib/desk/constants.ts";
import { CANDLE_INTERVALS, HOUR_MS, type CandleInterval } from "../src/lib/desk/intervals.ts";
import { COORDINATION_LABELS } from "../src/lib/desk/management.ts";
import { loadKlines } from "../src/lib/desk/market.server.ts";
import { positionNotional } from "../src/lib/desk/math.ts";
import {
  simulateSessions,
  sizedNotional,
  summarizeReplay,
  type Bar,
  type ReplayOpts,
  type ReplaySize,
  type SessionReport,
} from "../src/lib/desk/process.ts";
import {
  defaultForInterval,
  STRATEGY_LABELS,
  STRATEGY_TYPES,
  type StrategySettings,
} from "../src/lib/desk/strategies.ts";

export type Capture = {
  connection: ConnectionId;
  origin: string;
  end: number;
  serverTime: number;
  duration: number;
  books: { symbol: string; bars: Bar[]; error?: string }[];
  contracts: Record<string, unknown>[];
  interval?: CandleInterval;
};

export async function captureReplay(
  connection: ConnectionId,
  symbols: string[],
  endOverride?: number,
  historyHours = 132,
  interval: CandleInterval = "1h",
): Promise<Capture> {
  const client = new Bingx(requireConnection(connection));
  const { serverTime } = await client.publicGet<{ serverTime: number }>(
    "/openApi/swap/v2/server/time",
  );
  if (!Number.isSafeInteger(serverTime) || serverTime <= 0)
    throw new Error("BingX server time is unavailable.");
  const step = CANDLE_INTERVALS[interval];
  const end = endOverride ?? Math.floor((serverTime - 3_000) / step) * step;
  const requested = (historyHours * HOUR_MS) / step;
  if (!(end > 0) || end % step !== 0 || end > serverTime - 3_000 || !Number.isInteger(requested))
    throw new Error("History and replay end must align to the closed UTC candle interval.");
  const began = performance.now();
  const built = await Promise.all([
    Promise.allSettled(
      symbols.map(async (symbol) => {
        const bars: Bar[] = [];
        let cursor = end - requested * step;
        while (cursor < end) {
          const limit = Math.min(1_000, (end - cursor) / step);
          cursor += limit * step;
          const page = await loadKlines(client, symbol, limit, cursor, interval);
          bars.push(...page);
        }
        return bars;
      }),
    ),
    client.publicGet<unknown>("/openApi/swap/v2/quote/contracts"),
  ]);
  const books = built[0].map((item, i) => ({
    symbol: symbols[i]!,
    bars: item.status === "fulfilled" ? item.value : [],
    error:
      item.status === "rejected"
        ? String(item.reason instanceof Error ? item.reason.message : "Candle request failed")
        : undefined,
  }));
  const selected = new Set(symbols);
  const contracts = requireRows(built[1], "contracts").filter((row) =>
    selected.has(String(row.symbol)),
  );
  return {
    connection,
    origin: client.connection.origin,
    serverTime,
    end,
    duration: performance.now() - began,
    interval,
    books,
    contracts,
  };
}

const SIZES: ReplaySize[] = ["base", "axis", "block", "both"];
type ReplayScope = Pick<
  ReplayOpts,
  | "preHours"
  | "indication"
  | "range"
  | "trailing"
  | "selectedOnly"
  | "includeSetEvaluations"
  | "reselectHours"
  | "independentIndications"
>;
const fingerprints = new WeakMap<Capture, Map<number, string>>();

export function replayCosts(capture: Capture, slipBps: number) {
  const rates = new Map(
    capture.contracts.map((row) => [row.symbol, Number(row.takerFeeRate ?? row.feeRate)]),
  );
  const costs: Record<string, number> = {};
  const feesEstimated: string[] = [];
  for (const book of capture.books) {
    const fee = rates.get(book.symbol);
    if (fee == null || !Number.isFinite(fee) || fee < 0 || fee >= 0.01) {
      feesEstimated.push(book.symbol);
      costs[book.symbol] = POSITION_RT_COST_PCT + (slipBps * 2) / 10_000;
    } else {
      costs[book.symbol] = (fee + slipBps / 10_000) * 2;
    }
  }
  return { costs, feesEstimated };
}

export function runReplay(
  capture: Capture,
  hours: number,
  slipBps: number,
  profile: ReplayProfile = "filtered",
  preferences?: StrategySettings,
  scope: ReplayScope = {},
) {
  const strategies = preferences ?? defaultForInterval(capture.interval ?? "1h");
  const { costs, feesEstimated } = replayCosts(capture, slipBps);
  const began = performance.now();
  const report = simulateSessions(capture.books, BOOK, DEFAULT_FLOORS, {
    ...scope,
    hours,
    end: capture.end,
    costs,
    connection: capture.connection,
    profile,
    interval: capture.interval ?? "1h",
    size: "base",
    strategies,
  });
  const elapsed = performance.now() - began;
  const base = positionNotional(BOOK);
  const variants = (profile === "coordinated" ? SIZES.slice(0, 1) : SIZES).map((size) => {
    const scale =
      sizedNotional(base, {
        axis: size === "axis" || size === "both",
        block: size === "block" || size === "both",
      }) / base;
    return {
      size,
      scale,
      pre: {
        ...summarizeReplay(scaleHours(report.bookPre, scale)),
        drawdown: report.bookDrawdownPre * scale,
      },
      replay: {
        ...summarizeReplay(scaleHours(report.bookLive, scale)),
        drawdown: report.bookDrawdownLive * scale,
      },
    };
  });
  const byCost = fingerprints.get(capture) ?? new Map<number, string>();
  let evidence = byCost.get(slipBps);
  if (!evidence) {
    evidence = createHash("sha256")
      .update(
        JSON.stringify({
          origin: capture.origin,
          end: capture.end,
          interval: capture.interval,
          books: capture.books,
          costs,
        }),
      )
      .digest("hex");
    byCost.set(slipBps, evidence);
    fingerprints.set(capture, byCost);
  }
  return {
    connection: capture.connection,
    profile,
    strategies: profile === "coordinated" ? STRATEGY_TYPES.filter((key) => strategies[key]) : [],
    strategySettings: profile === "coordinated" ? strategies : null,
    origin: capture.origin,
    end: capture.end,
    requested: capture.books.length,
    hours,
    preHours: report.preHours,
    interval: report.interval,
    indication: scope.indication,
    range: scope.range,
    slipBps,
    costs,
    feesEstimated,
    evidence,
    captureMs: capture.duration,
    replayMs: elapsed,
    report,
    variants,
  };
}

function scaleHours(rows: SessionReport["bookLive"], scale: number) {
  return rows.map((row) => ({
    ...row,
    realized: row.realized * scale,
    mtm: row.mtm * scale,
    net: row.net * scale,
    grossProfit: row.grossProfit * scale,
    grossLoss: row.grossLoss * scale,
  }));
}

type ReplayRun = ReturnType<typeof runReplay> & { scenario?: string };

export function compactSetEvaluations(runs: ReplayRun[]) {
  const symbols: string[] = [];
  const keys: string[] = [];
  const reasons: string[] = [];
  const indexes = (values: string[]) => (value: string) => {
    let index = values.indexOf(value);
    if (index < 0) {
      index = values.length;
      values.push(value);
    }
    return index;
  };
  const symbolIndex = indexes(symbols);
  const keyIndex = indexes(keys);
  const reasonIndex = indexes(reasons);
  const status = ["qualified", "rejected", "calibration-excluded"];
  const rows: (number | boolean | null)[][] = [];
  const profiles = runs.map((run) => ({
    name: profileName(run),
    connection: run.connection,
    interval: run.interval,
    end: run.end,
    preStart: run.end - (run.hours + run.preHours) * HOUR_MS,
    replayStart: run.end - run.hours * HOUR_MS,
    hours: run.hours,
    preHours: run.preHours,
    costs: run.costs,
  }));
  for (const [runIndex, run] of runs.entries()) {
    for (const item of run.report.setEvaluations) {
      const gate = item.gate;
      rows.push([
        runIndex,
        symbolIndex(item.symbol),
        keyIndex(item.key),
        status.indexOf(item.status),
        reasonIndex(item.reason),
        item.pre.samples,
        item.pre.pf,
        item.pre.net,
        item.lastN.samples,
        item.lastN.pf,
        gate?.requiredRecentPf ?? null,
        item.lastN.net,
        item.last12.samples,
        item.last12.pf,
        item.last12.net,
        item.holdout?.samples ?? null,
        item.holdout?.pf ?? null,
        item.holdout?.net ?? null,
        item.holdout?.drawdown ?? null,
      ]);
    }
  }
  return {
    schemaVersion: 1,
    columns: [
      "profile",
      "symbol",
      "key",
      "status",
      "reason",
      "preSamples",
      "prePf",
      "preNet",
      "lastNSamples",
      "lastNPf",
      "requiredRecentPf",
      "lastNNet",
      "last12Samples",
      "last12Pf",
      "last12Net",
      "holdoutSamples",
      "holdoutPf",
      "holdoutNet",
      "holdoutDrawdown",
    ],
    gatePolicy: {
      minimumSamples: LASTN.minSamples,
      recentWindow: LASTN.valid,
      followThroughWindow: LASTN.disable,
      shortTargetCeiling: LIVE_SHORT.maxTp,
    },
    profiles,
    symbols,
    keys,
    status,
    reasons,
    rows,
  };
}

const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 3 });
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 16).replace("T", " ") + " UTC";
const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
const cell = (v: string | number) => `<td>${esc(typeof v === "number" ? fmt(v) : v)}</td>`;
const row = (values: (string | number)[]) => `<tr>${values.map(cell).join("")}</tr>`;
const table = (head: string[], body: string) =>
  `<div class="scroll"><table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${body}</tbody></table></div>`;
const pf = (grossProfit: number, grossLoss: number) =>
  grossLoss > 0 ? fmt(grossProfit / grossLoss) : grossProfit > 0 ? "No losses" : "—";

function profileName(run: ReplayRun) {
  const label = [
    run.scenario ?? run.profile,
    ...run.strategies.map((key) => STRATEGY_LABELS[key]),
  ].join(" + ");
  return run.strategySettings?.autoPf ? `${label} · Auto PF` : label;
}

export function renderReplay(runs: ReplayRun[], introduction = ""): string {
  const comparisons = runs
    .filter((run) => run.profile !== "baseline")
    .flatMap((after) => {
      const reference =
        after.profile === "filtered"
          ? "baseline"
          : after.strategies.length
            ? "coordinated"
            : "filtered";
      const before = runs.find(
        (run) =>
          run.profile === reference &&
          run.strategies.length === 0 &&
          run.connection === after.connection &&
          run.end === after.end &&
          run.interval === after.interval &&
          run.preHours === after.preHours &&
          run.hours === after.hours &&
          run.indication === after.indication &&
          run.range === after.range &&
          run.evidence === after.evidence,
      );
      if (!before) return [];
      const base = before.variants[0]!.replay;
      const next = after.variants[0]!.replay;
      return row([
        iso(after.end),
        after.connection,
        after.interval,
        profileName(before),
        profileName(after),
        after.report.symbols,
        pf(base.grossProfit, base.grossLoss),
        pf(next.grossProfit, next.grossLoss),
        base.net,
        next.net,
        base.samples,
        next.samples,
        base.drawdown,
        next.drawdown,
        `${base.green}/${before.report.bookLive.length}`,
        `${next.green}/${after.report.bookLive.length}`,
      ]);
    })
    .join("");
  const coordination = runs
    .flatMap((run) =>
      run.report.coordinationSummaries.map((item) =>
        row([
          profileName(run),
          run.connection,
          COORDINATION_LABELS[item.coordination],
          item.evaluatedSets,
          item.qualifiedSets,
          item.holdoutCloses,
          item.pooledPf,
          item.overlappingNet,
          `${item.positiveSets}/${item.qualifiedSets} (${fmt(item.positiveSetPct)}%)`,
          item.meanSetDrawdown,
          item.maxSetDrawdown,
        ]),
      ),
    )
    .join("");
  const strategyOverview = runs
    .filter((run) => run.strategySettings)
    .map((run) => {
      const settings = run.strategySettings!;
      return row([
        profileName(run),
        STRATEGY_TYPES.filter((kind) => settings[kind])
          .map((kind) => STRATEGY_LABELS[kind])
          .join(", ") || "None",
        STRATEGY_TYPES.map(
          (kind) => `${STRATEGY_LABELS[kind]} ${run.report.strategyActions[kind]}`,
        ).join(" · "),
        settings.enabledIndications.join(", ") || "None",
        `${settings.autoPf ? settings.autoPfSamples : LASTN.minSamples} / ${LASTN.valid}`,
        settings.minimumPf,
        `${settings.shortRange ? "short" : "—"} / ${settings.wideRange ? "wide" : "—"}`,
        `${settings.microExtended ? "6" : "2"} ATR · ${settings.volumeFactor}× size · ${settings.microReplayGate ? "rolling gate" : "static gate"}`,
        `${settings.microTargetCosts}× costs · ${settings.microHoldMinutes} min`,
      ]);
    })
    .join("");
  const strategyTrials = runs
    .flatMap((run) =>
      run.report.strategyComparisons.map((item) =>
        row([
          profileName(run),
          STRATEGY_LABELS[item.strategy],
          item.actions,
          item.replay.samples,
          pf(item.replay.grossProfit, item.replay.grossLoss),
          item.replay.net,
          item.replay.drawdown,
          `${item.replay.green}/${run.report.bookLive.length}`,
        ]),
      ),
    )
    .join("");
  const setResults = runs.flatMap((run) =>
    run.report.setEvaluations.map((item) => ({
      run: profileName(run),
      connection: run.connection,
      interval: run.interval,
      end: run.end,
      costPct: (run.costs[item.symbol] ?? POSITION_RT_COST_PCT) * 100,
      ...item,
    })),
  );
  const performanceBySet = new Map<
    string,
    {
      run: string;
      indication: string;
      range: string;
      coordination: string;
      evaluated: number;
      excluded: number;
      qualified: number;
      closes: number;
      grossProfit: number;
      grossLoss: number;
      net: number;
      positive: number;
      drawdowns: number[];
    }
  >();
  const failuresByReason = new Map<
    string,
    { run: string; indication: string; reason: string; sets: number }
  >();
  for (const item of setResults) {
    const coordinationName = item.coordination ?? "fixed";
    const key = [item.run, item.indication, item.range, coordinationName].join("|");
    const bucket = performanceBySet.get(key) ?? {
      run: item.run,
      indication: item.indication,
      range: item.range,
      coordination: coordinationName,
      evaluated: 0,
      excluded: 0,
      qualified: 0,
      closes: 0,
      grossProfit: 0,
      grossLoss: 0,
      net: 0,
      positive: 0,
      drawdowns: [],
    };
    if (item.status === "calibration-excluded") bucket.excluded++;
    else {
      bucket.evaluated++;
      if (item.status === "qualified" && item.holdout) {
        bucket.qualified++;
        bucket.closes += item.holdout.samples;
        bucket.grossProfit += item.holdout.grossProfit;
        bucket.grossLoss += item.holdout.grossLoss;
        bucket.net += item.holdout.net;
        bucket.positive += Number(item.holdout.net > 0);
        bucket.drawdowns.push(item.holdout.drawdown);
      } else {
        const reasonKey = [item.run, item.indication, item.reason].join("|");
        const reason = failuresByReason.get(reasonKey) ?? {
          run: item.run,
          indication: item.indication,
          reason: item.reason,
          sets: 0,
        };
        reason.sets++;
        failuresByReason.set(reasonKey, reason);
      }
    }
    performanceBySet.set(key, bucket);
  }
  const performanceRows = [...performanceBySet.values()]
    .map((item) =>
      row([
        item.run,
        item.indication,
        item.range,
        COORDINATION_LABELS[item.coordination as keyof typeof COORDINATION_LABELS] ??
          item.coordination,
        item.evaluated,
        item.excluded,
        item.qualified,
        item.closes,
        pf(item.grossProfit, item.grossLoss),
        item.net,
        `${item.positive}/${item.qualified}`,
        item.drawdowns.length
          ? item.drawdowns.reduce((sum, value) => sum + value, 0) / item.drawdowns.length
          : 0,
        Math.max(0, ...item.drawdowns),
      ]),
    )
    .join("");
  const failureRows = [...failuresByReason.values()]
    .sort((a, b) => b.sets - a.sets)
    .map((item) => row([item.run, item.indication, item.reason, item.sets]))
    .join("");
  const setData = gzipSync(JSON.stringify(compactSetEvaluations(runs)), { level: 9 }).toString(
    "base64",
  );
  const setExplorer = setResults.length
    ? `<section><h2>Every set · prehistory gate and holdout</h2>
      <p>Each symbol × indication × target/stop × coordination row is included. Sets need ${LASTN.minSamples} closes in the latest ${LASTN.valid}, their required PF and nonnegative net; Auto PF also checks 12-close follow-through and lifetime proof. Rejected sets have no holdout execution. Qualified sets overlap, so their pooled returns are diagnostic rather than an additive portfolio.</p>
      <div class="filters"><label>Profile<select id="set-run"><option value="">All</option>${[...new Set(setResults.map((item) => item.run))].map((value) => `<option>${esc(value)}</option>`).join("")}</select></label>
      <label>Symbol<select id="set-symbol"><option value="">All</option>${[
        ...new Set(setResults.map((item) => item.symbol)),
      ]
        .sort()
        .map((value) => `<option>${esc(value)}</option>`)
        .join("")}</select></label>
      <label>Status<select id="set-status"><option value="">All</option><option>qualified</option><option>rejected</option><option>calibration-excluded</option></select></label>
      <label>Indication<select id="set-indication"><option value="">All</option>${[
        ...new Set(setResults.map((item) => item.indication)),
      ]
        .sort()
        .map((value) => `<option>${esc(value)}</option>`)
        .join("")}</select></label>
      <label>Search<input id="set-search" type="search" placeholder="config key, coordination, reject reason"></label></div>
      <p id="set-count" aria-live="polite"></p><div class="scroll"><table><thead><tr>${["Profile", "UTC pre start", "Symbol", "Indication", "Range", "Coordination", "TP ATR", "SL/TP", "Status / reason", "Pre n", "Pre PF", "Pre net", `Last ${LASTN.valid} n`, "Last N PF", "Required PF", "Last N net", "Last 12 PF", "Last 12 net", "Holdout n", "Holdout PF", "Holdout net", "Holdout DD", "Cost %"].map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody id="set-rows"></tbody></table></div>
      <button id="set-more" type="button">Show next 250</button><script type="application/gzip" id="set-data">${setData}</script>
      <script>(async function(){const body=document.getElementById("set-rows"),count=document.getElementById("set-count"),more=document.getElementById("set-more");try{const encoded=document.getElementById("set-data").textContent.trim(),binary=atob(encoded),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0)),stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),data=JSON.parse(await new Response(stream).text()),nodes=["set-run","set-symbol","set-status","set-indication","set-search"].map(id=>document.getElementById(id));let shown=250;function e(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}function n(v){return v==null?"—":Number(v).toLocaleString("en-US",{maximumFractionDigits:3})}function config(r){return data.keys[r[2]].match(/tp([0-9.]+)_sl([0-9.]+)/)}function coord(key){return key.endsWith("|dynamic")?"dynamic":key.endsWith("|breakeven")?"breakeven":"fixed"}function indication(key){return key.split("|")[0]}function draw(){const [run,symbol,status,indicationFilter,search]=nodes.map(x=>x.value.trim().toLowerCase());const found=data.rows.filter(r=>{const meta=data.profiles[r[0]],key=data.keys[r[2]],reason=data.reasons[r[4]];return(!run||meta.name.toLowerCase()===run)&&(!symbol||data.symbols[r[1]].toLowerCase()===symbol)&&(!status||data.status[r[3]]===status)&&(!indicationFilter||indication(key).toLowerCase()===indicationFilter)&&(!search||[key,coord(key),reason].join(" ").toLowerCase().includes(search))});const visible=found.slice(0,shown);body.innerHTML=visible.map(r=>{const meta=data.profiles[r[0]],market=data.symbols[r[1]],key=data.keys[r[2]],bracket=config(r),tp=bracket?Number(bracket[1]):null,sl=bracket?Number(bracket[2]):null,values=[meta.name,new Date(meta.preStart).toISOString().slice(0,16).replace("T"," "),market,indication(key),tp!=null&&tp>data.gatePolicy.shortTargetCeiling?"wide":"short",coord(key),n(tp),n(sl),data.status[r[3]]+" · "+data.reasons[r[4]],n(r[5]),n(r[6]),n(r[7]),n(r[8]),n(r[9]),n(r[10]),n(r[11]),n(r[13]),n(r[14]),n(r[15]),n(r[16]),n(r[17]),n(r[18]),n((meta.costs[market]??0)*100)];return"<tr>"+values.map(v=>"<td>"+e(v)+"</td>").join("")+"</tr>"}).join("");count.textContent="Showing "+visible.length.toLocaleString()+" of "+found.length.toLocaleString()+" matching sets ("+data.rows.length.toLocaleString()+" total)";more.hidden=visible.length>=found.length}nodes.forEach(node=>node.addEventListener("input",()=>{shown=250;draw()}));more.addEventListener("click",()=>{shown+=250;draw()});draw()}catch(error){count.textContent="The compressed set audit could not be decoded in this browser: "+String(error);more.hidden=true}})();</script></section>`
    : "";
  const calibration = Object.entries(CALIBRATION_EVIDENCE)
    .map(
      ([connection, items]) =>
        `<details><summary>${esc(connection)} · ${items.length} excluded configurations</summary>` +
        table(
          ["Market, indication and bracket", "Calibration closes", "Pooled PF", "Losing windows"],
          items
            .map(({ key, samples, pf, losingWindows }) => row([key, samples, pf, losingWindows]))
            .join(""),
        ) +
        "</details>",
    )
    .join("");
  const variants = runs
    .flatMap((run) =>
      run.variants.map((v) =>
        row([
          iso(run.end),
          run.connection,
          run.interval,
          profileName(run),
          v.size,
          `${fmt(v.scale)}×`,
          v.pre.samples,
          pf(v.pre.grossProfit, v.pre.grossLoss),
          v.pre.net,
          v.replay.samples,
          pf(v.replay.grossProfit, v.replay.grossLoss),
          v.replay.net,
          v.replay.drawdown,
          run.report.bookLive.length
            ? `${v.replay.green}/${run.report.bookLive.length} (${fmt((v.replay.green * 100) / run.report.bookLive.length)}%)`
            : "—",
        ]),
      ),
    )
    .join("");
  const detail = runs
    .map((run) => {
      const base = run.variants[0]!.replay;
      const raw = run.report;
      const hourly = raw.bookLive
        .map((h) =>
          row([
            iso(h.t),
            h.trades,
            h.wins,
            h.losses,
            h.realized,
            h.mtm,
            h.net,
            pf(h.grossProfit, h.grossLoss),
            h.openLegs,
          ]),
        )
        .join("");
      const selected = raw.selected
        .map((item) =>
          row([
            item.name,
            `${fmt(run.costs[item.symbol]! * 100)}%`,
            item.pre.samples,
            pf(item.pre.grossProfit, item.pre.grossLoss),
            item.requiredPf ?? "—",
            item.pre.net,
            item.replay.samples,
            pf(item.replay.grossProfit, item.replay.grossLoss),
            item.replay.net,
            item.replay.drawdown,
          ]),
        )
        .join("");
      const scale = Math.max(1e-8, ...raw.bookLive.map((h) => Math.abs(h.net)));
      const bars = raw.bookLive
        .map(
          (h) =>
            `<div class="bar" title="${iso(h.t)} · ${fmt(h.net)}"><i class="${h.net < 0 ? "down" : "up"}" style="--h:${fmt((Math.abs(h.net) / scale) * 48)}%"></i></div>`,
        )
        .join("");
      const actions = STRATEGY_TYPES.filter((kind) => run.strategies.includes(kind))
        .map((kind) => `${STRATEGY_LABELS[kind]} ${raw.strategyActions[kind]}`)
        .join(" · ");
      const independent = Object.entries(raw.indicationSummaries ?? {})
        .map(([name, result]) =>
          row([
            name,
            result.selected,
            result.samples,
            pf(result.grossProfit, result.grossLoss),
            result.net,
            result.drawdown,
            `${result.green}/${result.bookLive.length}`,
          ]),
        )
        .join("");
      return `<section><details><summary>${esc(run.connection)} · ${esc(run.interval)} · ${esc(profileName(run))} · ${iso(run.end)}</summary>
      <p>${esc(run.origin)} · ${raw.symbols}/${run.requested} symbols with complete coverage · ${raw.proven} configurations cleared preselection · ${raw.selected.length} selected for replay</p>
      <p>${fmt(raw.evaluatedConfigs)} market configurations scored. ${raw.rejectedPf === undefined ? "" : `${fmt(raw.rejectedPf)} failed preselection. `}${raw.disabledConfigs} market-specific configurations excluded by the published calibration.</p>
      <p>Pre window starts ${iso(run.end - (run.hours + run.preHours) * HOUR_MS)}. Replay starts ${iso(run.end - run.hours * HOUR_MS)} and ends ${iso(run.end)}.</p>
      <p>Replay calculation ${fmt(run.replayMs)} ms. Fill win rate ${base.samples ? fmt((base.wins * 100) / base.samples) + "%" : "—"}.</p>
      <p>${esc(raw.note)}</p>
      ${run.strategySettings ? `<p>Volume ${fmt(run.strategySettings.volumeFactor)}× · ${actions ? "Strategy actions " + esc(actions) : "No strategy sizing overlays"}. ${run.indication ? esc(run.indication) + " indication." : ""} ${run.range ? esc(run.range) + " target grid." : ""}</p>` : ""}
      ${raw.unavailable.length ? `<p>Missing contiguous data for ${esc(raw.unavailable.join(", "))}.</p>` : ""}
      ${run.feesEstimated.length ? `<p>Fee fallback applied to ${esc(run.feesEstimated.join(", "))}.</p>` : ""}
      <h3>Holdout P&amp;L</h3><div class="chart" role="img" aria-label="Net profit and loss per reporting period">${bars}</div>
      ${table(["UTC period", "Closes", "Wins", "Losses", "Realized", "MTM change", "Net", "Trade PF", "Open"], hourly)}
      ${independent ? `<h3>Independent indications</h3><p>Each indication selects its own qualifying configuration per market and period. These portfolios overlap and are not additive.</p>${table(["Indication", "Selections", "Closes", "PF", "Net", "Drawdown", "Positive hours"], independent)}` : ""}
      <h3>Selections by period</h3>
      ${table(["Symbol and configuration", "Costs", "Pre closes", "Pre PF", "Required PF", "Pre net", "Replay closes", "Replay PF", "Replay net", "Replay DD"], selected)}
      <p class="hash">Capture and cost SHA-256 ${run.evidence}</p></details></section>`;
    })
    .join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>CTS-H · BingX replay</title><style>
  :root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#10151e;color:#e9f1fb;font:16px/1.5 system-ui,sans-serif}
  main{max-width:1160px;margin:auto;padding:clamp(1rem,4vw,3rem)}header{border-bottom:2px solid #57d7bf;margin-bottom:2rem}
  h1{font-size:clamp(2rem,5vw,3.3rem);margin:0}h2{margin:.2rem 0 1rem}h3{margin-top:2rem}p{color:#a7b6ca}
  summary{cursor:pointer;margin:.8rem 0}section{padding:1.25rem;margin:1.5rem 0;background:#151d2b;border:1px solid #2a3649;border-radius:14px}.scroll{overflow:auto}
  .filters{display:flex;flex-wrap:wrap;gap:.8rem;align-items:end;margin:1rem 0}.filters label{display:grid;gap:.25rem;color:#a7b6ca;font-size:.85rem}.filters select,.filters input,button{background:#10151e;color:#e9f1fb;border:1px solid #43536b;border-radius:6px;padding:.5rem}.filters input{min-width:16rem}button{cursor:pointer;margin:.8rem 0}button[hidden]{display:none}
  table{width:100%;border-collapse:collapse;white-space:nowrap;font:13px/1.4 ui-monospace,monospace}
  td,th{text-align:right;padding:.6rem .5rem;border-bottom:1px solid #263247}th{color:#72dec9}td:first-child,th:first-child{text-align:left}
  .chart{height:130px;display:flex;gap:3px;background:linear-gradient(transparent 49.5%,#43536b 50%,transparent 50.5%);margin:1rem 0}
  .bar{position:relative;flex:1}.bar i{position:absolute;inset-inline:0;height:var(--h);border-radius:2px}.up{bottom:50%;background:#57d7bf}.down{top:50%;background:#f37c94}.hash{font-size:.8rem;overflow-wrap:anywhere}
  </style></head><body><main><header><h1>CTS-H · BingX replay</h1><p>Walk-forward results on closed USDT perpetual candles.</p></header>
  ${introduction}
  ${comparisons ? `<section><h2>Matched holdouts</h2>${table(["End", "Connection", "Candles", "Reference", "Trial", "Symbols", "Reference PF", "Trial PF", "Reference net", "Trial net", "Reference closes", "Trial closes", "Reference drawdown", "Trial drawdown", "Reference green", "Trial green"], comparisons)}</section>` : ""}
  ${coordination ? `<section><h2>Coordination comparison</h2><p>Rows pool qualified configuration outcomes by exit mode. Sets overlap across symbols and price paths, so pooled net/PF are diagnostics, not additive portfolio returns. The selected one-set-per-symbol portfolio is reported in each profile detail.</p>${table(["Profile", "Connection", "Coordination", "Tested sets", "Qualified sets", "Holdout closes", "Pooled PF", "Overlapping net", "Positive sets", "Mean set DD", "Max set DD"], coordination)}</section>` : ""}
  ${performanceRows ? `<section><h2>Indication and set outcomes</h2><p>These rows split qualified holdout results by indication, target range and coordination. Qualified-set returns overlap by symbol and are diagnostics. Rejected sets have no holdout trades.</p>${table(["Profile", "Indication", "Range", "Coordination", "Evaluated", "Excluded", "Qualified", "Holdout closes", "Pooled PF", "Net", "Positive sets", "Mean set DD", "Max set DD"], performanceRows)}<h3>Why sets did not qualify</h3>${table(["Profile", "Indication", "Gate result", "Rejected sets"], failureRows)}</section>` : ""}
  ${strategyOverview ? `<section><h2>Strategy and gate settings</h2>${table(["Profile", "Enabled overlays", "Paper actions", "Enabled indications", "Minimum closes / latest window", "Minimum PF", "Ranges", "TP ceiling / size / gate", "Intraday target / max hold"], strategyOverview)}${strategyTrials ? `<h3>Single-overlay comparison on the same selected sets</h3>${table(["Profile", "Overlay", "Actions", "Closes", "PF", "Net", "Drawdown", "Positive periods"], strategyTrials)}` : ""}<p>Each overlay is tested separately on the same preselected per-symbol sets. Action counts apply to that selected portfolio holdout. Per-set rows keep candidate entry/exit evidence separate from overlay position sizing.</p></section>` : ""}
  <section><h2>Holdout results by profile</h2>${table(["End", "Connection", "Candles", "Profile", "Sizing", "Scale", "Pre closes", "Pre PF", "Pre net", "Replay closes", "Replay PF", "Replay net", "Replay DD", "Green periods"], variants)}
  <p>The baseline is the original short grid behind the same passing gate. The filtered profile adds 0.8–2.0 ATR targets and calibrated 1h exclusions. Coordinated runs compare enabled indications and fixed, ATR-trailing and break-even exits. In all profiles, only sets admitted by the per-set PF, sample-count, recent-loss and lifetime rules execute in holdout. Modeled stop distance and costs are limited to 0.8% of planned notional per setup in filtered and coordinated profiles.</p>
  <p>Entries use the next candle open; candles that touch both stop and target hit the stop first. Managed stops update after the candle. Remaining positions close at the session boundary. Coordinated 1m, 5m and 15m sessions use the configured hold time; other intervals use 24 candles. PF includes taker fees and ${runs[0]?.slipBps ?? 0} bp slippage per fill. P&amp;L and candle-equity drawdown are in settlement units. Positive periods use hourly equity up to 1h and four-hour equity on 4h candles. Funding, depth and liquidation are outside the model.</p></section>
  <section><h2>Cross-project research</h2>
  <p><a href="https://github.com/mxssnx-creator/CTS-C/blob/main/docs/EXEC-INVERSE-20261122.md" target="_blank" rel="noreferrer">CTS-C’s 1m inverse study</a> reported its eight-bar ATR momentum candidate above PF 2.0 in three development windows, with 6, 12 and 21 accepted closes; the other three windows had no accepted closes. Its x02 observation also had no qualified orders, so this signal is included as a candidate and remains opt-in. <a href="https://github.com/mxssnx-creator/CTS-C/blob/main/docs/EXEC-AUTO-PF-20261122.md" target="_blank" rel="noreferrer">CTS-C’s Auto PF validation</a> used a 16-sample minimum from up to 40 outcomes and still found many thin 1m sets unable to qualify. This replay uses the same evidence scale, but independently applies CTS-H’s own gates.</p>
  <p><a href="https://github.com/mxssnx-creator/CTS-K-N/blob/0019ddb4fa5d555c94958bca3417c0f11a33e87b/PERFORMANCE-VALIDATION-REPORT-2026-08-10.md" target="_blank" rel="noreferrer">CTS-K-N’s set validation</a> reported separate strategy ledgers with positive and negative families, and warned that short target ranges lost on 1m/5m lanes. It is a different engine and its PF values are not copied as CTS-H evidence. These cross-project results guide hypotheses; only the x02 holdout below measures this CTS-H run.</p></section>
  <section><h2>Exclusion evidence</h2>
  <p>Historical calibration cutoffs ${CALIBRATION_CUTOFFS.map(iso).join(" · ")}.</p>
  <p>Each exclusion applies to one connection, symbol, indication and bracket. It required at least 24 closes, at least three losing periods with six or more closes each, zero adequately sampled winning periods and pooled PF no greater than 0.80. Alternate grid configurations share market data and their fills can be correlated.</p>
  ${calibration}</section>${detail}${setExplorer}</main></body></html>`;
}
