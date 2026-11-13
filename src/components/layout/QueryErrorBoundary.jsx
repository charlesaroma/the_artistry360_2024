/* Query Error Boundary */
import { Component } from "react";
import { QueryErrorResetBoundary } from "@tanstack/react-query";

import { describeFailure, isStaleCode } from "@/utils/errorCopy";
import { reportFailure } from "@/utils/reportError";
import { whatsappLink } from "@/utils/siteContact";

/**
 * Catches server failures (5xx) that queries throw on a first load
 * (queryClient throwOnError) and anything else a page throws while rendering.
 * Reads are already retried a few times before this appears (store/tanstackStore/retry.ts),
 * so it usually means the server really is struggling, or the phone has lost its signal.
 *
 * What the visitor gets: a calm message (no blame), one automatic try a few seconds
 * later ("Trying again…"), one **Reload page** button (a full reload: it always starts clean, picks
 * up a new version of the site and a new sign-in), and, on the public site,
 * a WhatsApp link that carries a Reference (the failed request's id, or the time) so a
 * report can be matched to the server's logs. When the connection comes back, it re-tries the failed
 * reads by itself. **Nothing here ever reloads the page on its own**: someone mid-vote or mid-payment on a
 * page that already loaded never sees this box (it appears only when a page's first load fails), and only
 * the visitor's own click on "Reload page" reloads.
 * The automatic try resets the failed queries and re-renders. `resetKey` (the pathname) clears
 * the error when the visitor navigates away.
 *
 * A reload is the right button for every case, including the one a re-render can never fix: a page's
 * code that would not load, usually because the site was updated while this tab sat open, so the old
 * file names no longer exist (React keeps that failure, so re-rendering fails the same way).
 */
const AUTO_RETRY_MS = 4000;

class Boundary extends Component {
  state = { error: null, key: this.props.resetKey, tried: false, waiting: false };

  static getDerivedStateFromError(error) {
    return { error };
  }

  static getDerivedStateFromProps(props, state) {
    return props.resetKey !== state.key ? { error: null, key: props.resetKey, tried: false, waiting: false } : null;
  }

  componentDidMount() {
    window.addEventListener("online", this.onOnline);
    // A page whose very first drawing failed arrives here already in the error state.
    this.scheduleAuto(null);
  }

  // Tell our server logs what failed and on what kind of phone (src/utils/reportError.js), once per failure.
  componentDidCatch(error) {
    reportFailure(error, { reference: describeFailure(error).reference, kind: isStaleCode(error) ? "stale" : "page" });
  }

  componentDidUpdate(_, prev) {
    this.scheduleAuto(prev.error);
  }

  // One automatic try, a few seconds after the first failure of a page (never for stale code: only a reload helps).
  scheduleAuto(previousError) {
    if (!this.state.error || previousError || this.state.tried || isStaleCode(this.state.error)) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(this.auto, AUTO_RETRY_MS);
    this.setState({ waiting: true });
  }

  componentWillUnmount() {
    clearTimeout(this.timer);
    window.removeEventListener("online", this.onOnline);
  }

  auto = () => {
    if (!this.state.error) return;
    this.setState({ tried: true, waiting: false });
    this.props.onReset();
    this.setState({ error: null });
  };

  // The connection came back: try the failed reads again (never a reload; only the visitor's button reloads).
  onOnline = () => {
    if (this.state.error && !isStaleCode(this.state.error)) this.retry();
  };

  retry = () => {
    if (!this.state.error) return;
    clearTimeout(this.timer);
    this.setState({ tried: true, waiting: false });
    this.props.onReset();
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;
    const { kind, title, body, reference, detail } = describeFailure(this.state.error, { online: navigator.onLine !== false });
    const stale = kind === "stale";
    const help = `Hello The Artistry360, a page would not load for me (${window.location.pathname}). Reference: ${reference}. ${detail}`;
    return (
      <section role="alert" className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <h2 className="text-heading text-text-primary">{title}</h2>
        <p className="max-w-md text-text-secondary">{body}</p>
        {this.state.waiting && <p role="status" className="text-sm font-semibold text-text-muted">Trying again in a moment…</p>}
        {/* Dev only: what actually broke, so a report comes with its cause. */}
        {import.meta.env.DEV && <pre className="max-w-2xl whitespace-pre-wrap text-left text-xs text-danger">{String(this.state.error?.stack || this.state.error)}</pre>}
        {/* One button, and it always works: a full reload starts clean (new version of the site, new sign-in). */}
        <button type="button" onClick={() => window.location.reload()} className="btn btn-primary">
          Reload page
        </button>
        {!stale && this.props.support && (
          <a href={whatsappLink(help)} target="_blank" rel="noopener noreferrer" className="min-h-11 text-sm font-semibold text-brand hover:text-brand-light">
            Still stuck? Message us on WhatsApp
          </a>
        )}
        {!stale && (
          <p className="max-w-xs break-all font-mono text-xs text-text-muted">
            Reference: {reference}
            <br />
            {detail}
          </p>
        )}
      </section>
    );
  }
}

/** `support`: show the WhatsApp help link (the public site; the dashboards are for staff). */
export default function QueryErrorBoundary({ resetKey, children, support = false }) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <Boundary resetKey={resetKey} onReset={reset} support={support}>
          {children}
        </Boundary>
      )}
    </QueryErrorResetBoundary>
  );
}
