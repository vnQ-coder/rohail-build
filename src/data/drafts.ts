// Entries that are NOT cleared for publication. They appear only under `npm run dev`: production
// builds drop them (the condition removes the contents), and the assistant never reads this file.
// To publish one, move it into src/data/production.ts and delete its `draft` flag.
import type { Project } from "@/types/content";

export const drafts: Project[] = process.env.NODE_ENV === "development" ? [] : [];
