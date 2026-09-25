/* Studio Settings Document Hook */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

/** One settings document: read it, and save a patch that refetches it. */
export function useDocument(key, { get, update }) {
  const queryClient = useQueryClient();
  const queryKey = ["studio", key];
  const query = useQuery({ queryKey, queryFn: get });
  const save = useMutation({
    mutationFn: update,
    onSuccess: (doc) => queryClient.setQueryData(queryKey, doc),
  });
  return { data: query.data, isLoading: query.isLoading, save: save.mutateAsync, isSaving: save.isPending };
}
