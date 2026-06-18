/* ══════════════════════════════════════════════════
   AssistRules.js  —  V2
   Pure function rule engine.
   Takes journey state, returns the full reasoning chain.
   No side effects — just reads, returns.
   ══════════════════════════════════════════════════ */

/* ── Rule table (locked for demo, rule-based only) ──
   Behaviour                     → Decision
   ────────────────────────────────────────────────
   EMI edits > 5                 → EDUCATE  (repayment understanding)
   Repayment revisits > 3        → EDUCATE  (affordability concern)
   Doc failures > 1              → GUIDE    (document friction)
   KYC retries > 2               → GUIDE    (verification friction)
   Pause after KYC step          → GUIDE    (continuation prompt)
   Inactivity > 2 min, progress < 40   → WAIT  (early-stage drop)
   Inactivity > 5 min, progress ≥ 40   → GUIDE  (mid-journey lapse)
   Stable periodic pattern       → SUPPRESS (deliberate evaluator)
   Progress ≥ 80, no friction    → SUPPRESS (self-sufficient, no nudge)
   No threshold crossed          → NONE     (insufficient signal)

   NOTE: inactiveMinutes is now computed live from real elapsed wall-clock
   time between events (JourneyStore.addEvent), not a seeded static number.
   Thresholds are set to be realistically demoable within a live presenter
   walkthrough (minutes, not days) — a presenter switching channels or
   pausing to talk for ~2-5 min will cross these naturally.
   ─────────────────────────────────────────────────── */

export const DECISION = {
  ASSIST:   "Assist",
  SUPPRESS: "Suppress",
  WAIT:     "Wait",
  NONE:     "None",
};

export const ASSIST_TYPE = {
  EDUCATE:  "educate",
  GUIDE:    "guide",
  ESCALATE: "escalate",
  WAIT:     "wait",
  NONE:     null,
};

/**
 * Evaluate assist rules for a given journey state.
 *
 * @param {object} journey  - Full journey object from JourneyStore
 * @returns {object}        - { observed[], interpretation, decision, assistType, reason, suppressed }
 */
