// Plain numbers, safe to share with the browser.
export const LIMITS = {
  bodyBytes: 32 * 1024,
  userMessageChars: 2_000,
  assistantMessageChars: 6_000,
  historyMessages: 12,
  historyChars: 12_000,
  outputTokens: 2_500,
  steps: 4,
  toolCalls: 6,
  totalMs: 45_000,
  requestsPerWindow: 10,
  windowMs: 10 * 60_000,
  requestsPerVisitorDay: 40,
  defaultDailyRequests: 200,
  defaultRetentionDays: 90,
  /** A slow database must not hold a reply up for long. */
  saveMs: 10_000,
} as const;
