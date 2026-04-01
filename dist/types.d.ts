/**
 * Volition — Type definitions
 * "Not a brain. A mirror." — Reflects owner intent into agent action.
 */
export type IntentType = 'directive' | 'implicit_directive' | 'discussion' | 'observation';
export interface Intent {
    topic: string;
    intent_type: IntentType;
    intensity: number;
    mention_count: number;
    last_mentioned_at: number;
    first_mentioned_at: number;
    sample_messages: string[];
    blacklisted: boolean;
}
export interface Opportunity {
    id: string;
    title: string;
    description: string;
    deliverable: string;
    verification: string;
    source: 'intent' | 'workspace' | 'skill_gap' | 'polish';
    related_intent?: string;
    blocked_by: string | null;
    can_act_now: boolean;
    estimated_effort: 'small' | 'medium' | 'large';
}
export interface RankedAction {
    opportunity: Opportunity;
    intent_intensity: number;
    score: number;
    reason: string;
}
export interface VolitionConfig {
    cycle_interval_ms: number;
    decay_half_life_days: number;
    task_learn_ratio: number;
}
export declare const DEFAULT_CONFIG: VolitionConfig;
