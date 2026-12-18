export type RangePfFloors = Readonly<Record<string,number>>;
export const DEFAULT_STAGED_RANGE_PF: RangePfFloors = {
  "Sprint 20bp":1.55,"Sprint 30bp":1.5,"Sprint 36bp":1.5,"Sprint 38bp":1.5,"Sprint 42bp":1.45,"Quick 52bp":1.4,Micro:1.35,
};
export const DEFAULT_FAST_BRACKET_PF: RangePfFloors = {"equal-20bp":1.55,"equal-30bp":1.5,"equal-36bp":1.5,"equal-38bp":1.5,"equal-40bp":1.45};

export function validatePfFloors(floors:RangePfFloors|undefined) {
  if (floors!==undefined && (!floors || typeof floors!=="object" || Array.isArray(floors) ||
      Object.values(floors).some(pf=>!Number.isFinite(pf)||pf<=1)))
    throw new Error("Every configured range or bracket PF floor must be above 1.");
}

export function configuredPfFloor(base:number, range:string, bracket:string|undefined,
  rangeFloors?:RangePfFloors, bracketFloors?:RangePfFloors) {
  const rangeFloor=rangeFloors && Object.hasOwn(rangeFloors,range) ? rangeFloors[range]! : base;
  const bracketFloor=bracket && bracketFloors && Object.hasOwn(bracketFloors,bracket) ? bracketFloors[bracket]! : base;
  return Math.max(base,rangeFloor,bracketFloor);
}
