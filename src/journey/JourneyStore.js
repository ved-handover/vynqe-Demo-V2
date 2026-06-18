/* ══════════════════════════════════════════════════
   JourneyStore.js  —  V2
   Single source of truth for Decision Continuity.
   Every channel reads and writes here — never restarts.
   ══════════════════════════════════════════════════ */

import { SCENARIOS } from "./JourneyScenarios.js";
import { evaluateAssist } from "./AssistRules.js";
import { notify, subscribe } from "./journeyStoreSubscribe.js";

export { subscribe };

/* ── Step → progress % map (V1 compat, kept as-is) ── */
export const STEP_PROGRESS = {
  home:        5,
  products:    10,
  calculator:  15,
  eligibility: 25,
  personal:    40,
  pan:         55,
  employment:  68,
  income:      80,
  review:      90,
  success:     100,
};

export const STEP_ORDER = [
  "home", "products", "calculator", "eligibility",
  "personal", "pan", "employment", "income", "review", "success",
];

/* ── V2: SwiftLoan step → lifecycle state ── */
export const STEP_TO_LIFECYCLE = {
  home:        "Exploring",
  products:    "Exploring",
  calculator:  "Evaluating",
  eligibility: "Evaluating",
  personal:    "Applying",
  pan:         "Document Submission",
  employment:  "Document Submission",
  income:      "Document Submission",
  review:      "Verification",
  success:     "Activated",
};

export const LIFECYCLE_STATES = [
  "Exploring",
  "Evaluating",
  "Applying",
  "Document Submission",
  "Verification",
  "Activated",
];

/* ── Journey event types ── */
export const EVENT_TYPES = {
  JOURNEY_STARTED:      "Journey Started",
  PAUSED:               "Paused",
  RESUMED:              "Resumed",
  CHANNEL_SWITCH:       "Channel Switch",
  ASSIST_TRIGGERED:     "Assist Triggered",
  ASSIST_SUPPRESSED:    "Assist Suppressed",
  DOCUMENT_UPLOADED:    "Document Uploaded",
  STEP_COMPLETED:       "Step Completed",
  EMI_EDIT:             "EMI Edit",
  KYC_RETRY:            "KYC Retry",
  REPAYMENT_REVISIT:    "Repayment Revisit",

  /* V2 Phase 1 — field-level Trackflow */
  FIELD_FOCUS:          "Field Focus",
  FIELD_BLUR:           "Field Blur",
  FIELD_COMPLETED:      "Field Completed",
  OPTION_SELECTED:      "Option Selected",
  VALIDATION_FAILED:    "Validation Failed",
  UPLOAD_ATTEMPTED:     "Upload Attempted",
  UPLOAD_FAILED:        "Upload Failed",
  VERIFICATION_STARTED: "Verification Started",
  SECTION_EDIT_CLICKED: "Section Edit Clicked",
  CONSENT_TOGGLED:      "Consent Toggled",
  APPLICATION_SUBMITTED:"Application Submitted",
  ENTRY_SOURCE_RECORDED:"Entry Source Recorded",
  MESSAGE_DELIVERED:    "Message Delivered",
  MESSAGE_OPENED:       "Message Opened",
  LINK_CLICKED:         "Link Clicked",
};

/* ── Journey health constants ── */
export const HEALTH_STATUS = {
  HEALTHY:    "Healthy",
  MODERATE:   "Moderate",
  AT_RISK:    "At Risk",
};

/* ── Blank journey template ──
   Channels and scenario loader hydrate from JourneyScenarios,
   so the template is only used as a fallback shape reference. ── */
const BLANK_JOURNEY = {
  journeyId:        null,
  userName:         null,
  product:          "₹3L Personal Loan @ 12.5% p.a.",

  /* V1 fields — kept for channel compat */
  currentStep:      "home",
  completedSteps:   [],
  progress:         0,
  signal:           null,
  lastChannel:      null,
  lastSeenAt:       null,

  /* V2 additions */
  lifecycleState:   "Exploring",
  visitedChannels:  [],           // e.g. ["website", "whatsapp", "gmail"]
  documentsUploaded: 0,           // count, max 3 for demo
  totalDocuments:    3,

  activeAssist: {
    type:            null,        // "educate" | "guide" | "escalate" | "wait" | null
    reason:          null,        // human-readable trigger reason
    observed:        [],          // string[] — what Trackflow detected
    interpretation:  null,        // string — what it means
    decision:        null,        // "Assist" | "Suppress" | "Wait"
    suppressed:      false,       // true when decision is Suppress
  },

  /* event counter snapshot — AssistRules reads these */
  eventCounts: {
    emiEdits:         0,
    repaymentRevisits:0,
    kycRetries:       0,
    docFailures:      0,
    inactiveMinutes:  0,
  },

  timeline: [],                   // array of { type, channel, label, timestamp, meta? }
};

