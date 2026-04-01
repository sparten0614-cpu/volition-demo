/**
 * Volition — Decision Engine
 * Ranks opportunities by: intent_intensity x actionability x effort_preference
 * Deterministic: always picks the best available action.
 */

import type { Intent, Opportunity, RankedAction, VolitionConfig } from './types.js';

const EFFORT_SCORES: Record<string, number> = {
  small: 1.2,
  medium: 1.0,
  large: 0.7,
};

/**
 * Match an opportunity to intents and compute scores.
 */
export function rankActions(
  intents: Intent[],
  opportunities: Opportunity[],
): RankedAction[] {
  const actionable = opportunities.filter(o => o.can_act_now);
  if (actionable.length === 0) return [];

  const ranked: RankedAction[] = actionable.map(opp => {
    let intentIntensity = 0;
    let matchedIntent: Intent | undefined;

    for (const intent of intents) {
      if (intent.blacklisted) continue;
      const oppText = (opp.title + ' ' + opp.description).toLowerCase();
      const intentLower = intent.topic.toLowerCase();
      const matchLen = Math.min(intentLower.length, 15);
      if (matchLen < 4) continue;

      if (oppText.includes(intentLower.slice(0, matchLen)) ||
          (opp.related_intent && opp.related_intent === intent.topic)) {
        if (intent.intensity > intentIntensity) {
          intentIntensity = intent.intensity;
          matchedIntent = intent;
        }
      }
    }

    const effortScore = EFFORT_SCORES[opp.estimated_effort] || 1.0;
    const baseScore = intentIntensity > 0 ? intentIntensity : 0.1;
    const learningBoost = opp.source === 'skill_gap' ? 0.3 : 0;
    const score = (baseScore + learningBoost) * effortScore;

    const reason = matchedIntent
      ? `Matches owner intent "${matchedIntent.topic}" (intensity: ${intentIntensity.toFixed(2)}, mentioned ${matchedIntent.mention_count}x)`
      : opp.source === 'skill_gap'
        ? `Skill gap learning: ${opp.title}`
        : `Background task (no direct owner intent match)`;

    return { opportunity: opp, intent_intensity: intentIntensity, score, reason };
  });

  ranked.sort((a, b) => b.score - a.score);
  return ranked;
}

/**
 * Select the best action, respecting the task/learn ratio.
 */
export function selectAction(
  ranked: RankedAction[],
  config: VolitionConfig,
  recentLearningRatio = 0,
): RankedAction | null {
  if (ranked.length === 0) return null;

  if (recentLearningRatio >= config.task_learn_ratio) {
    const taskAction = ranked.find(r => r.opportunity.source !== 'skill_gap');
    if (taskAction) return taskAction;
  }

  if (recentLearningRatio < config.task_learn_ratio * 0.5) {
    const learnAction = ranked.find(r => r.opportunity.source === 'skill_gap');
    if (learnAction && learnAction.score > 0.2) return learnAction;
  }

  return ranked[0];
}
