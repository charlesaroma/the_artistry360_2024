/* Query Error Boundary */
import { Component } from "react";
import { QueryErrorResetBoundary } from "@tanstack/react-query";

/**
 * Catches server failures (5xx) that queries throw on a first load
 * (queryClient throwOnError) and anything else a page throws while rendering.
 * "Try again" resets the failed queries and re-renders. `resetKey` (the
 * pathname) clears the error when the visitor navigates away.
 */
class Boundary extends Component {
  state = { error: null, key: this.props.resetKey };

  static getDerivedStateFromError(error) {
    return { error };
  }

  static getDerivedStateFromProps(props, state) {
    return props.resetKey !== state.key ? { error: null, key: props.resetKey } : null;
  }

  retry = () => {
    this.props.onReset();
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <section role="alert" className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <h2 className="text-heading text-text-primary">Something went wrong on our side</h2>
        <p className="max-w-md text-text-secondary">This part of the page could not load. Try again in a moment.</p>
        {/* Dev only: what actually broke, so a report comes with its cause. */}
        {import.meta.env.DEV && <pre className="max-w-2xl whitespace-pre-wrap text-left text-xs text-danger">{String(this.state.error?.stack || this.state.error)}</pre>}
        <button
          type="button"
          onClick={this.retry}
          className="min-h-11 rounded-sm bg-brand px-6 py-3 text-sm font-bold uppercase tracking-widest text-black transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Try again
        </button>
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
