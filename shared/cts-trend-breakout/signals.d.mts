export type MinuteCandle = {
  timestamp: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}
export type SignalProfile = {
  family: "trend" | "breakout"
  period: number
  timeframes: number[]
  feature: string
  id: string
}
export type SignalClock = {
  lastTimestamp?: number
  frames?: Record<number, unknown>
}
export const TIMEFRAMES: number[]
export const PERIODS: number[]
export const FEATURES: string[]
export const FRAME_SETS: number[][]
export const TREND_BREAKOUT_SOURCES: { id: string; label: string; kind: "tactic" }[]
export function signalProfiles(): SignalProfile[]
export function signalProfile(id: string): SignalProfile | undefined
export function trendBreakoutProfile(id: string): SignalProfile | undefined
export function observeMinute(state: SignalClock, bar: MinuteCandle): void
export function directionFor(state: SignalClock, profile: SignalProfile): number
