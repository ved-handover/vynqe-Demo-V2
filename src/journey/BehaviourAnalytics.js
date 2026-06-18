/* ══════════════════════════════════════════════════
   BehaviourAnalytics.js  —  V2 Phase 4
   Pure function. Takes journey state, returns four
   named behaviour signals for human/Mission-Control
   display.

   This is a LABELING layer, not a decision layer —
   AssistRules.js remains the single source of truth
   for decisions and is untouched by this module. Both
   read the same eventCounts independently; this module
   exists purely to translate raw counters into the
   named signal vocabulary the project's architecture
   doc calls for (AffordabilitySensitivity,
   VerificationFriction, ContinuationIntent,
   PauseBehaviour) so Mission Control can show "what
   kind of behaviour is this" alongside "what should we
   do about it."
   ══════════════════════════════════════════════════ */

export const SIGNAL_LEVEL = {
  LOW:    "Low",
  MEDIUM: "Medium",
  HIGH:   "High",
};

/**
 * Derive the four named behaviour signals for a journey.
 *
 * @param {object} journey  - Full journey object from JourneyStore
 * @returns {object}        - { affordabilitySensitivity, verificationFriction,
 *                               continuationIntent, pauseBehaviour }
 */
export function deriveBehaviourInsights(journey) {
  const { eventCounts = {}, visitedChannels = [] } = journey;
  const {
    emiEdits          = 0,
    repaymentRevisits = 0,
    kycRetries        = 0,
    docFailures       = 0,
    inactiveMinutes   = 0,
  } = eventCounts;

  return {
    affordabilitySensitivity: _affordability(emiEdits, repaymentRevisits),
    verificationFriction:     _verification(kycRetries, docFailures),
    continuationIntent:       _continuation(visitedChannels),
    pauseBehaviour:           _pause(inactiveMinutes),
  };
}

/* ── Individual signal derivations — each maps directly
   to a counter AssistRules.js already reads, so every
   signal stays traceable to an observable event. ── */

function _affordability(emiEdits, repaymentRevisits) {
  const score = emiEdits + repaymentRevisits * 2; // revisits weigh more — deliberate re-check vs. a slider drag
  const level =
    score > 6 ? SIGNAL_LEVEL.HIGH :
    score > 2 ? SIGNAL_LEVEL.MEDIUM :
    SIGNAL_LEVEL.LOW;
  return {
    level,
    basis: emiEdits > 0 || repaymentRevisits > 0
      ? `EMI edited ${emiEdits} time${emiEdits !== 1 ? "s" : ""}, repayment revisited ${repaymentRevisits} time${repaymentRevisits !== 1 ? "s" : ""}`
      : "No EMI or repayment activity yet",
  };
}

function _verification(kycRetries, docFailures) {
  const score = kycRetries + docFailures;
  const level =
    score > 2 ? SIGNAL_LEVEL.HIGH :
    score > 0 ? SIGNAL_LEVEL.MEDIUM :
    SIGNAL_LEVEL.LOW;
  return {
    level,
    basis: score > 0
      ? `PAN retried ${kycRetries} time${kycRetries !== 1 ? "s" : ""}, document upload failed ${docFailures} time${docFailures !== 1 ? "s" : ""}`
      : "No verification or upload failures",
  };
}

function _continuation(visitedChannels) {
  const n = visitedChannels.length;
  const level =
    n >= 3 ? SIGNAL_LEVEL.HIGH :
    n === 2 ? SIGNAL_LEVEL.MEDIUM :
    SIGNAL_LEVEL.LOW;
  return {
    level,
    basis: n > 1
      ? `Resumed via ${n} channels (${visitedChannels.join(" → ")})`
      : n === 1
        ? `Active on a single channel so far (${visitedChannels[0]})`
        : "No channel activity recorded yet",
  };
}

function _pause(inactiveMinutes) {
  let type, basis;
  if (inactiveMinutes >= 5) {
    type = "DeliberatePause";
    basis = `Inactive for ${_fmt(inactiveMinutes)} — a real gap since last interaction`;
  } else if (inactiveMinutes >= 2) {
    type = "ShortPause";
    basis = `Inactive for ${_fmt(inactiveMinutes)} — brief gap, likely just reading or switching apps`;
  } else {
    type = "Active";
    basis = "No meaningful inactivity detected";
  }
  return { type, basis };
}

function _fmt(mins) {
  if (mins < 60) return `${mins} min`;
  if (mins < 1440) return `${Math.round(mins / 60)} hr`;
  return `${Math.round(mins / 1440)} day${mins >= 2880 ? "s" : ""}`;
}
