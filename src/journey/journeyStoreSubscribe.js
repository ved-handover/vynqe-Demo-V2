/* ══════════════════════════════════════════════════
   journeyStoreSubscribe.js  —  V2 Phase 3
   Minimal pub/sub for JourneyStore.
   JourneyStore.js calls notify() at the end of every
   mutation (addEvent, updateJourney, setActiveAssist,
   resetJourney, setActiveId). Consumers (Mission Control,
   eventually) call subscribe(callback) to react live
   instead of polling or pulling on a timer.
   No payload is passed — callback re-reads whatever it
   needs via getJourney/getActiveJourney. Keeps this
   module dumb on purpose: it only signals "something
   changed," it doesn't know what.
   ══════════════════════════════════════════════════ */

const _listeners = new Set();

/**
 * Register a listener to be called on every store mutation.
 * @param {Function} callback
 * @returns {Function} unsubscribe — call to stop listening
 */
export function subscribe(callback) {
  if (typeof callback !== "function") return () => {};
  _listeners.add(callback);
  return () => _listeners.delete(callback);
}

/**
 * Notify all subscribers that the store changed.
 * Called internally by JourneyStore.js — not meant to be
 * called directly by UI code.
 */
export function notify() {
  _listeners.forEach((cb) => {
    try {
      cb();
    } catch (err) {
      // one bad listener shouldn't break the rest
      console.error("journeyStoreSubscribe listener error:", err);
    }
  });
}

/** Number of active listeners — handy for debugging. */
export function listenerCount() {
  return _listeners.size;
}
