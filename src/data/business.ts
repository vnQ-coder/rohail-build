// Facts Rohi quotes directly, without asking a model. Only you can supply them.
import { engagementRange } from "./site.ts";

export const business = {
  /** For example "Taking on one new project from January 2027". Null until you confirm it. */
  availability: null as string | null,
  priceRange: engagementRange,
};
