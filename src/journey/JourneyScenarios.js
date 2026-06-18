/* ══════════════════════════════════════════════════
   JourneyScenarios.js  —  V2 (de-simulated)
   Thin identity records only — no PII, no pre-written
   outcomes. Everything else (progress, lifecycleState,
   eventCounts, activeAssist, timeline) starts blank and
   is built entirely from real live interaction.
   ══════════════════════════════════════════════════ */

const PERSONA_1 = {
  journeyId:       "JRN_78421",
  product:         "₹3L Personal Loan @ 12.5% p.a.",
  visitedChannels: [],
  lastChannel:     null,
};

const PERSONA_2 = {
  journeyId:       "JRN_84312",
  product:         "₹5L Personal Loan @ 11.75% p.a.",
  visitedChannels: [],
  lastChannel:     null,
};

const PERSONA_3 = {
  journeyId:       "JRN_91004",
  product:         "₹7L Personal Loan @ 12.0% p.a.",
  visitedChannels: [],
  lastChannel:     null,
};

/* ══════════════════════════════════════════════════
   Export map — keyed by journeyId
   ══════════════════════════════════════════════════ */
export const SCENARIOS = {
  [PERSONA_1.journeyId]: PERSONA_1,
  [PERSONA_2.journeyId]: PERSONA_2,
  [PERSONA_3.journeyId]: PERSONA_3,
};

export const SCENARIO_IDS = Object.keys(SCENARIOS);

/* Ordered list for Preview persona switcher — non-PII labels only */
export const SCENARIO_LIST = [
  { id: PERSONA_1.journeyId, label: "Demo Persona 1", product: PERSONA_1.product },
  { id: PERSONA_2.journeyId, label: "Demo Persona 2", product: PERSONA_2.product },
  { id: PERSONA_3.journeyId, label: "Demo Persona 3", product: PERSONA_3.product },
];