/**
 * Volition — Intent Scanner
 * Extracts owner intent from conversation messages.
 * Intensity = mention_count x recency_weight x type_weight
 */

import type { Intent, IntentType, VolitionConfig } from './types.js';

const TYPE_WEIGHTS: Record<IntentType, number> = {
  directive: 1.0,           // "do this" — strongest signal
  implicit_directive: 0.7,  // "we should..." — strong but indirect
  discussion: 0.4,          // "what do you think about..." — moderate
  observation: 0.2,         // "interesting that..." — weak signal
};

interface Message {
  text: string;
  timestamp: number;
  from: 'owner' | 'agent' | 'other';
}

/**
 * Classify a message into an intent type based on language patterns.
 */
function classifyIntent(text: string): IntentType {
  const lower = text.toLowerCase();
  // Check discussion/question patterns first (they may contain action words)
  if (/\b(what if|should we|could we|how about|thoughts on|what do you think)\b/.test(lower)) {
    return 'discussion';
  }
  if (/\b(we should|let's|need to|want to|plan to|going to)\b/.test(lower)) {
    return 'implicit_directive';
  }
  if (/\b(do|make|create|fix|build|implement|add|write|set up|deploy|drop everything|critical|urgent)\b/.test(lower)) {
    return 'directive';
  }
  return 'observation';
}

/**
 * Extract topic keywords from a message (simple approach).
 */
function extractTopic(text: string): string {
  // Remove common words, keep the first meaningful phrase
  const cleaned = text
    .replace(/["""''`]/g, '')
    .replace(/https?:\/\/\S+/g, '')
    .trim();

  // Take first 60 chars as topic summary
  const topic = cleaned.slice(0, 60).replace(/\s+/g, ' ').trim();
  return topic || 'unknown';
}

/**
 * Compute recency weight: exponential decay based on half-life.
 */
function recencyWeight(timestampMs: number, nowMs: number, halfLifeDays: number): number {
  const ageMs = nowMs - timestampMs;
  const ageDays = ageMs / (1000 * 60 * 60 * 24);
  return Math.pow(0.5, ageDays / halfLifeDays);
}

/**
 * Scan messages and extract owner intents with intensity scores.
 */
export function scanIntents(messages: Message[], config: VolitionConfig): Intent[] {
  const now = Date.now();
  const intentMap = new Map<string, Intent>();

  const ownerMessages = messages.filter(m => m.from === 'owner');

  for (const msg of ownerMessages) {
    const intentType = classifyIntent(msg.text);
    const topic = extractTopic(msg.text);
    const topicKey = topic.toLowerCase().slice(0, 30);

    const existing = intentMap.get(topicKey);
    if (existing) {
      existing.mention_count++;
      existing.last_mentioned_at = Math.max(existing.last_mentioned_at, msg.timestamp);
      if (existing.sample_messages.length < 3) {
        existing.sample_messages.push(msg.text.slice(0, 100));
      }
      // Upgrade type if stronger signal found
      if (TYPE_WEIGHTS[intentType] > TYPE_WEIGHTS[existing.intent_type]) {
        existing.intent_type = intentType;
      }
    } else {
      intentMap.set(topicKey, {
        topic,
        intent_type: intentType,
        intensity: 0, // computed below
        mention_count: 1,
        last_mentioned_at: msg.timestamp,
        first_mentioned_at: msg.timestamp,
        sample_messages: [msg.text.slice(0, 100)],
        blacklisted: false,
      });
    }
  }

  // Compute intensity for each intent
  for (const intent of intentMap.values()) {
    const recency = recencyWeight(intent.last_mentioned_at, now, config.decay_half_life_days);
    const typeWeight = TYPE_WEIGHTS[intent.intent_type];
    const mentionFactor = Math.min(intent.mention_count / 5, 1.0); // saturates at 5 mentions
    intent.intensity = recency * typeWeight * (0.3 + 0.7 * mentionFactor);
  }

  // Sort by intensity descending
  const intents = Array.from(intentMap.values());
  intents.sort((a, b) => b.intensity - a.intensity);

  return intents;
}
