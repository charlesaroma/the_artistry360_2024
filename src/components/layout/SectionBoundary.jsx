/* Section Boundary */
import { Component } from "react";

import { describeFailure } from "@/utils/errorCopy";
import { reportFailure } from "@/utils/reportError";

/**
 * A small box for ONE section of a page (the News & Events strip on the home page). If that section's data
 * fails, only it is replaced and the rest of the page stays, with the same single "Reload this page" button as the
 * page-wide box (components/layout/QueryErrorBoundary.jsx) and no automatic reload (the page works).
 */
export default class SectionBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    reportFailure(error, { reference: describeFailure(error).reference, kind: "section" });
  }

  render() {
    if (!this.state.error) return this.props.children;
    const { label } = this.props;
    return (
      <section role="alert" aria-label={label} className="mx-auto my-8 flex w-full max-w-md flex-col items-center gap-3 rounded-2xl border border-border-default bg-surface-card/60 px-6 py-10 text-center">
        <h3 className="text-xl font-bold text-text-primary">{label ? `${label} didn't finish loading` : "This section didn't finish loading"}</h3>
        <p className="max-w-sm text-sm text-text-secondary">A quick reload usually fixes it.</p>
        <button type="button" onClick={() => window.location.reload()} className="btn btn-primary min-h-12 w-full max-w-xs">
          Reload this page
        </button>
      </section>
    );
  }
}