/* ══════════════════════════════════════════════════
   Internal store — seeded from JourneyScenarios
   ══════════════════════════════════════════════════ */
const STORE = {};

/* Seed store from scenarios on module load */
Object.values(SCENARIOS).forEach((scenario) => {
  STORE[scenario.journeyId] = { ...BLANK_JOURNEY, ...scenario };
});

/* Active journey pointer — no user selector in V2;
   driven by scenario selection in Preview */
let _activeId = Object.keys(STORE)[0] || null;

/* ══════════════════════════════════════════════════
   Public API
   ══════════════════════════════════════════════════ */

/** Return a copy of a journey by ID */
export function getJourney(id) {
  const j = STORE[id];
  return j ? structuredClone(j) : null;
}

/** Alias kept for V1 compat */
export const loadJourney = getJourney;

/** Return all journey IDs */
export function getAllJourneyIds() {
  return Object.keys(STORE);
}

/** Return copies of all journeys */
export function getAllJourneys() {
  return Object.values(STORE).map((j) => structuredClone(j));
}

/** Get / set the active journey ID */
export function getActiveId() {
  return _activeId;
}
export function setActiveId(id) {
  if (STORE[id]) {
    _activeId = id;
    notify();
  }
}

/** Get the currently active journey */
export function getActiveJourney() {
  return _activeId ? getJourney(_activeId) : null;
}

/**
 * Patch any fields on a journey.
 * Automatically:
 *   • syncs progress + completedSteps from currentStep
 *   • syncs lifecycleState from currentStep
 *   • pushes channel into visitedChannels (deduped)
 *   • stamps lastSeenAt
 */
export function updateJourney(id, patch) {
  if (!STORE[id]) return;

  STORE[id] = {
    ...STORE[id],
    ...patch,
    lastSeenAt: Date.now(),
  };

  /* Sync step-derived fields */
  if (patch.currentStep) {
    const step = patch.currentStep;
    if (STEP_PROGRESS[step] !== undefined) {
      STORE[id].progress = STEP_PROGRESS[step];
      const idx = STEP_ORDER.indexOf(step);
      if (idx > 0) {
        STORE[id].completedSteps = STEP_ORDER.slice(0, idx);
      }
    }
    if (STEP_TO_LIFECYCLE[step]) {
      STORE[id].lifecycleState = STEP_TO_LIFECYCLE[step];
    }
  }

  /* Dedupe visitedChannels */
  if (patch.lastChannel && !STORE[id].visitedChannels.includes(patch.lastChannel)) {
    STORE[id].visitedChannels = [...STORE[id].visitedChannels, patch.lastChannel];
  }

  notify();
}

/**
 * Append an event to the journey timeline.
 * Also increments relevant eventCounts so AssistRules
 * can evaluate without scanning the full timeline.
 *
 * @param {string} id       - journeyId
 * @param {object} event    - { type, channel?, label, meta? }
 */
