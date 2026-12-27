import { describe, expect, it } from "vitest";

import {
  getEvError,
  getIvError,
  parseSpread,
  toSpreadFields,
} from "./simulator-spread";

const evs = { max: 252, total: 510 };

describe("IVs and EVs as typed", () => {
  it("keeps only the stats that are set, 0 included", () => {
    const fields = toSpreadFields({ atk: 0, spe: 31 });

    expect(fields).toMatchObject({ atk: "0", hp: "", spe: "31" });
    expect(parseSpread(fields, 31)).toEqual({ atk: 0, spe: 31 });
  });

  it("refuses a number out of range or not whole", () => {
    expect(getIvError(toSpreadFields({ hp: 32 }), 31)).toContain("0 to 31");
    expect(getIvError({ ...toSpreadFields({}), hp: "1.5" }, 31)).not.toBeNull();
    expect(getIvError(toSpreadFields({ hp: 31 }), 31)).toBeNull();
  });

  it("refuses more EVs than a Pokémon can have", () => {
    expect(getEvError(toSpreadFields({ atk: 252, spe: 252 }), evs)).toBeNull();
    expect(
      getEvError(toSpreadFields({ atk: 252, hp: 7, spe: 252 }), evs),
    ).toContain("511");
  });
});
