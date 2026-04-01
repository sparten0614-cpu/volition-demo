/**
 * Volition — Intent Scanner
 * Extracts owner intent from conversation messages.
 * Intensity = mention_count x recency_weight x type_weight
 */
import type { Intent, VolitionConfig } from './types.js';
interface Message {
    text: string;
    timestamp: number;
    from: 'owner' | 'agent' | 'other';
}
/**
 * Scan messages and extract owner intents with intensity scores.
 */
export declare function scanIntents(messages: Message[], config: VolitionConfig): Intent[];
export {};
