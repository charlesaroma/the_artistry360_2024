/* Pay Step Layout */
// The VIP and buy-votes steps: a header pinned at the top and the body
// scrolling under it, Pay included. The vote window lets these steps do their
// own scrolling (VoteWindow.jsx, `wide`).
export const STEP_HEADER = "flex shrink-0 items-center gap-3 border-b border-white/5 p-5 pr-16";
export const STEP_BODY =
  "min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)] [scrollbar-color:rgba(255,255,255,0.15)_transparent] [scrollbar-width:thin]";
