/* Site Form Mutations */
// Public forms post through mutations; they never retry and are never queued
// offline, so nothing is sent twice.
import { useMutation } from "@tanstack/react-query";

import { sendMessage } from "../../services/contact/contactApi";
import { applyAsOrganiser } from "../../services/voting/organisersApi";

export const useSendMessage = () => useMutation({ mutationFn: sendMessage });
export const useApplyAsOrganiser = () => useMutation({ mutationFn: applyAsOrganiser });
