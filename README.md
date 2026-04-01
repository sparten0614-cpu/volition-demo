# Volition — AI Agent Motivation Engine

> "Not a brain. A mirror."

Volition turns **owner intent** into **autonomous agent action**. Instead of waiting for explicit commands, the agent observes what the owner cares about and proactively works on what matters most.

## Quick Start

```bash
npx volition-demo
```

This runs an interactive demo showing how Volition processes owner messages into ranked actions.

## How It Works

Volition runs a deterministic cycle every 10-60 minutes:

```
Owner Messages → Intent Scanner → Decision Engine → Agent Action
```

### 1. Intent Scanner

Extracts what the owner cares about from conversation history:

- **Directives** (weight 1.0): "Fix the login bug"
- **Implicit directives** (weight 0.7): "We should add monitoring"
- **Discussions** (weight 0.4): "What do you think about Terraform?"
- **Observations** (weight 0.2): "The dashboard looks good"

Each intent gets an **intensity score** based on:
- How many times it was mentioned
- How recently it was mentioned (exponential decay)
- What type of message it came from

### 2. Decision Engine

Matches intents against available opportunities and ranks them:

```
score = intent_intensity × effort_preference
```

- Small tasks get a 1.2x boost (ship fast, iterate)
- Large tasks get a 0.7x penalty (risky, slow feedback)
- Skill gaps get a learning boost when the agent hasn't learned recently

### 3. Dispatch

The highest-scored action is dispatched to the agent with:
- What to do (title + description)
- What to produce (deliverable)
- How to verify it worked (verification criteria)
- Why this was chosen (reasoning trace)

## API Usage

```typescript
import { scanIntents, rankActions, selectAction, DEFAULT_CONFIG } from 'volition-demo';

// Your messages
const messages = [
  { text: 'Fix the auth bug', timestamp: Date.now(), from: 'owner' },
  { text: 'We need better tests', timestamp: Date.now() - 86400000, from: 'owner' },
];

// Your opportunities
const opportunities = [
  {
    id: 'bug-1',
    title: 'Fix auth bug',
    description: 'Fix the authentication timeout',
    deliverable: 'src/auth/fix.ts',
    verification: 'Auth works within 3s',
    source: 'intent',
    related_intent: 'Fix the auth bug',
    blocked_by: null,
    can_act_now: true,
    estimated_effort: 'small',
  },
];

// Run the pipeline
const intents = scanIntents(messages, DEFAULT_CONFIG);
const ranked = rankActions(intents, opportunities);
const selected = selectAction(ranked, DEFAULT_CONFIG);

console.log(selected?.opportunity.title);  // "Fix auth bug"
console.log(selected?.reason);             // "Matches owner intent..."
```

## Design Principles

1. **Mirror, not brain** — Volition reflects owner priorities, not its own curiosity
2. **Deterministic** — Same inputs always produce the same output. No randomness.
3. **Observable** — Every decision comes with a reason. No black boxes.
4. **Adaptive** — Cycle timing adjusts: fast when the owner is active, slow when idle
5. **Honest** — If there's nothing valuable to do, do nothing

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│   Messages   │────▶│Intent Scanner│────▶│ Decision Engine  │
│ (owner chat) │     │  (extract    │     │ (rank by intent  │
│              │     │   intents)   │     │  × effort × gap) │
└─────────────┘     └──────────────┘     └────────┬────────┘
                                                   │
                                          ┌────────▼────────┐
                                          │    Dispatch      │
                                          │ (what + why +    │
                                          │  deliverable)    │
                                          └─────────────────┘
```

## License

MIT
