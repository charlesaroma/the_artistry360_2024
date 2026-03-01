import { useState, useEffect, useCallback } from "react";

/**
 * Generic data-fetching hook with loading, error, and refetch support.
 *
 * Usage:
 *   const { data, isLoading, error, refetch } = useFetch(getAllTalent);
 *   const { data } = useFetch(() => getTalentById(id), [id]);
 *
 * @param {Function} fetchFn - An async function that returns data
 * @param {Array} deps - Dependency array (refetches when these change)
 */
export const useFetch = (fetchFn, deps = []) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }, deps);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
};

/**
 * Hook for performing mutations (create, update, delete)
 * with loading state and error handling.
 *
 * Usage:
 *   const { mutate, isLoading, error } = useMutation(createTalent);
 *   const handleSubmit = async (formData) => {
 *     const result = await mutate(formData);
 *     if (result) toast.success("Created!");
 *   };
 */
export const useMutation = (mutationFn) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const mutate = async (...args) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await mutationFn(...args);
      return result;
    } catch (err) {
      setError(err.message || "Something went wrong");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return { mutate, isLoading, error };
};
