/**
 * Model order for the meal-logging Gemini calls (typed meals and food photos).
 *
 * gemini-3.8-flash, the previous default, was returning HTTP 503 "high demand"
 * or taking about a minute to answer, which is longer than our request timeout,
 * so meal logging failed. The lite models answer in a second or two. If the
 * first model fails, the second one is tried.
 */
const PRIMARY_MEAL_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MEAL_MODEL = "gemini-3.1-flash-lite";

/** Read at call time: some hosts only populate process.env per request. */
export function mealModelCandidates(): string[] {
  const preferred = process.env.GEMINI_MODEL?.trim() || PRIMARY_MEAL_MODEL;
  const models = [preferred, PRIMARY_MEAL_MODEL, FALLBACK_MEAL_MODEL];
  return [...new Set(models)].slice(0, 2);
}
