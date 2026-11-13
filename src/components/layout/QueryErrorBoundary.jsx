/* Query Error Boundary */
import { Component, useState } from "react";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";

import { autoReloadUsed, markAutoReload } from "@/utils/autoReload";
import { describeFailure } from "@/utils/errorCopy";
import { reportFailure } from "@/utils/reportError";
import { whatsappLink } from "@/utils/siteContact";

/**
 * Catches server failures (5xx) that queries throw on a first load (queryClient throwOnError) and anything
 * else a page throws while rendering. Reads are already retried a few times before this appears
 * (store/tanstackStore/retry.ts).
 *
 * Most often it means the site was updated while the page was open: the next page's file has a new name, and
 * the browser reports it as a script/MIME error. So the wording is calm ("This page has been updated"), there is
 * ONE button ("Reload this page"), and the page reloads itself ONCE (utils/autoReload.js: once per tab and address
 * within two minutes, so a real outage can never loop). It only runs after a page failed to load, so someone
 * voting or paying on a page that loaded is never reloaded. Offline, it waits for the connection and then
 * reloads once. On the public site a WhatsApp link carries the Reference (the failed request's id, or the time).
 * `resetKey` (the pathname) clears the error when the visitor navigates away.
 */
const AUTO_RELOAD_MS = 1500;

class Boundary extends Component {
  state = { error: null, key: this.props.resetKey, reloading: false, used: false };

  static getDerivedStateFromError(error) {
    return { error };
  }

  static getDerivedStateFromProps(props, state) {
    return props.resetKey !== state.key ? { error: null, key: props.resetKey, reloading: false, used: false } : null;
  }

  componentDidMount() {
    window.addEventListener("online", this.onOnline);
    // A page whose very first drawing failed arrives here already in the error state.
    this.scheduleReload(null);
  }

  componentDidUpdate(_, prev) {
    this.scheduleReload(prev.error);
  }

  componentWillUnmount() {
    clearTimeout(this.timer);
    window.removeEventListener("online", this.onOnline);
  }

  // Tell our server logs what failed and on what kind of phone (src/utils/reportError.js), once per failure.
  componentDidCatch(error) {
    reportFailure(error, { reference: describeFailure(error).reference, kind: describeFailure(error).kind });
  }

  // The one automatic reload: a moment after the failure appears, if it has not been used for this address.
  scheduleReload(previousError) {
    if (!this.state.error || previousError || this.state.reloading) return;
    const path = window.location.pathname;
    if (navigator.onLine === false) return; // wait for the connection (onOnline)
    if (autoReloadUsed(path)) {
      if (!this.state.used) this.setState({ used: true });
      return;
    }
    this.setState({ reloading: true });
    clearTimeout(this.timer);
    this.timer = setTimeout(this.reloadOnce, AUTO_RELOAD_MS);
  }

  reloadOnce = () => {
    const path = window.location.pathname;
    if (!this.state.error || autoReloadUsed(path) || !markAutoReload(path)) return this.setState({ reloading: false, used: true });
    window.location.reload();
  };

  // The connection came back while the box was showing: the same single reload.
  onOnline = () => {
    if (this.state.error) this.scheduleReload(null);
  };

  render() {
    if (!this.state.error) return this.props.children;
    const online = navigator.onLine !== false;
    const { title, body, reference, detail } = describeFailure(this.state.error, { online, reloaded: this.state.used });
    const help = `Hello The Artistry360, a page would not load for me (${window.location.pathname}). Reference: ${reference}. ${detail}`;
    return (
      <section
        role="alert"
        className={`flex min-h-[60dvh] flex-col items-center justify-start gap-4 px-5 text-center ${this.props.support ? "pt-28 sm:pt-36" : "pt-16"} pb-[max(2.5rem,env(safe-area-inset-bottom))]`}
      >
        <span className="grid h-12 w-12 place-items-center rounded-full bg-brand/10 text-brand" aria-hidden="true">
          <RefreshCw className={`h-6 w-6 ${this.state.reloading ? "animate-spin" : ""}`} />
        </span>
        <h2 className="text-balance text-2xl font-bold leading-tight text-text-primary sm:text-3xl">{title}</h2>
        <p className="max-w-sm text-base leading-relaxed text-text-secondary">{body}</p>
        {this.state.reloading && <p role="status" className="text-sm font-semibold text-brand">Reloading…</p>}
        {/* One button, and it always works: a full reload starts clean (new version of the site, new sign-in). */}
        <button type="button" onClick={() => window.location.reload()} className="btn btn-primary min-h-12 w-full max-w-xs">
          Reload this page
        </button>
        {this.props.support && (
          <a href={whatsappLink(help)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand hover:text-brand-light">
            Still need help? Message us on WhatsApp
          </a>
        )}
        <p className="max-w-xs break-all font-mono text-xs text-text-muted">Reference: {reference}</p>
      </section>
    );
  }
}

// When the visitor moves to another page, the failed reads are forgotten too (they would otherwise throw again
// at once if that page is opened later), so each page starts clean.
function Keyed({ reset, resetKey, support, children }) {
  const [last, setLast] = useState(resetKey);
  if (last !== resetKey) {
    setLast(resetKey);
    reset();
  }
  return (
    <Boundary resetKey={resetKey} support={support}>
      {children}
    </Boundary>
  );
}

/** `support`: the public site (WhatsApp help, and room under its floating header); the dashboards are for staff. */
export default function QueryErrorBoundary({ resetKey, children, support = false }) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <Keyed reset={reset} resetKey={resetKey} support={support}>
          {children}
        </Keyed>
      )}
    </QueryErrorResetBoundary>
  );
}
