/* Studio Collection Hook */
import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

/**
 * List plus create / update / remove for one Studio resource. Every mutation
 * refetches the list, so a module never patches its own copy of the rows.
 * The returned functions are stable, so table column definitions can depend
 * on them without rebuilding every render.
 *
 *   const talent = useCollection("talent", talentApi);
 *   talent.items; await talent.create(values);
 */
export function useCollection(key, { list, create, update, remove }) {
  const queryClient = useQueryClient();
  const queryKey = useMemo(() => ["studio", key], [key]);
  const query = useQuery({ queryKey, queryFn: list });
  const onSuccess = () => queryClient.invalidateQueries({ queryKey });

  const createM = useMutation({ mutationFn: (data) => create(data), onSuccess });
  const updateM = useMutation({ mutationFn: ({ id, data }) => update(id, data), onSuccess });
  const removeM = useMutation({ mutationFn: (id) => remove(id), onSuccess });

  const { mutateAsync: createAsync } = createM;
  const { mutateAsync: updateAsync } = updateM;
  const { mutateAsync: removeAsync } = removeM;
  const updateFn = useCallback((id, data) => updateAsync({ id, data }), [updateAsync]);

  return {
    items: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    create: createAsync,
    update: updateFn,
    remove: removeAsync,
    isSaving: createM.isPending || updateM.isPending,
    isRemoving: removeM.isPending,
  };
}
