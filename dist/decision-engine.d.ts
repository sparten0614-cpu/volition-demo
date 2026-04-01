/**
 * Volition — Decision Engine
 * Ranks opportunities by: intent_intensity x actionability x effort_preference
 * Deterministic: always picks the best available action.
 */
import type { Intent, Opportunity, RankedAction, VolitionConfig } from './types.js';
/**
 * Match an opportunity to intents and compute scores.
 */
export declare function rankActions(intents: Intent[], opportunities: Opportunity[]): RankedAction[];
/**
 * Select the best action, respecting the task/learn ratio.
 */
export declare function selectAction(ranked: RankedAction[], config: VolitionConfig, recentLearningRatio?: number): RankedAction | null;
