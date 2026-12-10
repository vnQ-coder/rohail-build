import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));

/** Files shipped to browsers that contain secret names, key shapes or server instructions. */
export function bundleLeaks(secrets: (string | undefined)[] = []): string[] {
  const bundle = files(".next/static");
  if (!bundle.length) throw new Error("no client bundle found: build first");
  return bundle.filter((file) => {
    const text = readFileSync(file, "utf8");
    return /OPENAI_API_KEY|UPSTASH_REDIS|sk-proj-|sk-test-not|You are Rohi,|Truth rules:/.test(text) || secrets.some((s) => s && text.includes(s));
  });
}
