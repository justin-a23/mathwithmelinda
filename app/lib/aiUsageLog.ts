/**
 * One log line per AI call, so cost can be traced to a feature.
 *
 * The Anthropic bill only breaks spend down by model. Every call site logs
 * through here with a `feature` name; the lines land in CloudWatch (Lambda
 * and Amplify SSR logs alike) and can be filtered on the "AI_USAGE" prefix.
 * Counts only: never log prompts, answers, names or keys here.
 */
type UsageLike = {
  input_tokens?: number | null
  output_tokens?: number | null
  cache_read_input_tokens?: number | null
  cache_creation_input_tokens?: number | null
}

export function logAiUsage(entry: {
  feature: string
  model: string
  startedAt: number                 // Date.now() taken just before the call
  usage?: UsageLike | null
  stopReason?: string | null
  /** Small counts that explain the cost, e.g. { photos: 2, questions: 17, attempt: 2 }. */
  detail?: Record<string, string | number | boolean | null>
}): void {
  try {
    const u = entry.usage || {}
    console.log('AI_USAGE ' + JSON.stringify({
      feature: entry.feature,
      model: entry.model,
      ms: Date.now() - entry.startedAt,
      in: u.input_tokens ?? null,
      out: u.output_tokens ?? null,
      cacheRead: u.cache_read_input_tokens ?? 0,
      cacheWrite: u.cache_creation_input_tokens ?? 0,
      stop: entry.stopReason ?? null,
      ...(entry.detail || {}),
    }))
  } catch { /* logging must never break a request */ }
}
