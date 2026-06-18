/* ══════════════════════════════════════════════════
   FieldTracker.js  —  V2 Phase 1
   Thin wrapper around JourneyStore.addEvent for
   field-level interaction tracking (Trackflow).
   No new state — every call resolves the active
   journey and writes a real event into the timeline.
   Safe to call even with no active journey (no-ops).
   ══════════════════════════════════════════════════ */

import { addEvent, getActiveId, EVENT_TYPES } from "./JourneyStore.js";

function _fire(type, channel, label, meta) {
  const jid = getActiveId();
  if (!jid) return;
  addEvent(jid, { type, channel, label, meta });
}

/** Field gained focus. Use only for high-signal fields (PAN, income, EMI sliders, uploads). */
export function trackFieldFocus(step, field, channel = "website") {
  _fire(EVENT_TYPES.FIELD_FOCUS, channel, `Focused ${field} on ${step}`, { step, field });
}

/** Field lost focus. hadValue indicates whether it was non-empty at blur time. */
export function trackFieldBlur(step, field, hadValue, channel = "website") {
  _fire(EVENT_TYPES.FIELD_BLUR, channel, `Blurred ${field} on ${step}${hadValue ? "" : " — left empty"}`, { step, field, hadValue });
}

/** Field transitioned from empty to filled (fires once per field, not per keystroke). */
export function trackFieldCompleted(step, field, channel = "website") {
  _fire(EVENT_TYPES.FIELD_COMPLETED, channel, `Completed ${field} on ${step}`, { step, field });
}

/** A button-group / option choice was made (e.g. gender selector). */
export function trackOptionSelected(step, field, value, channel = "website") {
  _fire(EVENT_TYPES.OPTION_SELECTED, channel, `Selected ${field}: ${value} on ${step}`, { step, field, value });
}

/** A submit-guard validation failed on a step. */
export function trackValidationFailed(step, reason, channel = "website") {
  _fire(EVENT_TYPES.VALIDATION_FAILED, channel, `Validation failed on ${step} — ${reason}`, { step, reason });
}

/** File picker opened / upload attempt started. */
export function trackUploadAttempted(step, docType, channel = "website") {
  _fire(EVENT_TYPES.UPLOAD_ATTEMPTED, channel, `Upload attempted — ${docType} on ${step}`, { step, docType });
}

/** Real upload validation rejected the picked file. */
export function trackUploadFailed(step, docType, reason, fileName, channel = "website") {
  _fire(EVENT_TYPES.UPLOAD_FAILED, channel, `Upload failed — ${docType} (${reason})`, { step, docType, reason, fileName });
}

/** Real upload accepted the picked file. */
export function trackUploadCompleted(step, docType, fileName, channel = "website") {
  _fire(EVENT_TYPES.DOCUMENT_UPLOADED, channel, `${docType} uploaded${fileName ? ` — ${fileName}` : ""}`, { step, docType, fileName });
}

/** PAN (or similar) verification call started, before outcome is known. */
export function trackVerificationStarted(step, field, channel = "website") {
  _fire(EVENT_TYPES.VERIFICATION_STARTED, channel, `Verification started — ${field} on ${step}`, { step, field });
}

/** Borrower clicked "Edit" on a review section — strong revisit-intent signal. */
export function trackSectionEdit(section, channel = "website") {
  _fire(EVENT_TYPES.SECTION_EDIT_CLICKED, channel, `Edit clicked — ${section} section`, { section });
}

/** Consent checkbox toggled on Review. */
export function trackConsentToggled(checked, channel = "website") {
  _fire(EVENT_TYPES.CONSENT_TOGGLED, channel, `Consent ${checked ? "checked" : "unchecked"}`, { checked });
}

/** Terminal conversion event — application actually submitted. */
export function trackApplicationSubmitted(channel = "website") {
  _fire(EVENT_TYPES.APPLICATION_SUBMITTED, channel, "Application submitted", null);
}

/** Fires once on LoanWeb mount — records which channel (if any) this session entered from. */
export function trackEntrySource(fromChannel, currentStep) {
  const channel = fromChannel || "website";
  const label = fromChannel
    ? `Entered LoanWeb from ${fromChannel} at step "${currentStep}"`
    : `Started LoanWeb session directly at step "${currentStep}"`;
  _fire(EVENT_TYPES.ENTRY_SOURCE_RECORDED, channel, label, { fromChannel: fromChannel || null, currentStep });
}

/** A nudge/message was delivered into a channel's inbox/thread. */
export function trackMessageDelivered(channel, context) {
  _fire(EVENT_TYPES.MESSAGE_DELIVERED, channel, `Message delivered via ${channel}`, context || null);
}

/** Borrower opened the thread/email containing the resume content (before tapping continue). */
export function trackMessageOpened(channel, context) {
  _fire(EVENT_TYPES.MESSAGE_OPENED, channel, `Message opened via ${channel}`, context || null);
}

/** Borrower tapped the resume/continue link, before navigation completes. */
export function trackLinkClicked(channel, context) {
  _fire(EVENT_TYPES.LINK_CLICKED, channel, `Resume link clicked via ${channel}`, context || null);
}

/** Calculator (or any step) revisited — fires only when it's not the first visit. */
export function trackRepaymentRevisit(channel = "website") {
  _fire(EVENT_TYPES.REPAYMENT_REVISIT, channel, "Revisited repayment/calculator section", null);
}
