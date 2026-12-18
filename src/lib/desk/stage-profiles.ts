import { DEFAULT_EXEC_STAGE, DEFAULT_STAGES, withStageManagement, type StageGate } from "./stages.ts";
import { DEFAULT_MANAGEMENT, type Management } from "./portfolio-sizing.ts";

export const STAGE_PROFILES = [
  "baseline", "responsive", "inherited-protection", "responsive-carry", "responsive-shadow", "responsive-path-shadow", "responsive-path-25",
] as const;
export type StageProfile = typeof STAGE_PROFILES[number];

export function isStageProfile(value: string): value is StageProfile {
  return (STAGE_PROFILES as readonly string[]).includes(value);
}

export function usesPathShadow(profile: StageProfile) {
  return profile === "responsive-path-shadow" || profile === "responsive-path-25";
}

const defaultManagement = DEFAULT_MANAGEMENT.filter(plan => plan.id !== "fixed-size");

/** Trial settings affect stage qualification. Entries still use the exact Last-25 execution check. */
export function stageProfile(
  profile: StageProfile,
  management: readonly Management[] | null = defaultManagement,
): StageGate[] {
  const stages = [...DEFAULT_STAGES, DEFAULT_EXEC_STAGE].map(stage => ({ ...stage }));
  const real = stages[2]!;
  if (management) real.variants = withStageManagement(real.variants!, management);
  if (profile.startsWith("responsive")) {
    Object.assign(stages[0]!, { window: 32, recent: 8, minSamples: 10, minZ: 1.65 });
    Object.assign(stages[1]!, { window: 16, recent: 8, minSamples: 8, minZ: 1.65 });
    Object.assign(real, { window: 32, recent: 10, minSamples: 8, minZ: 1.65 });
  }
  if (profile === "responsive-carry") {
    real.minSamples = 25;
    stages[3]!.carryClosedEvidence = true;
  }
  const pathShadow = usesPathShadow(profile);
  if (profile === "responsive-shadow" || pathShadow) {
    real.propagateShadow = true;
  }
  if (pathShadow) stages[1]!.propagateShadow = true;
  if (profile === "responsive-path-25") Object.assign(stages[3]!, {window:25,minSamples:25,minZ:1.65});
  if (profile === "inherited-protection") {
    Object.assign(stages[1]!, { window: 20, minSamples: 10 });
    Object.assign(real, { window: 40, minSamples: 10 });
    real.variants = real.variants!.map(variant => ({ ...variant, inheritProtection: true }));
  }
  return stages;
}
