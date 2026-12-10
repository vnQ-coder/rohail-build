// npm run check:env                 checks the local configuration
// npm run check:env -- --production checks it as if it were a deployment
import { existsSync } from "node:fs";
import { checkEnv } from "../src/lib/env-check.ts";

// Variables already set in the shell win, then .env.local, then .env.
for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);

const findings = checkEnv(process.env, process.argv.includes("--production"));
for (const f of findings) console.log(`${f.level.toUpperCase()}  ${f.message}`);
if (!findings.length) console.log("Environment looks complete.");
process.exit(findings.some((f) => f.level === "error") ? 1 : 0);
