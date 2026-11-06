/* Query Error Boundary */
import { Component } from "react";
import { QueryErrorResetBoundary } from "@tanstack/react-query";

/**
 * Catches server failures (5xx) that queries throw on a first load
 * (queryClient throwOnError) and anything else a page throws while rendering.
 * "Try again" resets the failed queries and re-renders. `resetKey` (the
 * pathname) clears the error when the visitor navigates away.
 *
 * One failure "Try again" cannot fix: a page's code that would not load,
 * usually because the site was updated while this tab sat open, so the old
 * file names no longer exist. React keeps that failure, so re-rendering
 * fails the same way. For that, the button reloads the page.
 */
const STALE_CODE = /dynamically imported module|importing a module script failed|error loading dynamically|ChunkLoadError/i;
const isStaleCode = (error) => STALE_CODE.test(`${error?.name ?? ""} ${error?.message ?? ""}`);

class Boundary extends Component {
  state = { error: null, key: this.props.resetKey };

  static getDerivedStateFromError(error) {
    return { error };
  }

  static getDerivedStateFromProps(props, state) {
    return props.resetKey !== state.key ? { error: null, key: props.resetKey } : null;
  }

  retry = () => {
    // The page's code did not load: only a fresh load of the site can fetch the new files.
    if (isStaleCode(this.state.error)) return window.location.reload();
    this.props.onReset();
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;
    const stale = isStaleCode(this.state.error);
    return (
      <section role="alert" className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <h2 className="text-heading text-text-primary">{stale ? "This page was updated" : "Something went wrong on our side"}</h2>
        <p className="max-w-md text-text-secondary">
          {stale ? "A newer version is available, so this part could not load. Reload the page to continue." : "This part of the page could not load. Try again in a moment."}
        </p>
        {/* Dev only: what actually broke, so a report comes with its cause. */}
        {import.meta.env.DEV && <pre className="max-w-2xl whitespace-pre-wrap text-left text-xs text-danger">{String(this.state.error?.stack || this.state.error)}</pre>}
        <button
          type="button"
          onClick={this.retry}
          className="btn btn-primary"
        >
          {stale ? "Reload page" : "Try again"}
        </button>
        {/* Still stuck after Try again? A full reload starts clean (and picks up a new sign-in if the session ended). */}
        {!stale && (
          <button type="button" onClick={() => window.location.reload()} className="min-h-11 cursor-pointer px-3 text-xs font-bold uppercase tracking-widest text-text-muted hover:text-brand">
            Reload the page
          </button>
        )}
      </section>
    );
  }
}

export default function QueryErrorBoundary({ resetKey, children }) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <Boundary resetKey={resetKey} onReset={reset}>
          {children}
        </Boundary>
      )}
    </QueryErrorResetBoundary>
  );
}