export function evaluateAssist(journey) {
  const {
    eventCounts = {},
    progress = 0,
    lifecycleState = "",
    signal,
  } = journey;

  const {
    emiEdits          = 0,
    repaymentRevisits = 0,
    kycRetries        = 0,
    docFailures       = 0,
    inactiveMinutes   = 0,
  } = eventCounts;

  /* ── Collect observations ── */
  const observed = [];

  if (emiEdits > 0)
    observed.push(`EMI amount or tenure changed ${emiEdits} time${emiEdits > 1 ? "s" : ""}`);
  if (repaymentRevisits > 0)
    observed.push(`Repayment section visited ${repaymentRevisits} time${repaymentRevisits > 1 ? "s" : ""}`);
  if (docFailures > 0)
    observed.push(`Document upload failed ${docFailures} time${docFailures > 1 ? "s" : ""}`);
  if (kycRetries > 0)
    observed.push(`KYC step retried ${kycRetries} time${kycRetries > 1 ? "s" : ""}`);
  if (inactiveMinutes >= 2)
    observed.push(`Session inactive for ${_formatMinutes(inactiveMinutes)}`);
  if (progress >= 80)
    observed.push(`Journey ${progress}% complete`);

  /* ── Rule evaluation (live — always computed from real eventCounts) ── */

  /* Rule: Suppress — stable periodic evaluator */
  if (signal === "deliberate_pause") {
    return {
      observed,
      interpretation:  "Periodic deliberate evaluator — borrower is pacing themselves, not stuck",
      decision:        DECISION.SUPPRESS,
      assistType:      ASSIST_TYPE.NONE,
      reason:          "deliberate_pause",
      suppressed:      true,
    };
  }

  /* Rule: Suppress — high progress, no friction signals */
  if (progress >= 80 && emiEdits <= 2 && docFailures === 0 && kycRetries === 0) {
    return {
      observed,
      interpretation:  "Journey progressing well — borrower self-sufficient, no friction detected",
      decision:        DECISION.SUPPRESS,
      assistType:      ASSIST_TYPE.NONE,
      reason:          "high_progress_no_friction",
      suppressed:      true,
    };
  }

  /* Rule: Educate — repayment concern */
  if (emiEdits > 5 || repaymentRevisits > 3) {
    return {
      observed,
      interpretation:  "Affordability concern — borrower uncertain repayment fits budget",
      decision:        DECISION.ASSIST,
      assistType:      ASSIST_TYPE.EDUCATE,
      reason:          "emi_friction",
      suppressed:      false,
    };
  }

  /* Rule: Guide — document friction */
  if (docFailures > 1 || kycRetries > 2) {
    const isKYC = lifecycleState === "Document Submission" || lifecycleState === "Verification";
    return {
      observed,
      interpretation:  isKYC
        ? "Verification friction — borrower struggling with document upload"
        : "Documentation friction — borrower unable to complete upload",
      decision:        DECISION.ASSIST,
      assistType:      ASSIST_TYPE.GUIDE,
      reason:          kycRetries > 2 ? "kyc_retry" : "doc_friction",
      suppressed:      false,
    };
  }

  /* Rule: Guide — paused mid-journey for a meaningful stretch */
  if (inactiveMinutes >= 5 && progress >= 40) {
    return {
      observed,
      interpretation:  "Mid-journey lapse — intent was high, re-entry prompt may help",
      decision:        DECISION.ASSIST,
      assistType:      ASSIST_TYPE.GUIDE,
      reason:          "mid_journey_lapse",
      suppressed:      false,
    };
  }

  /* Rule: Wait — early-stage inactivity */
  if (inactiveMinutes >= 2 && progress < 40) {
    return {
      observed,
      interpretation:  "Early exploration pause — insufficient signal for intervention",
      decision:        DECISION.WAIT,
      assistType:      ASSIST_TYPE.WAIT,
      reason:          "early_inactivity",
      suppressed:      false,
    };
  }

  /* Rule: Escalate — compound failure (doc + KYC + inactivity) */
  if (docFailures > 0 && kycRetries > 0 && inactiveMinutes >= 2) {
    return {
      observed,
      interpretation:  "Compound friction detected — multiple failure types, borrower likely frustrated",
      decision:        DECISION.ASSIST,
      assistType:      ASSIST_TYPE.ESCALATE,
      reason:          "compound_friction",
      suppressed:      false,
    };
  }

  /* Default: no threshold crossed */
  return {
    observed:        observed.length ? observed : ["No significant friction signals detected"],
    interpretation:  "Journey progressing normally — no intervention required",
    decision:        DECISION.NONE,
    assistType:      ASSIST_TYPE.NONE,
    reason:          "no_signal",
    suppressed:      false,
  };
}

/* ── Helpers ── */

function _formatMinutes(mins) {
  if (mins < 60)  return `${mins} min`;
  if (mins < 1440) return `${Math.round(mins / 60)} hr`;
  return `${Math.round(mins / 1440)} day${mins >= 2880 ? "s" : ""}`;
}

/**
 * Human-readable label for assist type (for UI cards).
 */
export function assistLabel(assistType) {
  const map = {
    educate:  "Repayment Education",
    guide:    "Journey Guidance",
    escalate: "Escalate to Advisor",
    wait:     "Monitor — No Action",
    null:     "No Assist Required",
  };
  return map[assistType] ?? "No Assist Required";
}

/**
 * Channel label for assist execution (for Orchestration card).
 */
export function assistChannel(assistType) {
  const map = {
    educate:  "WhatsApp",
    guide:    "WhatsApp + Microsite",
    escalate: "CRM → Human Advisor",
    wait:     "—",
    null:     "—",
  };
  return map[assistType] ?? "—";
}