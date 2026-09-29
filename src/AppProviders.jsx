/* Application Providers */
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { MotionConfig } from "motion/react";

import NetworkStatus from "@/components/ui/NetworkStatus";
import { AuthProvider } from "@/store/context/AuthContext";
import { persistOptions } from "@/store/tanstackStore/persist";
import { queryClient } from "@/store/tanstackStore/queryClient";
import { useLiveInvalidation } from "@/store/tanstackStore/realtime/useLiveInvalidation";

/** Public change events (["site", …]) for every visitor; off until VITE_REALTIME_URL is set. */
function LiveUpdates() {
  useLiveInvalidation("public");
  return null;
}

export default function AppProviders({ children }) {
  return (
    // Public (["site", …]) queries are restored from storage; see persist.ts
    <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
      {/* Motion honours the visitor's reduced-motion setting everywhere */}
      <MotionConfig reducedMotion="user">
        <AuthProvider>{children}</AuthProvider>
      </MotionConfig>
      <LiveUpdates />
      <NetworkStatus />
      <ReactQueryDevtools initialIsOpen={false} />
    </PersistQueryClientProvider>
  );
}
