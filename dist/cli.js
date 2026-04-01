#!/usr/bin/env node
/**
 * Volition Demo CLI
 * Run: npx volition-demo
 *
 * Demonstrates how Volition turns owner messages into ranked agent actions.
 */
import { scanIntents } from './intent-scanner.js';
import { rankActions, selectAction } from './decision-engine.js';
import { DEFAULT_CONFIG } from './types.js';
const now = Date.now();
const hour = 60 * 60 * 1000;
const day = 24 * hour;
// ─── Sample conversation (simulates 3 days of owner messages) ───
const sampleMessages = [
    // Day 1: Owner discusses a dashboard project
    { text: 'Build a monitoring dashboard for the API', timestamp: now - 3 * day, from: 'owner' },
    { text: 'The dashboard should show latency p50/p99', timestamp: now - 3 * day + hour, from: 'owner' },
    { text: 'We should add alerting when p99 > 500ms', timestamp: now - 2.5 * day, from: 'owner' },
    // Day 2: Owner mentions deployment automation
    { text: 'Deploy the staging environment', timestamp: now - 2 * day, from: 'owner' },
    { text: 'What do you think about using Terraform for infra?', timestamp: now - 1.5 * day, from: 'owner' },
    // Day 3: Owner urgently asks about a bug
    { text: 'Fix the login timeout bug — users are complaining', timestamp: now - 6 * hour, from: 'owner' },
    { text: 'The login bug is critical, drop everything else', timestamp: now - 2 * hour, from: 'owner' },
    // Agent messages (ignored by intent scanner)
    { text: 'I can set up Grafana for the dashboard', timestamp: now - 2.8 * day, from: 'agent' },
    { text: 'Terraform config is ready for review', timestamp: now - 1.2 * day, from: 'agent' },
];
// ─── Sample opportunities (what the agent could work on) ───
const sampleOpportunities = [
    {
        id: 'dash-1',
        title: 'Build monitoring dashboard with Grafana',
        description: 'Set up Grafana dashboard showing API latency p50/p99 metrics',
        deliverable: 'grafana-dashboard.json',
        verification: 'Dashboard loads and shows real-time metrics',
        source: 'intent',
        related_intent: 'Build a monitoring dashboard for the API',
        blocked_by: null,
        can_act_now: true,
        estimated_effort: 'medium',
    },
    {
        id: 'alert-1',
        title: 'Add p99 latency alerting',
        description: 'Configure alerts when p99 latency exceeds 500ms',
        deliverable: 'alert-rules.yaml',
        verification: 'Alert fires when test endpoint is slow',
        source: 'intent',
        related_intent: 'We should add alerting when p99 > 500ms',
        blocked_by: 'dash-1',
        can_act_now: false,
        estimated_effort: 'small',
    },
    {
        id: 'deploy-1',
        title: 'Deploy staging environment',
        description: 'Set up staging with Terraform and deploy current build',
        deliverable: 'terraform/staging/',
        verification: 'Staging URL returns 200',
        source: 'intent',
        related_intent: 'Deploy the staging environment',
        blocked_by: null,
        can_act_now: true,
        estimated_effort: 'large',
    },
    {
        id: 'bug-1',
        title: 'Fix login timeout bug',
        description: 'Investigate and fix the login timeout issue causing user complaints',
        deliverable: 'src/auth/timeout-fix.ts',
        verification: 'Login completes within 3 seconds',
        source: 'intent',
        related_intent: 'Fix the login timeout bug — users are complaining',
        blocked_by: null,
        can_act_now: true,
        estimated_effort: 'small',
    },
    {
        id: 'learn-1',
        title: 'Learn Terraform module patterns',
        description: 'Study Terraform module best practices for multi-env setups',
        deliverable: 'notes/terraform-patterns.md',
        verification: 'Notes file exists with > 500 words',
        source: 'skill_gap',
        blocked_by: null,
        can_act_now: true,
        estimated_effort: 'small',
    },
];
// ─── Run the demo ───
console.log('╔══════════════════════════════════════════════════════════╗');
console.log('║  Volition — AI Agent Motivation Engine                  ║');
console.log('║  "Not a brain. A mirror."                               ║');
console.log('╚══════════════════════════════════════════════════════════╝');
console.log();
// Step 1: Scan intents
console.log('━━━ Step 1: Scan Owner Intent ━━━');
const intents = scanIntents(sampleMessages, DEFAULT_CONFIG);
console.log(`Found ${intents.length} intents from ${sampleMessages.filter(m => m.from === 'owner').length} owner messages:\n`);
for (const intent of intents) {
    const bar = '█'.repeat(Math.round(intent.intensity * 20)).padEnd(20, '░');
    const type = intent.intent_type.padEnd(20);
    console.log(`  ${bar} ${(intent.intensity * 100).toFixed(0).padStart(3)}%  ${type} "${intent.topic}"`);
}
console.log();
// Step 2: Show opportunities
console.log('━━━ Step 2: Available Opportunities ━━━');
console.log(`${sampleOpportunities.length} total, ${sampleOpportunities.filter(o => o.can_act_now).length} actionable:\n`);
for (const opp of sampleOpportunities) {
    const status = opp.can_act_now ? '✓' : `✗ blocked by ${opp.blocked_by}`;
    console.log(`  [${status}] ${opp.title} (${opp.estimated_effort})`);
}
console.log();
// Step 3: Rank and select
console.log('━━━ Step 3: Decision Engine ━━━');
const ranked = rankActions(intents, sampleOpportunities);
console.log(`Ranked ${ranked.length} actionable opportunities:\n`);
for (let i = 0; i < ranked.length; i++) {
    const r = ranked[i];
    const marker = i === 0 ? '→' : ' ';
    console.log(`  ${marker} #${i + 1} [score: ${r.score.toFixed(3)}] ${r.opportunity.title}`);
    console.log(`       ${r.reason}`);
}
console.log();
// Step 4: Final selection
const selected = selectAction(ranked, DEFAULT_CONFIG, 0.15);
if (selected) {
    console.log('━━━ Step 4: Dispatch ━━━');
    console.log(`\n  Action:      ${selected.opportunity.title}`);
    console.log(`  Score:       ${selected.score.toFixed(3)}`);
    console.log(`  Deliverable: ${selected.opportunity.deliverable}`);
    console.log(`  Reason:      ${selected.reason}`);
    console.log(`  Verify:      ${selected.opportunity.verification}`);
}
else {
    console.log('  No action selected (all blocked or empty).');
}
console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('This is what Volition does every cycle: scan → rank → act.');
console.log('The agent always works on what matters most to the owner.');
console.log('Learn more: https://github.com/sparten0614-cpu/volition-engine');
