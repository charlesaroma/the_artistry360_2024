/* Uploads Context */
import { createContext } from "react";

export const UploadsContext = createContext(null);

/** A title's trailer uploads in its own slot, beside the film's. */
export const trailerUploadId = (titleId) => `${titleId}:trailer`;
