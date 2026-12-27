import type { PlanGender } from "@/modules/mainline/features/plans/types";

/* A stored gender as a Plan keeps it; "unknown" and the rest are none. */
export const toPlanGender = (value: string | null): PlanGender | null =>
  value === "female" || value === "male" || value === "genderless"
    ? value
    : null;