export function addEvent(id, event) {
  if (!STORE[id]) return;

  const entry = {
    type:      event.type,
    channel:   event.channel || STORE[id].lastChannel,
    label:     event.label || event.type,
    timestamp: Date.now(),
    meta:      event.meta || null,
  };

  STORE[id].timeline = [...STORE[id].timeline, entry];

  /* Real elapsed-time inactivity — minutes since this journey was last seen,
     computed BEFORE we stamp lastSeenAt below. Any incoming event means the
     borrower is active right now, so this captures the gap that just ended. */
  const counts = { ...STORE[id].eventCounts };
  if (STORE[id].lastSeenAt) {
    const elapsedMin = Math.floor((Date.now() - STORE[id].lastSeenAt) / 60000);
    if (elapsedMin > 0) counts.inactiveMinutes = elapsedMin;
  }

  /* Increment counters for AssistRules */
  switch (event.type) {
    case EVENT_TYPES.EMI_EDIT:           counts.emiEdits++;          break;
    case EVENT_TYPES.REPAYMENT_REVISIT:  counts.repaymentRevisits++; break;
    case EVENT_TYPES.KYC_RETRY:          counts.kycRetries++;        break;
    case EVENT_TYPES.UPLOAD_FAILED:      counts.docFailures++;       break;
    case EVENT_TYPES.DOCUMENT_UPLOADED:  
      STORE[id].documentsUploaded = Math.min(
        STORE[id].documentsUploaded + 1, 
        STORE[id].totalDocuments
      );
      break;
    default: break;
  }
  STORE[id].eventCounts = counts;

  /* Stamp lastSeenAt */
  STORE[id].lastSeenAt = Date.now();

  /* Auto-add channel to visitedChannels */
  if (entry.channel && !STORE[id].visitedChannels.includes(entry.channel)) {
    STORE[id].visitedChannels = [...STORE[id].visitedChannels, entry.channel];
  }

  /* ── Live Model-1 recompute (selective) ──
     Only re-run evaluateAssist for events that can actually move a
     threshold AssistRules checks. Skip it for low-signal field-level
     events (FIELD_FOCUS/BLUR/OPTION_SELECTED, etc.) so we don't burn
     cycles re-evaluating on every keystroke-level interaction. */
  const ASSIST_RELEVANT = new Set([
    EVENT_TYPES.EMI_EDIT,
    EVENT_TYPES.REPAYMENT_REVISIT,
    EVENT_TYPES.KYC_RETRY,
    EVENT_TYPES.UPLOAD_FAILED,
    EVENT_TYPES.DOCUMENT_UPLOADED,
    EVENT_TYPES.STEP_COMPLETED,
    EVENT_TYPES.VALIDATION_FAILED,
    EVENT_TYPES.RESUMED,
    EVENT_TYPES.CHANNEL_SWITCH,
  ]);
  if (ASSIST_RELEVANT.has(event.type)) {
    const result = evaluateAssist(STORE[id]);
    STORE[id].activeAssist = {
      type:           result.assistType,
      reason:         result.reason,
      observed:       result.observed,
      interpretation: result.interpretation,
      decision:       result.decision,
      suppressed:     result.suppressed,
    };
  }

  notify();
}

/**
 * Write the assist result from AssistRules back into the store.
 * Called by channels after evaluating rules.
 *
 * @param {string} id
 * @param {object} assist - { type, reason, observed, interpretation, decision, suppressed }
 */
export function setActiveAssist(id, assist) {
  if (!STORE[id]) return;
  STORE[id].activeAssist = { ...STORE[id].activeAssist, ...assist };
  STORE[id].lastSeenAt = Date.now();
  notify();
}

/**
 * Derive Journey Health from current state.
 * Returns { continuity, progression, assistance, risk }
 * each valued as "Healthy" | "Moderate" | "At Risk"
 */
export function getJourneyHealth(id) {
  const j = STORE[id];
  if (!j) return null;

  const { eventCounts, progress, visitedChannels, activeAssist } = j;

  const continuity =
    visitedChannels.length > 1 ? HEALTH_STATUS.HEALTHY : HEALTH_STATUS.MODERATE;

  const progression =
    progress >= 80 ? HEALTH_STATUS.HEALTHY
    : progress >= 40 ? HEALTH_STATUS.MODERATE
    : HEALTH_STATUS.AT_RISK;

  const assistance =
    activeAssist.suppressed ? HEALTH_STATUS.HEALTHY    // suppressed = mature, no friction
    : activeAssist.type === "escalate" ? HEALTH_STATUS.AT_RISK
    : activeAssist.type ? HEALTH_STATUS.MODERATE
    : HEALTH_STATUS.HEALTHY;

  const risk =
    eventCounts.kycRetries > 2 || eventCounts.docFailures > 2
      ? HEALTH_STATUS.AT_RISK
      : eventCounts.emiEdits > 3 || eventCounts.repaymentRevisits > 2
        ? HEALTH_STATUS.MODERATE
        : HEALTH_STATUS.HEALTHY;

  return { continuity, progression, assistance, risk };
}

/**
 * Reset a journey to its scenario default (re-seeds from SCENARIOS).
 * Keeps journeyId, wipes all runtime state (progress, eventCounts,
 * activeAssist, timeline) back to blank — no PII ever stored here.
 */
export function resetJourney(id) {
  const scenario = SCENARIOS[id];
  if (!scenario) return;
  STORE[id] = { ...BLANK_JOURNEY, ...scenario };
  notify();
}

export const JOURNEY_ID = Object.keys(STORE)[0] || "JRN_78421";