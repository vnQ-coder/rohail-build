import { z } from "zod";

export const line = (max = 240) => z.string().trim().min(1).max(max);
export const list = (min: number, max: number, chars = 240) => z.array(line(chars)).min(min).max(max);
