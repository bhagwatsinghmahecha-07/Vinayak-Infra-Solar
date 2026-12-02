// Centralized error handling.
//
// Every feature is started through `runFeature`, so a failure in one feature
// (for example a missing element on one page) is reported here and never stops
// the rest of the page from working. Reporting goes through `sinks`; today the
// only sink is the console. To add remote reporting later, push a function
// onto `sinks` (and allow the endpoint in the CSP `connect-src`).

const sinks = [
  (scope, error) => console.error(`[sam] ${scope}:`, error),
];

export function addErrorSink(sink) {
  sinks.push(sink);
}

export function reportError(scope, error) {
  for (const sink of sinks) {
    try {
      sink(scope, error);
    } catch (_) {
      // A broken sink must never cause another error.
    }
  }
}

/** Run one feature's setup function; report instead of throwing. */
export function runFeature(name, setup) {
  try {
    setup();
  } catch (error) {
    reportError(name, error);
  }
}

/** Catch anything that escapes a feature (event handlers, promises). */
export function installGlobalErrorHandlers() {
  addEventListener('error', (event) => reportError('window.error', event.error || event.message));
  addEventListener('unhandledrejection', (event) => reportError('unhandledrejection', event.reason));
}
