/* Site Form Mutations */
// Public forms post through mutations; they never retry and are never queued
// offline, so nothing is sent twice.
import { useMutation } from "@tanstack/react-query";

import { sendMessage } from "../../services/contact/contactApi";
import { requestBooking } from "../../services/talent/bookingsApi";
import { applyAsOrganiser } from "../../services/voting/organisersApi";

// Both forms show their own error inline, so no app-wide notice.
export const useSendMessage = () => useMutation({ mutationFn: sendMessage, meta: { handlesErrors: true } });
export const useApplyAsOrganiser = () => useMutation({ mutationFn: applyAsOrganiser, meta: { handlesErrors: true } });
export const useRequestBooking = () => useMutation({ mutationFn: requestBooking, meta: { handlesErrors: true } });
