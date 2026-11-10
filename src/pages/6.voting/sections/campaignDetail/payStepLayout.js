/* Pay Step Layout */
// The VIP and buy-votes steps: a header pinned at the top, the body
// scrolling between, and on a phone the total and Pay pinned at the bottom
// (on a laptop Pay sits in the right-hand column instead). The vote window
// lets these steps do their own scrolling (VoteWindow.jsx, `wide`).
export const STEP_HEADER = "flex shrink-0 items-center gap-3 border-b border-white/5 p-5 pr-16";
export const STEP_BODY =
  "min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-color:rgba(255,255,255,0.15)_transparent] [scrollbar-width:thin]";
// The bottom padding clears the iPhone's home bar when the window is full screen.
export const STEP_FOOTER = "flex shrink-0 flex-col gap-2 border-t border-white/10 bg-surface-card px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 lg:hidden";
