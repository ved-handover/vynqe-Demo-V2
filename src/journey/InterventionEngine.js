/* ══════════════════════════════════════════════════
   InterventionEngine.js  —  V2 Phase 4
   Turns evaluateAssist() output + BehaviourAnalytics
   signals into a Recommended Intervention object —
   the thing that actually gets sent to a channel.

   Decision logic itself is NOT duplicated here.
   AssistRules.evaluateAssist() remains the single
   source of truth for "what should happen." This file
   only maps that decision into something deliverable:
   which channel, what message, how confident, status.
   ══════════════════════════════════════════════════ */

import { evaluateAssist, assistLabel, assistChannel } from "./AssistRules.js";
import { deriveBehaviourInsights } from "./BehaviourAnalytics.js";

export const INTERVENTION_STATUS = {
  PENDING:  "Pending",
  SENT:     "Sent",
  RESUMED:  "Resumed",
};

export const INTERVENTION_SCHEDULE = {
  IMMEDIATE: "Immediate",
  DELAYED:   "Delayed",
};

/* Message templates keyed by assistType. Each one references the
   journey's real currentStep so the nudge is specific, not generic —
   per the "nudge should say exactly where they left off" requirement. */
const MESSAGE_TEMPLATES = {
  educate: (stepLabel) =>
    `We noticed you've been adjusting your EMI a few times. Want a quick walkthrough of how repayment works before you continue at ${stepLabel}?`,
  guide: (stepLabel) =>
    `Your application is waiting at ${stepLabel}. Pick up exactly where you left off — it only takes a minute to continue.`,
  escalate: (stepLabel) =>
    `It looks like you've run into a few issues at ${stepLabel}. A specialist can help sort this out — would you like a callback?`,
  wait: (stepLabel) =>
    `No rush — your application is saved at ${stepLabel}. Come back anytime to continue.`,
};

const STEP_LABELS = {
  home: "the homepage", products: "Products", calculator: "the EMI Calculator",
  eligibility: "Eligibility", personal: "Personal Details", pan: "PAN Verification",
  employment: "Employment Details", income: "Income Verification",
  review: "Review", success: "Submission",
};

/**
 * Build a Recommended Intervention from the current journey state.
 * Returns null if no intervention is warranted (decision is
 * Suppress/None) — callers must handle that case explicitly rather
 * than sending a hollow message.
 *
 * @param {object} journey - full journey object (from getActiveJourney/getJourney)
 * @returns {object|null}
 */
export function buildIntervention(journey) {
  if (!journey) return null;

  const assist = evaluateAssist(journey);
  const insights = deriveBehaviourInsights(journey);

  if (!assist.assistType || assist.decision === "Suppress" || assist.decision === "None") {
    return null;
  }

  const stepLabel = STEP_LABELS[journey.currentStep] || "your application";
  const template = MESSAGE_TEMPLATES[assist.assistType] || MESSAGE_TEMPLATES.guide;

  return {
    id:        `INT_${journey.journeyId}_${Date.now()}`,
    journeyId: journey.journeyId,
    channel:   assistChannel(assist.assistType),
    label:     assistLabel(assist.assistType),
    reason:    assist.reason,
    message:   template(stepLabel),
    confidence: _confidence(assist, journey),
    schedule:  assist.decision === "Wait" ? INTERVENTION_SCHEDULE.DELAYED : INTERVENTION_SCHEDULE.IMMEDIATE,
    status:    INTERVENTION_STATUS.PENDING,
    insights,
    assist,
  };
}

/* Confidence = how far past threshold the triggering count is, as a
   ratio, capped to a clean 0-100 display range. A presenter or
   reviewer can see *why* the number is what it is — every input
   traces back to a real counter, nothing is a guess. */
function _confidence(assist, journey) {
  const { eventCounts = {} } = journey;
  const {
    emiEdits = 0, repaymentRevisits = 0, kycRetries = 0,
    docFailures = 0, inactiveMinutes = 0,
  } = eventCounts;

  let ratio;
  switch (assist.reason) {
    case "emi_friction":
      ratio = Math.max(emiEdits / 5, repaymentRevisits / 3);
      break;
    case "kyc_retry":
      ratio = kycRetries / 2;
      break;
    case "doc_friction":
      ratio = docFailures / 1;
      break;
    case "mid_journey_lapse":
      ratio = inactiveMinutes / 5;
      break;
    case "early_inactivity":
      ratio = inactiveMinutes / 2;
      break;
    case "compound_friction":
      ratio = (docFailures + kycRetries + inactiveMinutes) / 6;
      break;
    default:
      ratio = 1;
  }

  const pct = Math.min(Math.round(ratio * 60 + 40), 98); // floor 40, ceiling 98 — never claim false certainty
  return pct;
}
