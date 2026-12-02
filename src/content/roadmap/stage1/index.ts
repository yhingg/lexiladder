import type { GateForm, Unit } from "../types";
import { unit as u01 } from "./u01";
import { unit as u02 } from "./u02";
import { unit as u03 } from "./u03";
import { form as fDev } from "./f-dev";

export const STAGE1_UNITS: Unit[] = [u01, u02, u03];
export const STAGE1_GATES: GateForm[] = [fDev];
