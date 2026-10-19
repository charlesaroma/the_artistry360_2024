/* Use Uploads */
import { useContext } from "react";

import { UploadsContext } from "./UploadsContext";

export function useUploads() {
  const ctx = useContext(UploadsContext);
  if (!ctx) throw new Error("useUploads must be used inside the Studio");
  return ctx;
}
