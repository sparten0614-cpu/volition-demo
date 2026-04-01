/**
 * Volition — AI Agent Motivation Engine
 * "Not a brain. A mirror."
 *
 * Volition turns owner intent into autonomous agent action through a
 * deterministic pipeline:
 *   1. Scan messages → extract intents with intensity scores
 *   2. Match intents → identify actionable opportunities
 *   3. Rank & select → pick the highest-value action
 *   4. Dispatch → tell the agent what to do and why
 */

export { scanIntents } from './intent-scanner.js';
export { rankActions, selectAction } from './decision-engine.js';
export type {
  Intent,
  IntentType,
  Opportunity,
  RankedAction,
  VolitionConfig,
} from './types.js';
export { DEFAULT_CONFIG } from './types.js';
