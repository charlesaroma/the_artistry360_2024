/* Upload Needs Video Types */
// A title must have a type, so an upload can't start until at least one exists.
// Shown in place of the file picker, with the way to add one.
import { Link } from "react-router-dom";
import { TriangleAlert } from "lucide-react";

import Button from "@/components/ui/Button";

export default function TypesNotice({ error, onRetry, onNavigate }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 rounded-2xl border border-warning/20 bg-warning-muted p-8 text-center">
      <TriangleAlert className="h-8 w-8 text-warning" aria-hidden="true" />
      {error ? (
        <>
          <p className="text-sm font-semibold text-text-primary">The video types could not be loaded.</p>
          <p className="max-w-md text-xs text-text-secondary">{error.message || "Check your connection and try again."} An upload needs a type, so it can't start yet.</p>
          <Button variant="ghost" onClick={onRetry}>Try again</Button>
        </>
      ) : (
        <>
          <p className="text-sm font-semibold text-text-primary">Add a video type first</p>
          <p className="max-w-md text-xs text-text-secondary">Every title has a type (Film, Series, Documentary…), so there is nothing to upload into yet. Add one, plus a few categories, then come back.</p>
          <Link to="/studio/streaming/catalog" onClick={onNavigate} className="btn btn-primary">Add types &amp; categories</Link>
        </>
      )}
    </div>
  );
}
