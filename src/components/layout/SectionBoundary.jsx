/* Section Boundary */
import { Component } from "react";
import { QueryErrorResetBoundary } from "@tanstack/react-query";

import { describeFailure } from "@/utils/errorCopy";
import { reportFailure } from "@/utils/reportError";

/**
 * A small error box for ONE section of a page (the News & Events strip on the home page). If that section's data
 * fails, only it is replaced and the rest of the page stays; "Try again" retries just that section. The
 * page-wide box (QueryErrorBoundary) still catches anything outside a section.
 */
class Boundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    reportFailure(error, { reference: describeFailure(error).reference, kind: "section" });
  }

  retry = () => {
    this.props.onReset();
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <section role="alert" aria-label={this.props.label} className="flex flex-col items-center gap-3 rounded-2xl border border-border-default bg-surface-card/60 px-6 py-10 text-center">
        <h3 className="text-subheading text-text-primary">{this.props.label ? `${this.props.label} didn't load` : "This part didn't load"}</h3>
        <p className="max-w-sm text-sm text-text-secondary">It is usually a short connection hiccup. Please try again.</p>
        <button type="button" onClick={this.retry} className="btn btn-ghost btn-sm">Try again</button>
      </section>
    );
  }
}

export default function SectionBoundary({ label, children }) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <Boundary label={label} onReset={reset}>
          {children}
        </Boundary>
      )}
    </QueryErrorResetBoundary>
  );
}
